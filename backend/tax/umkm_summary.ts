import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import db from "../db";

interface TaxSummaryParams {
  companyId: Query<string>;
  from: Query<string>;
  to: Query<string>;
}

interface TaxSummaryResponse {
  totalRevenue: number;
  taxRate: number;
  estimatedTax: number;
  period: {
    from: string;
    to: string;
  };
}

// Calculates the UMKM tax summary for a specified period.
export const umkmSummary = api<TaxSummaryParams, TaxSummaryResponse>(
  { expose: true, method: "GET", path: "/tax/umkm", auth: true },
  async (params) => {
    // Get total revenue for the period
    const revenueResult = await db.queryRow<{ totalRevenue: number }>`
      SELECT COALESCE(SUM(jl.credit - jl.debit), 0) as "totalRevenue"
      FROM journal j
      JOIN journal_line jl ON j.id = jl.journal_id
      JOIN account a ON a.id = jl.account_id
      WHERE j.company_id = ${params.companyId}::uuid 
        AND j.posted = true
        AND a.type = 'REVENUE'
        AND j.journal_date BETWEEN ${params.from} AND ${params.to}
    `;

    const totalRevenue = revenueResult?.totalRevenue || 0;

    // Get tax rate from config
    const taxConfig = await db.queryRow<{ rate: number }>`
      SELECT umkm_final_rate as rate
      FROM tax_config
      WHERE company_id = ${params.companyId}::uuid
      ORDER BY year DESC
      LIMIT 1
    `;

    const taxRate = taxConfig?.rate || 0.005;
    const estimatedTax = totalRevenue * taxRate;

    return {
      totalRevenue,
      taxRate,
      estimatedTax,
      period: {
        from: params.from,
        to: params.to,
      },
    };
  }
);
