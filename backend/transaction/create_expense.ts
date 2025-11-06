import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface CreateExpenseRequest {
  companyId: string;
  date: string;
  amount: number;
  method: "CASH" | "BANK";
  expenseAccountCode: string;
  memo?: string;
}

interface Journal {
  id: string;
  date: string;
  ref?: string;
  memo?: string;
}

// Creates an expense transaction with automatic journal entries.
export const createExpense = api<CreateExpenseRequest, Journal>(
  { expose: true, method: "POST", path: "/transactions/expenses", auth: true },
  async (req) => {
    const auth = getAuthData()!;
    const userId = auth.userID;

    if (req.amount <= 0) {
      throw APIError.invalidArgument("Amount must be greater than zero");
    }

    const cashAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = '1101'
    `;

    const bankAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = '1102'
    `;

    const expenseAccount = await db.queryRow<{ id: string }>`
      SELECT id FROM account 
      WHERE company_id = ${req.companyId}::uuid AND code = ${req.expenseAccountCode} AND type = 'EXPENSE'
    `;

    if (!cashAccount || !bankAccount || !expenseAccount) {
      throw APIError.failedPrecondition("Required accounts not found");
    }

    const creditAccountId = req.method === "CASH" ? cashAccount.id : bankAccount.id;

    const journal = await db.queryRow<Journal>`
      INSERT INTO journal (company_id, journal_date, memo, source, created_by)
      VALUES (${req.companyId}::uuid, ${req.date}, ${req.memo || "Beban Operasional"}, 'CASH', ${userId})
      RETURNING id, journal_date as date, ref, memo
    `;

    if (!journal) {
      throw new Error("Failed to create journal");
    }

    // Debit: Expense
    await db.exec`
      INSERT INTO journal_line (journal_id, account_id, debit, credit)
      VALUES (${journal.id}::uuid, ${expenseAccount.id}::uuid, ${req.amount}, 0)
    `;

    // Credit: Cash/Bank
    await db.exec`
      INSERT INTO journal_line (journal_id, account_id, debit, credit)
      VALUES (${journal.id}::uuid, ${creditAccountId}::uuid, 0, ${req.amount})
    `;

    await db.exec`
      INSERT INTO audit_log (company_id, user_id, action, entity_type, entity_id, metadata)
      VALUES (${req.companyId}::uuid, ${userId}, 'CREATE_EXPENSE', 'JOURNAL', ${journal.id}, ${JSON.stringify(req)})
    `;

    return journal;
  }
);
