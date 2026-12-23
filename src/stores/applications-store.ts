import { format } from "date-fns";
import { create } from "zustand";
import { checklistTemplate, initialApplications } from "@/data/applications";
import {
  getOfficer,
  getStaff,
  officerForCountry,
  type Jurisdiction,
} from "@/data/people";
import {
  statusMeta,
  type ApplicationStatus,
  type Priority,
} from "@/lib/application-status";
import type {
  Application,
  CaseTask,
  HistoryEvent,
  TaskStatus,
} from "@/types/application";
import type { TimelineTone } from "@/types/client";

const ACTOR = "Elena Vance";

export type NewApplicationInput = {
  clientId: string;
  clientName: string;
  country: Jurisdiction;
  visaCategory: string;
  staffId: string;
  priority: Priority;
  /** ISO date */
  deadline: string;
  sponsor?: string;
};

type ApplicationsState = {
  applications: Application[];
  addApplication: (input: NewApplicationInput) => Application;
  setStatus: (id: string, status: ApplicationStatus) => void;
  verifyDocument: (id: string, itemId: string) => void;
  requestCorrection: (id: string, itemId: string, note: string) => void;
  assignOfficer: (id: string, officerId: string) => void;
  addTask: (
    id: string,
    task: { title: string; assignee: string; due?: string },
  ) => void;
  setTaskStatus: (id: string, taskId: string, status: TaskStatus) => void;
};

function historyEvent(
  appId: string,
  text: string,
  tone: TimelineTone,
): HistoryEvent {
  return {
    id: `${appId}-evt-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
    actor: ACTOR,
    text,
    at: format(new Date(), "dd MMM HH:mm"),
    tone,
  };
}

function update(
  applications: Application[],
  id: string,
  change: (app: Application) => Application,
): Application[] {
  return applications.map((app) => (app.id === id ? change(app) : app));
}

export const useApplicationsStore = create<ApplicationsState>((set, get) => ({
  applications: initialApplications,

  addApplication: (input) => {
    const maxNumber = get()
      .applications.filter((app) => app.id.startsWith("APP-2026-"))
      .reduce((max, app) => Math.max(max, Number(app.id.slice(9))), 0);
    const id = `APP-2026-${String(maxNumber + 1).padStart(4, "0")}`;
    const application: Application = {
      id,
      clientId: input.clientId,
      clientName: input.clientName,
      country: input.country,
      visaCategory: input.visaCategory,
      sponsor: input.sponsor,
      staffId: input.staffId,
      officerId: officerForCountry(input.country).id,
      submitted: format(new Date(), "yyyy-MM-dd"),
      deadline: input.deadline,
      status: "documents_pending",
      priority: input.priority,
      notes: "",
      checklist: checklistTemplate.map((name, index) => ({
        id: `${id}-doc-${index + 1}`,
        name,
        version: 1,
        status: "pending",
        detail: "Awaiting upload from client",
      })),
      tasks: [
        {
          id: `${id}-task-1`,
          title: "Collect documents from client",
          assignee: getStaff(input.staffId).name,
          status: "in_progress",
        },
      ],
      history: [historyEvent(id, `created application ${id}`, "success")],
    };
    set((state) => ({ applications: [application, ...state.applications] }));
    return application;
  },

  setStatus: (id, status) =>
    set((state) => ({
      applications: update(state.applications, id, (app) => ({
        ...app,
        status,
        history: [
          historyEvent(
            id,
            `moved the application to ${statusMeta[status].label}`,
            "brand",
          ),
          ...app.history,
        ],
      })),
    })),

  verifyDocument: (id, itemId) =>
    set((state) => ({
      applications: update(state.applications, id, (app) => {
        const item = app.checklist.find((entry) => entry.id === itemId);
        if (!item) return app;
        return {
          ...app,
          checklist: app.checklist.map((entry) =>
            entry.id === itemId
              ? {
                  ...entry,
                  status: "verified",
                  detail: `v${entry.version} · Verified by ${ACTOR}`,
                }
              : entry,
          ),
          history: [
            historyEvent(id, `verified ${item.name}`, "success"),
            ...app.history,
          ],
        };
      }),
    })),

  requestCorrection: (id, itemId, note) =>
    set((state) => ({
      applications: update(state.applications, id, (app) => {
        const item = app.checklist.find((entry) => entry.id === itemId);
        if (!item) return app;
        const task: CaseTask = {
          id: `${id}-task-${Date.now()}`,
          title: `Obtain corrected ${item.name} from client`,
          assignee: getStaff(app.staffId).name,
          status: "in_progress",
        };
        return {
          ...app,
          checklist: app.checklist.map((entry) =>
            entry.id === itemId
              ? {
                  ...entry,
                  status: "correction_needed",
                  detail: `v${entry.version} · ${note}`,
                }
              : entry,
          ),
          tasks: [...app.tasks, task],
          history: [
            historyEvent(
              id,
              `requested a correction on ${item.name}`,
              "warning",
            ),
            ...app.history,
          ],
        };
      }),
    })),

  assignOfficer: (id, officerId) =>
    set((state) => ({
      applications: update(state.applications, id, (app) => ({
        ...app,
        officerId,
        history: [
          historyEvent(
            id,
            `assigned ${getOfficer(officerId).name} as country officer`,
            "brand",
          ),
          ...app.history,
        ],
      })),
    })),

  addTask: (id, task) =>
    set((state) => ({
      applications: update(state.applications, id, (app) => ({
        ...app,
        tasks: [
          ...app.tasks,
          { id: `${id}-task-${Date.now()}`, status: "todo", ...task },
        ],
        history: [
          historyEvent(id, `added task "${task.title}"`, "slate"),
          ...app.history,
        ],
      })),
    })),

  setTaskStatus: (id, taskId, status) =>
    set((state) => ({
      applications: update(state.applications, id, (app) => ({
        ...app,
        tasks: app.tasks.map((task) =>
          task.id === taskId ? { ...task, status } : task,
        ),
      })),
    })),
}));
