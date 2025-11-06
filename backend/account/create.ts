import { api } from "encore.dev/api";
import db from "../db";

interface CreateAccountRequest {
  companyId: string;
  code: string;
  name: string;
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE" | "COGS" | "CONTRA";
  parentId?: string;
}

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
}

// Creates a new account in the Chart of Accounts.
export const create = api<CreateAccountRequest, Account>(
  { expose: true, method: "POST", path: "/accounts", auth: true },
  async (req) => {
    const account = await db.queryRow<Account>`
      INSERT INTO account (company_id, code, name, type, parent_id)
      VALUES (${req.companyId}::uuid, ${req.code}, ${req.name}, ${req.type}, ${req.parentId || null}::uuid)
      RETURNING id, code, name, type
    `;

    if (!account) {
      throw new Error("Failed to create account");
    }

    return account;
  }
);
