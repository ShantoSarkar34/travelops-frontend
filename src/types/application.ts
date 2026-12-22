import type { Jurisdiction } from "@/data/people";
import type { ApplicationStatus, Priority } from "@/lib/application-status";
import type { TimelineTone } from "./client";

export type ChecklistStatus = "verified" | "pending" | "correction_needed";

export type ChecklistItem = {
  id: string;
  name: string;
  /** e.g. a passport or CoS reference */
  ref?: string;
  version: number;
  status: ChecklistStatus;
  detail: string;
};

export type TaskStatus = "todo" | "in_progress" | "blocked" | "completed";

export type CaseTask = {
  id: string;
  title: string;
  assignee: string;
  /** ISO date */
  due?: string;
  status: TaskStatus;
  blockedBy?: string;
};

export type HistoryEvent = {
  id: string;
  actor: string;
  text: string;
  at: string;
  tone: TimelineTone;
};

export type Application = {
  id: string;
  clientId: string;
  clientName: string;
  country: Jurisdiction;
  visaCategory: string;
  sponsor?: string;
  staffId: string;
  officerId: string;
  /** ISO date */
  submitted: string;
  /** ISO date, or null once the case is closed */
  deadline: string | null;
  status: ApplicationStatus;
  priority: Priority;
  notes: string;
  checklist: ChecklistItem[];
  tasks: CaseTask[];
  history: HistoryEvent[];
};
