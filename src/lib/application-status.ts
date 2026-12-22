import type { PillTone } from "@/components/ui/pill";

export const applicationStatuses = [
  "inquiry",
  "documents_pending",
  "document_verification",
  "officer_review",
  "submitted",
  "processing",
  "approved",
  "rejected",
  "cancelled",
] as const;

export type ApplicationStatus = (typeof applicationStatuses)[number];
export type Priority = "urgent" | "high" | "normal";

export const statusMeta: Record<
  ApplicationStatus,
  { label: string; tabLabel: string; tone: PillTone }
> = {
  inquiry: { label: "Inquiry", tabLabel: "Inquiry", tone: "neutral" },
  documents_pending: {
    label: "Docs Pending",
    tabLabel: "Docs Pending",
    tone: "amber",
  },
  document_verification: {
    label: "Doc Verification",
    tabLabel: "Verification",
    tone: "blue",
  },
  officer_review: {
    label: "Officer Review",
    tabLabel: "Officer Review",
    tone: "blue",
  },
  submitted: { label: "Submitted", tabLabel: "Submitted", tone: "neutral" },
  processing: { label: "Processing", tabLabel: "Processing", tone: "neutral" },
  approved: { label: "Approved", tabLabel: "Approved", tone: "green" },
  rejected: { label: "Rejected", tabLabel: "Rejected", tone: "red" },
  cancelled: { label: "Cancelled", tabLabel: "Cancelled", tone: "neutral" },
};

export const priorityMeta: Record<Priority, { label: string; tone: PillTone }> =
  {
    urgent: { label: "Urgent", tone: "red" },
    high: { label: "High", tone: "amber" },
    normal: { label: "Normal", tone: "neutral" },
  };

/** The 7 steps shown in the application stepper. "Decision" covers approved, rejected and cancelled. */
export const pipelineSteps = [
  "Inquiry",
  "Docs Pending",
  "Verification",
  "Officer Review",
  "Submitted",
  "Processing",
  "Decision",
] as const;

export const decisionStatuses: readonly ApplicationStatus[] = [
  "approved",
  "rejected",
  "cancelled",
];

export function stepIndex(status: ApplicationStatus): number {
  switch (status) {
    case "inquiry":
      return 0;
    case "documents_pending":
      return 1;
    case "document_verification":
      return 2;
    case "officer_review":
      return 3;
    case "submitted":
      return 4;
    case "processing":
      return 5;
    default:
      return 6;
  }
}

const flow: ApplicationStatus[] = [
  "inquiry",
  "documents_pending",
  "document_verification",
  "officer_review",
  "submitted",
  "processing",
];

/** The next status in the normal flow, or null once an application is at Processing or decided. */
export function nextStatus(
  status: ApplicationStatus,
): ApplicationStatus | null {
  const index = flow.indexOf(status);
  return index >= 0 && index < flow.length - 1 ? flow[index + 1] : null;
}
