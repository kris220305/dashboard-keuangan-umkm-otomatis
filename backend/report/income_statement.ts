import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import db from "../db";

interface AccountSummary {
  code: string;
  name: string;
  amount: number;
}

interface IncomeStatementParams {
  companyId: Query<string>;
  from: Query<string>;
  to: Query<string>;
}

interface IncomeStatementResponse {
  revenue: AccountSummary[];
  cogs: AccountSummary[];
  expenses: AccountSummary[];
  totalRevenue: number;
  totalCogs: number;
  grossProfit: number;
  totalExpenses: number;
  netIncome: number;
}

// Generates the Income Statement (Laba Rugi) for a specified period.
export const incomeStatement = api<IncomeStatementParams, IncomeStatementResponse>(
  { expose: true, method: "GET", path: "/reports/income-statement", auth: true },
  async (params) => {
    const revenue: AccountSummary[] = [];
    const cogs: AccountSummary[] = [];
    const expenses: AccountSummary[] = [];

    // Revenue accounts
    for await (const row of db.query<AccountSummary>`
      SELECT a.code, a.name, 
        COALESCE(SUM(jl.credit - jl.debit), 0) as amount
      FROM account a
      LEFT JOIN journal_line jl ON a.id = jl.account_id
      LEFT JOIN journal j ON j.id = jl.journal_id 
        AND j.posted = true 
        AND j.journal_date BETWEEN ${params.from} AND ${params.to}
      WHERE a.company_id = ${params.companyId}::uuid 
        AND a.type = 'REVENUE'
      GROUP BY a.code, a.name
      HAVING COALESCE(SUM(jl.credit - jl.debit), 0) <> 0
      ORDER BY a.code
    `) {
      revenue.push(row);
    }

    // COGS accounts
    for await (const row of db.query<AccountSummary>`
      SELECT a.code, a.name, 
        COALESCE(SUM(jl.debit - jl.credit), 0) as amount
      FROM account a
      LEFT JOIN journal_line jl ON a.id = jl.account_id
      LEFT JOIN journal j ON j.id = jl.journal_id 
        AND j.posted = true 
        AND j.journal_date BETWEEN ${params.from} AND ${params.to}
      WHERE a.company_id = ${params.companyId}::uuid 
        AND a.type = 'COGS'
      GROUP BY a.code, a.name
      HAVING COALESCE(SUM(jl.debit - jl.credit), 0) <> 0
      ORDER BY a.code
    `) {
      cogs.push(row);
    }

    // Expense accounts
    for await (const row of db.query<AccountSummary>`
      SELECT a.code, a.name, 
        COALESCE(SUM(jl.debit - jl.credit), 0) as amount
      FROM account a
      LEFT JOIN journal_line jl ON a.id = jl.account_id
      LEFT JOIN journal j ON j.id = jl.journal_id 
        AND j.posted = true 
        AND j.journal_date BETWEEN ${params.from} AND ${params.to}
      WHERE a.company_id = ${params.companyId}::uuid 
        AND a.type = 'EXPENSE'
      GROUP BY a.code, a.name
      HAVING COALESCE(SUM(jl.debit - jl.credit), 0) <> 0
      ORDER BY a.code
    `) {
      expenses.push(row);
    }

    const totalRevenue = revenue.reduce((sum, item) => sum + item.amount, 0);
    const totalCogs = cogs.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
    const grossProfit = totalRevenue - totalCogs;
    const netIncome = grossProfit - totalExpenses;

    return {
      revenue,
      cogs,
      expenses,
      totalRevenue,
      totalCogs,
      grossProfit,
      totalExpenses,
      netIncome,
    };
  }
);
