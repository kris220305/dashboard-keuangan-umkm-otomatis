import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import db from "../db";

interface CashFlowItem {
  description: string;
  amount: number;
}

interface CashFlowParams {
  companyId: Query<string>;
  from: Query<string>;
  to: Query<string>;
}

interface CashFlowResponse {
  operating: CashFlowItem[];
  investing: CashFlowItem[];
  financing: CashFlowItem[];
  netOperating: number;
  netInvesting: number;
  netFinancing: number;
  netCashFlow: number;
  openingCash: number;
  closingCash: number;
}

// Generates the Cash Flow Statement using the indirect method.
export const cashFlow = api<CashFlowParams, CashFlowResponse>(
  { expose: true, method: "GET", path: "/reports/cash-flow", auth: true },
  async (params) => {
    // Get net income from income statement
    const incomeResult = await db.queryRow<{ netIncome: number }>`
      SELECT 
        COALESCE(SUM(CASE WHEN a.type = 'REVENUE' THEN jl.credit - jl.debit ELSE 0 END), 0)
        - COALESCE(SUM(CASE WHEN a.type IN ('COGS', 'EXPENSE') THEN jl.debit - jl.credit ELSE 0 END), 0) as "netIncome"
      FROM journal j
      JOIN journal_line jl ON j.id = jl.journal_id
      JOIN account a ON a.id = jl.account_id
      WHERE j.company_id = ${params.companyId}::uuid 
        AND j.posted = true
        AND j.journal_date BETWEEN ${params.from} AND ${params.to}
    `;

    const netIncome = incomeResult?.netIncome || 0;

    // Get depreciation
    const depreciationResult = await db.queryRow<{ depreciation: number }>`
      SELECT COALESCE(SUM(jl.debit - jl.credit), 0) as depreciation
      FROM journal j
      JOIN journal_line jl ON j.id = jl.journal_id
      JOIN account a ON a.id = jl.account_id
      WHERE j.company_id = ${params.companyId}::uuid 
        AND j.posted = true
        AND a.code = '6104'
        AND j.journal_date BETWEEN ${params.from} AND ${params.to}
    `;

    const depreciation = depreciationResult?.depreciation || 0;

    // Calculate changes in working capital
    const receivablesChange = await getAccountChange(params.companyId, "1103", params.from, params.to);
    const inventoryChange = await getAccountChange(params.companyId, "1104", params.from, params.to);
    const payablesChange = await getAccountChange(params.companyId, "2101", params.from, params.to);

    const operating: CashFlowItem[] = [
      { description: "Laba Bersih", amount: netIncome },
      { description: "Penyusutan", amount: depreciation },
      { description: "Perubahan Piutang Usaha", amount: -receivablesChange },
      { description: "Perubahan Persediaan", amount: -inventoryChange },
      { description: "Perubahan Utang Usaha", amount: payablesChange },
    ];

    // Investing activities (equipment purchases)
    const equipmentChange = await getAccountChange(params.companyId, "1501", params.from, params.to);
    const investing: CashFlowItem[] = [
      { description: "Pembelian Peralatan", amount: -equipmentChange },
    ];

    // Financing activities (capital)
    const capitalChange = await getAccountChange(params.companyId, "3101", params.from, params.to);
    const financing: CashFlowItem[] = [
      { description: "Setoran Modal", amount: capitalChange },
    ];

    const netOperating = operating.reduce((sum, item) => sum + item.amount, 0);
    const netInvesting = investing.reduce((sum, item) => sum + item.amount, 0);
    const netFinancing = financing.reduce((sum, item) => sum + item.amount, 0);
    const netCashFlow = netOperating + netInvesting + netFinancing;

    // Get opening and closing cash
    const openingCash = await getCashBalance(params.companyId, params.from, true);
    const closingCash = await getCashBalance(params.companyId, params.to, false);

    return {
      operating,
      investing,
      financing,
      netOperating,
      netInvesting,
      netFinancing,
      netCashFlow,
      openingCash,
      closingCash,
    };
  }
);

async function getAccountChange(companyId: string, accountCode: string, from: string, to: string): Promise<number> {
  const result = await db.queryRow<{ change: number }>`
    SELECT 
      COALESCE(SUM(CASE WHEN j.journal_date <= ${to} THEN jl.debit - jl.credit ELSE 0 END), 0)
      - COALESCE(SUM(CASE WHEN j.journal_date < ${from} THEN jl.debit - jl.credit ELSE 0 END), 0) as change
    FROM account a
    LEFT JOIN journal_line jl ON a.id = jl.account_id
    LEFT JOIN journal j ON j.id = jl.journal_id AND j.posted = true
    WHERE a.company_id = ${companyId}::uuid AND a.code = ${accountCode}
  `;

  return result?.change || 0;
}

async function getCashBalance(companyId: string, date: string, isBefore: boolean): Promise<number> {
  const operator = isBefore ? "<" : "<=";
  const query = `
    SELECT COALESCE(SUM(jl.debit - jl.credit), 0) as balance
    FROM account a
    LEFT JOIN journal_line jl ON a.id = jl.account_id
    LEFT JOIN journal j ON j.id = jl.journal_id AND j.posted = true AND j.journal_date ${operator} $2
    WHERE a.company_id = $1 AND a.code IN ('1101', '1102')
  `;

  const result = await db.rawQueryRow<{ balance: number }>(query, companyId, date);
  return result?.balance || 0;
}
