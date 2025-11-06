import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import db from "../db";

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
  balance: number;
  isActive: boolean;
}

interface ListAccountsParams {
  companyId: Query<string>;
}

interface ListAccountsResponse {
  accounts: Account[];
}

// Retrieves the Chart of Accounts for a company.
export const list = api<ListAccountsParams, ListAccountsResponse>(
  { expose: true, method: "GET", path: "/accounts", auth: true },
  async (params) => {
    const accounts: Account[] = [];
    for await (const account of db.query<Account>`
      SELECT id, code, name, type, balance, is_active as "isActive"
      FROM account
      WHERE company_id = ${params.companyId}::uuid AND is_active = true
      ORDER BY code
    `) {
      accounts.push(account);
    }

    return { accounts };
  }
);
