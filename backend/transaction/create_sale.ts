import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface CreateSaleRequest {
  companyId: string;
  date: string; // YYYY-MM-DD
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

// Creates a sale transaction with automatic journal entries.
export const createSale = api<CreateSaleRequest, Journal>(
  { expose: true, method: "POST", path: "/transactions/sales", auth: true },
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

    const receivableAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = '1103'
    `;

    const revenueAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = '4101'
    `;

    if (!cashAccount || !bankAccount || !receivableAccount || !revenueAccount) {
      throw APIError.failedPrecondition("Required accounts not found in Chart of Accounts");
    }

    // Determine debit account based on payment method
    let debitAccountId: string;
    if (req.method === "CASH") {
      debitAccountId = cashAccount.id;
    } else if (req.method === "BANK") {
      debitAccountId = bankAccount.id;
    } else {
      debitAccountId = receivableAccount.id;
    }

    // Create journal
    const journal = await db.queryRow<Journal>`
      INSERT INTO journal (company_id, journal_date, memo, source, created_by)
      VALUES (${req.companyId}::uuid, ${req.date}, ${req.memo || "Penjualan"}, 'SALES', ${userId})
      RETURNING id, journal_date as date, ref, memo
    `;

    if (!journal) {
      throw new Error("Failed to create journal");
    }

    // Create journal lines (double-entry)
    // Debit: Cash/Bank/Receivable
    await db.exec`
      INSERT INTO journal_line (journal_id, account_id, debit, credit)
      VALUES (${journal.id}::uuid, ${debitAccountId}::uuid, ${req.amount}, 0)
    `;

    // Credit: Revenue
    await db.exec`
      INSERT INTO journal_line (journal_id, account_id, debit, credit)
      VALUES (${journal.id}::uuid, ${revenueAccount.id}::uuid, 0, ${req.amount})
    `;

    // Log audit trail
    await db.exec`
      INSERT INTO audit_log (company_id, user_id, action, entity_type, entity_id, metadata)
      VALUES (${req.companyId}::uuid, ${userId}, 'CREATE_SALE', 'JOURNAL', ${journal.id}, ${JSON.stringify(req)})
    `;

    return journal;
  }
);
