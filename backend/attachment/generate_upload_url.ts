import { api } from "encore.dev/api";
import { attachmentsBucket } from "../storage";

interface GenerateUploadUrlRequest {
  companyId: string;
  filename: string;
}

interface GenerateUploadUrlResponse {
  uploadUrl: string;
  filePath: string;
}

// Generates a signed URL for direct file upload from the client.
export const generateUploadUrl = api<GenerateUploadUrlRequest, GenerateUploadUrlResponse>(
  { expose: true, method: "POST", path: "/attachments/upload-url", auth: true },
  async (req) => {
    const timestamp = Date.now();
    const filePath = `${req.companyId}/${timestamp}-${req.filename}`;

    const { url } = await attachmentsBucket.signedUploadUrl(filePath, {
      ttl: 3600,
    });

    return {
      uploadUrl: url,
      filePath,
    };
  }
);
