import type { PillTone } from "@/components/ui/pill";
import { CURRENT_USER_ID, getPrincipal } from "@/data/principals";
import type {
  AccessLevel,
  DocumentCategory,
  DocumentStatus,
  PermissionKey,
  PermissionMap,
} from "@/types/document";

export const documentStatusMeta: Record<
  DocumentStatus,
  { label: string; shortLabel: string; tone: PillTone }
> = {
  approved: { label: "Approved", shortLabel: "Approved", tone: "green" },
  correction_needed: {
    label: "Correction Needed",
    shortLabel: "Correction",
    tone: "amber",
  },
  pending_review: {
    label: "Pending Review",
    shortLabel: "Pending",
    tone: "blue",
  },
  rejected: { label: "Rejected", shortLabel: "Rejected", tone: "red" },
};

export const accessLevelMeta: Record<
  AccessLevel,
  { label: string; tone: PillTone; description: string }
> = {
  case_authorized: {
    label: "Case-Authorized",
    tone: "blue",
    description:
      "Authorized users on this case can view and review the document.",
  },
  view_only_pii: {
    label: "View-Only (PII)",
    tone: "red",
    description:
      "Contains personal identity data. Country officers can view but cannot download.",
  },
  restricted: {
    label: "Restricted",
    tone: "neutral",
    description: "Agency staff only. Country officers have no access.",
  },
};

export const allPermissions: PermissionKey[] = [
  "view",
  "download",
  "upload",
  "replace",
  "approve",
  "reject",
  "delete",
];

export const permissionLabels: Record<PermissionKey, string> = {
  view: "View",
  download: "Download",
  upload: "Upload",
  replace: "Replace",
  approve: "Approve",
  reject: "Reject",
  delete: "Delete",
};

export const documentCategories: DocumentCategory[] = [
  "Passport",
  "Bank Statement",
  "Employment",
  "Visa Form",
  "Insurance",
];

export function categoryForChecklist(name: string): DocumentCategory {
  const text = name.toLowerCase();
  if (text.includes("passport")) return "Passport";
  if (text.includes("funds") || text.includes("bank")) return "Bank Statement";
  if (text.includes("employment")) return "Employment";
  if (text.includes("insurance")) return "Insurance";
  return "Visa Form";
}

/** Owner and the case's staff have full access. The country officer gets what the access level allows. */
export function defaultPermissions(
  accessLevel: AccessLevel,
  staffPrincipalId: string,
  officerPrincipalId: string,
): PermissionMap {
  const map: PermissionMap = {
    [CURRENT_USER_ID]: [...allPermissions],
    [staffPrincipalId]: [...allPermissions],
  };
  if (accessLevel === "case_authorized")
    map[officerPrincipalId] = ["view", "approve", "reject"];
  if (accessLevel === "view_only_pii") map[officerPrincipalId] = ["view"];
  return map;
}

/** Enforces the access level: restricted removes officers, PII removes officer downloads. */
export function normalizePermissions(
  permissions: PermissionMap,
  accessLevel: AccessLevel,
): PermissionMap {
  const result: PermissionMap = {};
  for (const [id, keys] of Object.entries(permissions)) {
    let next = [...keys];
    if (getPrincipal(id)?.kind === "officer") {
      if (accessLevel === "restricted") continue;
      if (accessLevel === "view_only_pii")
        next = next.filter((key) => key !== "download");
    }
    if (id === CURRENT_USER_ID) next = [...allPermissions];
    if (next.length > 0) result[id] = next;
  }
  return result;
}

export function permissionSummary(keys: PermissionKey[]): {
  label: string;
  tone: PillTone;
} {
  const set = new Set(keys);
  if (allPermissions.every((key) => set.has(key)))
    return { label: "Full Case", tone: "green" };
  if (
    set.size === 3 &&
    set.has("view") &&
    set.has("approve") &&
    set.has("reject")
  ) {
    return { label: "View + Review", tone: "blue" };
  }
  if (set.size === 1 && set.has("view"))
    return { label: "View Only", tone: "neutral" };
  return { label: `${set.size} permissions`, tone: "neutral" };
}
