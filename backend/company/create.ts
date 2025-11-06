import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface CreateCompanyRequest {
  name: string;
  sector: "KULINER" | "KONVEKSI" | "PERDAGANGAN" | "JASA" | "LAINNYA";
  npwp?: string;
  nib?: string;
  address?: string;
  fiscalYearStart: string; // YYYY-MM-DD
}

interface Company {
  id: string;
  name: string;
  sector: string;
  npwp?: string;
  nib?: string;
  address?: string;
}

// Creates a new company with default Chart of Accounts.
export const create = api<CreateCompanyRequest, Company>(
  { expose: true, method: "POST", path: "/companies", auth: true },
  async (req) => {
    const auth = getAuthData()!;
    const userId = auth.userID;

    const company = await db.queryRow<Company>`
      INSERT INTO company (user_id, name, sector, npwp, nib, address)
      VALUES (${userId}, ${req.name}, ${req.sector}, ${req.npwp || null}, ${req.nib || null}, ${req.address || null})
      RETURNING id, name, sector, npwp, nib, address
    `;

    if (!company) {
      throw new Error("Failed to create company");
    }

    // Create default fiscal year
    const startDate = new Date(req.fiscalYearStart);
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
    endDate.setDate(endDate.getDate() - 1);

    await db.exec`
      INSERT INTO fiscal_year (company_id, year, start_date, end_date)
      VALUES (${company.id}, ${startDate.getFullYear()}, ${startDate.toISOString()}, ${endDate.toISOString()})
    `;

    // Create default COA using stored function
    await db.exec`SELECT create_default_coa(${company.id}::uuid, ${req.sector}::sector_type)`;

    // Create default tax config
    await db.exec`
      INSERT INTO tax_config (company_id, year, umkm_final_rate)
      VALUES (${company.id}, ${startDate.getFullYear()}, 0.005)
    `;

    // Log audit trail
    await db.exec`
      INSERT INTO audit_log (company_id, user_id, action, entity_type, entity_id, metadata)
      VALUES (${company.id}, ${userId}, 'CREATE', 'COMPANY', ${company.id}, ${JSON.stringify(req)})
    `;

    return company;
  }
);
