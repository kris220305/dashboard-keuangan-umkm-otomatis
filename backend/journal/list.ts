import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import db from "../db";

interface JournalLine {
  id: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  memo?: string;
}

interface Journal {
  id: string;
  date: string;
  ref?: string;
  memo?: string;
  source: string;
  posted: boolean;
  locked: boolean;
  lines: JournalLine[];
}

interface ListJournalsParams {
  companyId: Query<string>;
  from?: Query<string>;
  to?: Query<string>;
}

interface ListJournalsResponse {
  journals: Journal[];
}

// Retrieves all journals for a company with optional date filtering.
export const list = api<ListJournalsParams, ListJournalsResponse>(
  { expose: true, method: "GET", path: "/journals", auth: true },
  async (params) => {
    const journals: Journal[] = [];

    let query = `
      SELECT id, journal_date as date, ref, memo, source, posted, locked
      FROM journal
      WHERE company_id = $1
    `;
    const queryParams: any[] = [params.companyId];

    if (params.from) {
      queryParams.push(params.from);
      query += ` AND journal_date >= $${queryParams.length}`;
    }

    if (params.to) {
      queryParams.push(params.to);
      query += ` AND journal_date <= $${queryParams.length}`;
    }

    query += ` ORDER BY journal_date DESC, created_at DESC`;

    for await (const journal of db.rawQuery<Journal>(query, ...queryParams)) {
      const lines: JournalLine[] = [];
      for await (const line of db.query<JournalLine>`
        SELECT jl.id, a.code as "accountCode", a.name as "accountName", jl.debit, jl.credit, jl.memo
        FROM journal_line jl
        JOIN account a ON a.id = jl.account_id
        WHERE jl.journal_id = ${journal.id}::uuid
        ORDER BY jl.created_at
      `) {
        lines.push(line);
      }

      journals.push({ ...journal, lines });
    }

    return { journals };
  }
);
