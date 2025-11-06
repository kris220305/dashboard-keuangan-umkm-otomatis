import { api } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import db from "../db";

interface Company {
  id: string;
  name: string;
  sector: string;
  npwp?: string;
  nib?: string;
  address?: string;
}

interface ListCompaniesResponse {
  companies: Company[];
}

// Retrieves all companies for the current user.
export const list = api<void, ListCompaniesResponse>(
  { expose: true, method: "GET", path: "/companies", auth: true },
  async () => {
    const auth = getAuthData()!;
    const userId = auth.userID;

    const companies: Company[] = [];
    for await (const company of db.query<Company>`
      SELECT id, name, sector, npwp, nib, address
      FROM company
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `) {
      companies.push(company);
    }

    return { companies };
  }
);
