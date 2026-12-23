import { differenceInCalendarDays, parseISO } from "date-fns";
import { REFERENCE_DATE } from "@/data/dashboard";
import { getOfficer, getStaff, type Jurisdiction } from "@/data/people";
import type { ApplicationStatus, Priority } from "@/lib/application-status";
import type { Application } from "@/types/application";

export type StatusTab = "all" | ApplicationStatus;
export type SortKey = "deadline" | "submitted" | "priority" | "client";

export type ApplicationFilters = {
  tab: StatusTab;
  query: string;
  country: "all" | Jurisdiction;
  priority: "all" | Priority;
  sort: SortKey;
};

export const defaultFilters: ApplicationFilters = {
  tab: "all",
  query: "",
  country: "all",
  priority: "all",
  sort: "deadline",
};

/** "All" means the active pipeline: everything not yet decided. */
export const activeStatuses: ApplicationStatus[] = [
  "inquiry",
  "documents_pending",
  "document_verification",
  "officer_review",
  "submitted",
  "processing",
];

const priorityRank: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  normal: 2,
};

function byDeadline(a: Application, b: Application): number {
  if (a.deadline && b.deadline)
    return a.deadline.localeCompare(b.deadline) || a.id.localeCompare(b.id);
  if (a.deadline) return -1;
  if (b.deadline) return 1;
  return b.id.localeCompare(a.id);
}

export function selectApplications(
  applications: Application[],
  filters: ApplicationFilters,
): Application[] {
  const q = filters.query.trim().toLowerCase();
  const list = applications.filter((app) => {
    if (
      filters.tab === "all"
        ? !activeStatuses.includes(app.status)
        : app.status !== filters.tab
    ) {
      return false;
    }
    if (filters.country !== "all" && app.country !== filters.country)
      return false;
    if (filters.priority !== "all" && app.priority !== filters.priority)
      return false;
    if (q) {
      const haystack = [
        app.id,
        app.clientName,
        app.clientId,
        app.visaCategory,
        app.country,
        getStaff(app.staffId).name,
        getOfficer(app.officerId).name,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  list.sort((a, b) => {
    switch (filters.sort) {
      case "submitted":
        return (
          b.submitted.localeCompare(a.submitted) || b.id.localeCompare(a.id)
        );
      case "priority":
        return (
          priorityRank[a.priority] - priorityRank[b.priority] ||
          byDeadline(a, b)
        );
      case "client":
        return a.clientName.localeCompare(b.clientName) || byDeadline(a, b);
      default:
        return byDeadline(a, b);
    }
  });
  return list;
}

export function countByTab(
  applications: Application[],
): Record<StatusTab, number> {
  const counts: Record<string, number> = { all: 0 };
  for (const app of applications) {
    counts[app.status] = (counts[app.status] ?? 0) + 1;
    if (activeStatuses.includes(app.status)) counts.all += 1;
  }
  return counts as Record<StatusTab, number>;
}

export function deadlineTone(deadline: string | null): string {
  if (!deadline) return "text-slate-500";
  const days = differenceInCalendarDays(
    parseISO(deadline),
    parseISO(REFERENCE_DATE),
  );
  if (days <= 2) return "text-danger";
  if (days <= 3) return "text-warning";
  return "text-slate-600";
}
