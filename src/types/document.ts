export type DocumentStatus =
  | "approved"
  | "correction_needed"
  | "pending_review"
  | "rejected";
export type AccessLevel = "case_authorized" | "view_only_pii" | "restricted";
export type DocumentCategory =
  | "Passport"
  | "Bank Statement"
  | "Employment"
  | "Visa Form"
  | "Insurance";
export type DocumentFileType = "pdf" | "docx" | "image";

export type PermissionKey =
  | "view"
  | "download"
  | "upload"
  | "replace"
  | "approve"
  | "reject"
  | "delete";

/** Principal id (e.g. "staff:sarah") to the permissions that principal holds on a document. */
export type PermissionMap = Record<string, PermissionKey[]>;

export type DocumentVersion = {
  version: string;
  /** ISO date */
  date: string;
  by: string;
};

export type DocumentReview = {
  author: string;
  role: string;
  officer: boolean;
  text: string;
};

export type VaultDocument = {
  id: string;
  applicationId: string;
  /** Links the document to a line of the application's document checklist. */
  checklistItemId?: string;
  fileName: string;
  fileType: DocumentFileType;
  sizeLabel: string;
  format: string;
  category: DocumentCategory;
  version: string;
  status: DocumentStatus;
  accessLevel: AccessLevel;
  /** ISO date, or null when the document does not expire */
  expiry: string | null;
  /** ISO date */
  updated: string;
  uploadedBy: string;
  versions: DocumentVersion[];
  review?: DocumentReview;
  previewNote?: string;
  permissions: PermissionMap;
};
