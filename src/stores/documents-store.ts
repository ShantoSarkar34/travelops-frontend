import { format } from "date-fns";
import { create } from "zustand";
import { initialDocuments } from "@/data/documents";
import { officerPrincipalId, staffPrincipalId } from "@/data/principals";
import { defaultPermissions, normalizePermissions } from "@/lib/document-meta";
import type {
  AccessLevel,
  DocumentCategory,
  DocumentFileType,
  PermissionMap,
  VaultDocument,
} from "@/types/document";
import { useApplicationsStore } from "./applications-store";

const ACTOR_NAME = "Elena Vance";
const ACTOR_SHORT = "Elena V.";

export type NewDocumentInput = {
  applicationId: string;
  fileName: string;
  fileType: DocumentFileType;
  sizeLabel: string;
  category: DocumentCategory;
  accessLevel: AccessLevel;
  expiry: string | null;
};

type DocumentsState = {
  documents: VaultDocument[];
  approve: (id: string) => void;
  flag: (id: string, kind: "correction" | "reject", note: string) => void;
  updateAccess: (
    id: string,
    input: {
      accessLevel: AccessLevel;
      permissions: PermissionMap;
      applyToCase: boolean;
    },
  ) => void;
  addDocument: (input: NewDocumentInput) => VaultDocument;
  replaceVersion: (
    id: string,
    input: { sizeLabel: string; expiry: string | null },
  ) => void;
};

const today = () => format(new Date(), "yyyy-MM-dd");

function nextVersion(version: string): string {
  const major = Number(version.slice(1).split(".")[0]);
  return Number.isFinite(major) ? `v${major + 1}.0` : "v2.0";
}

function clonePermissions(permissions: PermissionMap): PermissionMap {
  return Object.fromEntries(
    Object.entries(permissions).map(([id, keys]) => [id, [...keys]]),
  );
}

export const useDocumentsStore = create<DocumentsState>((set, get) => ({
  documents: initialDocuments,

  approve: (id) => {
    const doc = get().documents.find((entry) => entry.id === id);
    if (!doc) return;
    set((state) => ({
      documents: state.documents.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: "approved",
              review: undefined,
              updated: today(),
            }
          : entry,
      ),
    }));
    if (doc.checklistItemId) {
      useApplicationsStore
        .getState()
        .verifyDocument(doc.applicationId, doc.checklistItemId);
    }
  },

  flag: (id, kind, note) => {
    const doc = get().documents.find((entry) => entry.id === id);
    if (!doc) return;
    set((state) => ({
      documents: state.documents.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: kind === "correction" ? "correction_needed" : "rejected",
              review: {
                author: ACTOR_NAME,
                role: "Agency Owner",
                officer: false,
                text: note,
              },
              previewNote: undefined,
              updated: today(),
            }
          : entry,
      ),
    }));
    if (doc.checklistItemId) {
      useApplicationsStore
        .getState()
        .requestCorrection(
          doc.applicationId,
          doc.checklistItemId,
          kind === "reject" ? `Rejected: ${note}` : note,
        );
    }
  },

  updateAccess: (id, { accessLevel, permissions, applyToCase }) => {
    const target = get().documents.find((entry) => entry.id === id);
    if (!target) return;
    set((state) => ({
      documents: state.documents.map((entry) =>
        entry.id === id ||
        (applyToCase && entry.applicationId === target.applicationId)
          ? {
              ...entry,
              accessLevel,
              permissions: normalizePermissions(
                clonePermissions(permissions),
                accessLevel,
              ),
            }
          : entry,
      ),
    }));
  },

  addDocument: (input) => {
    const maxNumber = get().documents.reduce(
      (max, entry) => Math.max(max, Number(entry.id.slice(4))),
      0,
    );
    const app = useApplicationsStore
      .getState()
      .applications.find((entry) => entry.id === input.applicationId);
    const document: VaultDocument = {
      id: `DOC-${maxNumber + 1}`,
      applicationId: input.applicationId,
      fileName: input.fileName,
      fileType: input.fileType,
      sizeLabel: input.sizeLabel,
      format:
        input.fileType === "pdf"
          ? "PDF"
          : input.fileType === "docx"
            ? "DOCX"
            : "Image",
      category: input.category,
      version: "v1.0",
      status: "pending_review",
      accessLevel: input.accessLevel,
      expiry: input.expiry,
      updated: today(),
      uploadedBy: ACTOR_NAME,
      versions: [{ version: "v1.0", date: today(), by: ACTOR_SHORT }],
      permissions: defaultPermissions(
        input.accessLevel,
        staffPrincipalId(app?.staffId ?? "sarah"),
        officerPrincipalId(app?.officerId ?? "alistair"),
      ),
    };
    set((state) => ({ documents: [document, ...state.documents] }));
    return document;
  },

  replaceVersion: (id, { sizeLabel, expiry }) =>
    set((state) => ({
      documents: state.documents.map((entry) => {
        if (entry.id !== id) return entry;
        const version = nextVersion(entry.version);
        return {
          ...entry,
          version,
          sizeLabel,
          expiry,
          status: "pending_review",
          review: undefined,
          previewNote: undefined,
          updated: today(),
          uploadedBy: ACTOR_NAME,
          versions: [
            { version, date: today(), by: ACTOR_SHORT },
            ...entry.versions,
          ],
        };
      }),
    })),
}));
