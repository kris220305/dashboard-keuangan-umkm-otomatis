import { api, APIError } from "encore.dev/api";
import { getAuthData } from "~encore/auth";
import { attachmentsBucket } from "../storage";
import db from "../db";

interface UploadRequest {
  companyId: string;
  journalId?: string;
  filename: string;
  contentType: string;
  data: string; // base64 encoded
}

interface UploadResponse {
  id: string;
  filename: string;
  url: string;
}

// Uploads an attachment (receipt/proof) for a transaction.
export const upload = api<UploadRequest, UploadResponse>(
  { expose: true, method: "POST", path: "/attachments/upload", auth: true },
  async (req) => {
    const auth = getAuthData()!;
    const userId = auth.userID;

    if (!req.data || !req.filename) {
      throw APIError.invalidArgument("Missing required fields");
    }

    try {
      // Decode base64
      const buffer = Buffer.from(req.data, "base64");
      
      // Generate unique filename
      const timestamp = Date.now();
      const filePath = `${req.companyId}/${timestamp}-${req.filename}`;

      // Upload to bucket
      await attachmentsBucket.upload(filePath, buffer, {
        contentType: req.contentType,
      });

      // Create hash for integrity
      const crypto = await import("crypto");
      const hash = crypto.createHash("sha256").update(buffer).digest("hex");

      // Save to database
      const attachment = await db.queryRow<UploadResponse>`
        INSERT INTO attachment (
          company_id, journal_id, filename, file_path, 
          file_size, mime_type, file_hash, created_by
        )
        VALUES (
          ${req.companyId}::uuid, 
          ${req.journalId || null}::uuid, 
          ${req.filename}, 
          ${filePath},
          ${buffer.length}, 
          ${req.contentType}, 
          ${hash}, 
          ${userId}
        )
        RETURNING id, filename, file_path as url
      `;

      if (!attachment) {
        throw new Error("Failed to save attachment");
      }

      return attachment;
    } catch (error) {
      throw APIError.internal("Failed to upload attachment");
    }
  }
);
