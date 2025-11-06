import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface CreatePurchaseRequest {
  companyId: string;
  date: string;
  amount: number;
  method: "CASH" | "BANK" | "CREDIT";
  memo?: string;
  counterpartyId?: string;
}

interface Journal {
  id: string;
  date: string;
  ref?: string;
  memo?: string;
}

// Creates a purchase transaction for inventory with automatic journal entries.
export const createPurchase = api<CreatePurchaseRequest, Journal>(
  { expose: true, method: "POST", path: "/transactions/purchases", auth: true },
  async (req) => {
    const auth = getAuthData()!;
    const userId = auth.userID;

    if (req.amount <= 0) {
      throw APIError.invalidArgument("Amount must be greater than zero");
    }

    // Get account IDs
    const cashAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = '1101'
    `;

    const bankAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = '1102'
    `;

    const payableAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = '2101'
    `;

    const inventoryAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = '1104'
    `;

    if (!cashAccount || !bankAccount || !payableAccount || !inventoryAccount) {
      throw APIError.failedPrecondition("Required accounts not found");
    }

    let creditAccountId: string;
    if (req.method === "CASH") {
      creditAccountId = cashAccount.id;
    } else if (req.method === "BANK") {
      creditAccountId = bankAccount.id;
    } else {
      creditAccountId = payableAccount.id;
    }

    const journal = await db.queryRow<Journal>`
      INSERT INTO journal (company_id, journal_date, memo, source, created_by)
      VALUES (${req.companyId}::uuid, ${req.date}, ${req.memo || "Pembelian Persediaan"}, 'PURCHASE', ${userId})
      RETURNING id, journal_date as date, ref, memo
    `;

    if (!journal) {
      throw new Error("Failed to create journal");
    }

    // Debit: Inventory
    await db.exec`
      INSERT INTO journal_line (journal_id, account_id, debit, credit)
      VALUES (${journal.id}::uuid, ${inventoryAccount.id}::uuid, ${req.amount}, 0)
    `;

    // Credit: Cash/Bank/Payable
    await db.exec`
      INSERT INTO journal_line (journal_id, account_id, debit, credit)
      VALUES (${journal.id}::uuid, ${creditAccountId}::uuid, 0, ${req.amount})
    `;

    await db.exec`
      INSERT INTO audit_log (company_id, user_id, action, entity_type, entity_id, metadata)
      VALUES (${req.companyId}::uuid, ${userId}, 'CREATE_PURCHASE', 'JOURNAL', ${journal.id}, ${JSON.stringify(req)})
    `;

    return journal;
  }
);
