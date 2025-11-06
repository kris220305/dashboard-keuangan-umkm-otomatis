import { Bucket } from "encore.dev/storage/objects";

export const attachmentsBucket = new Bucket("attachments", {
  public: false,
  versioned: false,
});
