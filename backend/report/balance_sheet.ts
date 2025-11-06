import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import db from "../db";

interface AccountBalance {
  code: string;
  name: string;
  balance: number;
}

interface BalanceSheetParams {
  companyId: Query<string>;
  asOf: Query<string>;
}

interface BalanceSheetResponse {
  assets: AccountBalance[];
  liabilities: AccountBalance[];
  equity: AccountBalance[];
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
}

// Generates the Balance Sheet (Neraca) as of a specified date.
export const balanceSheet = api<BalanceSheetParams, BalanceSheetResponse>(
  { expose: true, method: "GET", path: "/reports/balance-sheet", auth: true },
  async (params) => {
    const assets: AccountBalance[] = [];
    const liabilities: AccountBalance[] = [];
    const equity: AccountBalance[] = [];

    // Assets
    for await (const row of db.query<AccountBalance>`
      SELECT a.code, a.name,
        COALESCE(SUM(jl.debit - jl.credit), 0) as balance
      FROM account a
      LEFT JOIN journal_line jl ON a.id = jl.account_id
      LEFT JOIN journal j ON j.id = jl.journal_id 
        AND j.posted = true 
        AND j.journal_date <= ${params.asOf}
      WHERE a.company_id = ${params.companyId}::uuid 
        AND a.type IN ('ASSET', 'CONTRA')
      GROUP BY a.code, a.name
      HAVING COALESCE(SUM(jl.debit - jl.credit), 0) <> 0
      ORDER BY a.code
    `) {
      assets.push(row);
    }

    // Liabilities
    for await (const row of db.query<AccountBalance>`
      SELECT a.code, a.name,
        COALESCE(SUM(jl.credit - jl.debit), 0) as balance
      FROM account a
      LEFT JOIN journal_line jl ON a.id = jl.account_id
      LEFT JOIN journal j ON j.id = jl.journal_id 
        AND j.posted = true 
        AND j.journal_date <= ${params.asOf}
      WHERE a.company_id = ${params.companyId}::uuid 
        AND a.type = 'LIABILITY'
      GROUP BY a.code, a.name
      HAVING COALESCE(SUM(jl.credit - jl.debit), 0) <> 0
      ORDER BY a.code
    `) {
      liabilities.push(row);
    }

    // Equity
    for await (const row of db.query<AccountBalance>`
      SELECT a.code, a.name,
        COALESCE(SUM(jl.credit - jl.debit), 0) as balance
      FROM account a
      LEFT JOIN journal_line jl ON a.id = jl.account_id
      LEFT JOIN journal j ON j.id = jl.journal_id 
        AND j.posted = true 
        AND j.journal_date <= ${params.asOf}
      WHERE a.company_id = ${params.companyId}::uuid 
        AND a.type = 'EQUITY'
      GROUP BY a.code, a.name
      HAVING COALESCE(SUM(jl.credit - jl.debit), 0) <> 0
      ORDER BY a.code
    `) {
      equity.push(row);
    }

    const totalAssets = assets.reduce((sum, item) => sum + item.balance, 0);
    const totalLiabilities = liabilities.reduce((sum, item) => sum + item.balance, 0);
    const totalEquity = equity.reduce((sum, item) => sum + item.balance, 0);

    return {
      assets,
      liabilities,
      equity,
      totalAssets,
      totalLiabilities,
      totalEquity,
    };
  }
);
