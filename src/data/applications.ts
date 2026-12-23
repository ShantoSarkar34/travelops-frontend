import { addDays, format, parseISO } from "date-fns";
import {
  applicationStatuses,
  statusMeta,
  type ApplicationStatus,
  type Priority,
} from "@/lib/application-status";
import { createRng, int, pick } from "@/lib/seeded";
import type {
  Application,
  CaseTask,
  ChecklistItem,
  HistoryEvent,
} from "@/types/application";
import { initialClients } from "./clients";
import {
  getOfficer,
  getStaff,
  officerForCountry,
  staffMembers,
  type Jurisdiction,
} from "./people";

/** Statuses sum to 511. The five active pipeline statuses sum to 386 (dashboard "Active Applications"). */
const TARGET_COUNTS: Record<ApplicationStatus, number> = {
  inquiry: 0,
  documents_pending: 74,
  document_verification: 58,
  officer_review: 84,
  submitted: 92,
  processing: 78,
  approved: 112,
  rejected: 9,
  cancelled: 4,
};

export const checklistTemplate = [
  "Passport Bio-Page",
  "Proof of Funds (Last 90 Days)",
  "Employment Contract & Salary Letter",
  "Sponsorship / Invitation Letter",
  "Police Clearance Certificate",
] as const;

const verifiedByStatus: Record<ApplicationStatus, number> = {
  inquiry: 0,
  documents_pending: 2,
  document_verification: 3,
  officer_review: 4,
  submitted: 5,
  processing: 5,
  approved: 5,
  rejected: 3,
  cancelled: 2,
};

const taskByStatus: Record<
  ApplicationStatus,
  { title: string; status: CaseTask["status"] }
> = {
  inquiry: {
    title: "Qualify the inquiry and send the document list",
    status: "todo",
  },
  documents_pending: {
    title: "Collect missing documents from client",
    status: "in_progress",
  },
  document_verification: {
    title: "Verify uploaded documents",
    status: "in_progress",
  },
  officer_review: {
    title: "Country officer review and sign-off",
    status: "in_progress",
  },
  submitted: {
    title: "Track submission acknowledgement",
    status: "in_progress",
  },
  processing: {
    title: "Monitor processing and respond to queries",
    status: "in_progress",
  },
  approved: { title: "Send approval notice to client", status: "completed" },
  rejected: { title: "Prepare rejection review summary", status: "completed" },
  cancelled: { title: "Close the case file", status: "completed" },
};

export const visaCategories: Record<Jurisdiction, string[]> = {
  "United Kingdom": [
    "Skilled Worker (Tier 2)",
    "Student Visa",
    "Visitor Visa",
    "Family Visa",
  ],
  Germany: [
    "EU Blue Card",
    "Job Seeker Visa",
    "Student Visa",
    "Family Reunion",
  ],
  Canada: ["Express Entry PR", "Study Permit", "Work Permit", "Visitor Visa"],
  Australia: [
    "Subclass 482 TSS",
    "Student Visa (Subclass 500)",
    "Skilled Independent (189)",
    "Visitor Visa (600)",
  ],
  France: [
    "Schengen Business",
    "Schengen Tourist",
    "Talent Passport",
    "Student Long-Stay",
  ],
};

const notePool = [
  "",
  "Client prefers contact by email.",
  "Awaiting employer confirmation before the next step.",
  "Fast-track requested by the client.",
  "Family members will apply separately.",
  "Translation of civil documents ordered.",
];

type BaseApplication = Omit<
  Application,
  "checklist" | "tasks" | "history" | "notes"
>;

const pad4 = (value: number) => String(value).padStart(4, "0");
const isoAfter = (base: string, days: number) =>
  format(addDays(parseISO(base), days), "yyyy-MM-dd");

function makeCase(
  base: BaseApplication,
  rng: () => number,
): Pick<Application, "checklist" | "tasks" | "history" | "notes"> {
  const staff = getStaff(base.staffId);
  const officer = getOfficer(base.officerId);
  const verifiedCount = verifiedByStatus[base.status];

  const checklist: ChecklistItem[] = checklistTemplate.map((name, index) => {
    const verified = index < verifiedCount;
    const verifier = index % 2 === 0 ? staff.name : officer.name;
    return {
      id: `${base.id}-doc-${index + 1}`,
      name,
      version: 1,
      status: verified ? "verified" : "pending",
      detail: verified
        ? `v1 · Verified by ${verifier}`
        : "Awaiting upload from client",
    };
  });

  const task = taskByStatus[base.status];
  const tasks: CaseTask[] = [
    {
      id: `${base.id}-task-1`,
      title: task.title,
      assignee: staff.name,
      due: base.deadline ? isoAfter(base.deadline, -3) : undefined,
      status: task.status,
    },
  ];

  const day = format(parseISO(base.submitted), "dd MMM");
  const minutes = () => String(int(rng, 0, 59)).padStart(2, "0");
  const history: HistoryEvent[] = [
    {
      id: `${base.id}-evt-2`,
      actor: "System",
      text: `moved the application to ${statusMeta[base.status].label}`,
      at: `${day} 11:${minutes()}`,
      tone: "slate",
    },
    {
      id: `${base.id}-evt-1`,
      actor: staff.name,
      text: `created application ${base.id}`,
      at: `${day} 09:${minutes()}`,
      tone: "success",
    },
  ];

  return { checklist, tasks, history, notes: pick(rng, notePool) };
}

function withCase(base: BaseApplication, seed: number): Application {
  return { ...base, ...makeCase(base, createRng(seed)) };
}

/** The applications shown in Figma (plus the older ones referenced by the client profiles). */
const fixedApplications: Application[] = [
  {
    id: "APP-2026-0842",
    clientId: "CL-1049",
    clientName: "Tariq Al-Mansoor",
    country: "United Kingdom",
    visaCategory: "Skilled Worker (Tier 2)",
    sponsor: "GulfMed UK Ltd",
    staffId: "sarah",
    officerId: "alistair",
    submitted: "2026-12-02",
    deadline: "2026-12-09",
    status: "officer_review",
    priority: "urgent",
    notes:
      "Priority corporate relocation for GulfMed UK Ltd. Biometric appointment booked in Dubai VFS for 11 Dec 2026 at 10:30 GST.",
    checklist: [
      {
        id: "APP-2026-0842-doc-1",
        name: "Passport Bio-Page",
        ref: "P-88492014",
        version: 2,
        status: "verified",
        detail: "v2 · Verified by Sarah Jenkins",
      },
      {
        id: "APP-2026-0842-doc-2",
        name: "Certificate of Sponsorship",
        ref: "CoS-UK-9914",
        version: 1,
        status: "verified",
        detail: "v1 · Verified by Alistair Sterling",
      },
      {
        id: "APP-2026-0842-doc-3",
        name: "Bank Statement (Last 90 Days)",
        version: 2,
        status: "correction_needed",
        detail: "v2 · Missing official bank stamp on page 4",
      },
      {
        id: "APP-2026-0842-doc-4",
        name: "Employment Contract & Salary Letter",
        version: 1,
        status: "verified",
        detail: "v1 · Verified by Sarah Jenkins",
      },
      {
        id: "APP-2026-0842-doc-5",
        name: "Police Clearance Certificate",
        version: 1,
        status: "verified",
        detail: "v1 · Verified by Sarah Jenkins",
      },
    ],
    tasks: [
      {
        id: "APP-2026-0842-task-1",
        title: "Obtain stamped bank statement page 4 from client",
        assignee: "Sarah Jenkins",
        due: "2026-12-08",
        status: "in_progress",
      },
      {
        id: "APP-2026-0842-task-2",
        title: "Final UK Officer sign-off & UKVI portal submission",
        assignee: "Alistair Sterling",
        status: "blocked",
        blockedBy: "Bank Statement",
      },
    ],
    history: [
      {
        id: "APP-2026-0842-evt-3",
        actor: "Alistair Sterling",
        text: "flagged Bank_Stmt_v2.pdf",
        at: "07 Dec 08:15",
        tone: "danger",
      },
      {
        id: "APP-2026-0842-evt-2",
        actor: "Elena Vance",
        text: "granted case access to UK Officer",
        at: "05 Dec 14:20",
        tone: "brand",
      },
      {
        id: "APP-2026-0842-evt-1",
        actor: "Sarah Jenkins",
        text: "created application APP-2026-0842",
        at: "02 Dec 09:40",
        tone: "success",
      },
    ],
  },
  withCase(
    {
      id: "APP-2026-0839",
      clientId: "CL-1048",
      clientName: "Elena Rostova",
      country: "Germany",
      visaCategory: "EU Blue Card",
      staffId: "marcus",
      officerId: "lukas",
      submitted: "2026-12-01",
      deadline: "2026-12-10",
      status: "document_verification",
      priority: "high",
    },
    839,
  ),
  withCase(
    {
      id: "APP-2026-0831",
      clientId: "CL-1045",
      clientName: "Kenji Takahashi",
      country: "Canada",
      visaCategory: "Express Entry PR",
      staffId: "priya",
      officerId: "claire",
      submitted: "2026-11-28",
      deadline: "2026-12-12",
      status: "documents_pending",
      priority: "normal",
    },
    831,
  ),
  withCase(
    {
      id: "APP-2026-0827",
      clientId: "CL-1041",
      clientName: "Amara Okafor",
      country: "Australia",
      visaCategory: "Subclass 482 TSS",
      staffId: "david",
      officerId: "liam",
      submitted: "2026-11-25",
      deadline: "2026-12-14",
      status: "approved",
      priority: "normal",
    },
    827,
  ),
  withCase(
    {
      id: "APP-2025-0411",
      clientId: "CL-1049",
      clientName: "Tariq Al-Mansoor",
      country: "France",
      visaCategory: "Schengen Business",
      staffId: "sarah",
      officerId: "camille",
      submitted: "2025-03-10",
      deadline: null,
      status: "approved",
      priority: "normal",
    },
    411,
  ),
  withCase(
    {
      id: "APP-2026-0790",
      clientId: "CL-1041",
      clientName: "Amara Okafor",
      country: "Australia",
      visaCategory: "Student Visa (Subclass 500)",
      staffId: "david",
      officerId: "liam",
      submitted: "2026-10-12",
      deadline: "2026-12-30",
      status: "processing",
      priority: "normal",
    },
    790,
  ),
  withCase(
    {
      id: "APP-2025-0366",
      clientId: "CL-1041",
      clientName: "Amara Okafor",
      country: "Australia",
      visaCategory: "Skilled Independent (189)",
      staffId: "david",
      officerId: "liam",
      submitted: "2025-06-02",
      deadline: null,
      status: "approved",
      priority: "normal",
    },
    366,
  ),
];

const FIXED_CLIENT_NUMBERS = new Set([1049, 1048, 1045, 1041, 1037]);
const FIXED_APP_NUMBERS = new Set([842, 839, 831, 827, 790]);

function pickCountry(roll: number): Jurisdiction {
  // Mirrors the dashboard split: UK 33%, Canada 24%, Germany 18%, France 14%, Australia 11%.
  if (roll < 0.33) return "United Kingdom";
  if (roll < 0.57) return "Canada";
  if (roll < 0.75) return "Germany";
  if (roll < 0.89) return "France";
  return "Australia";
}

function buildGenerated(): Application[] {
  const fixedCounts = new Map<ApplicationStatus, number>();
  for (const app of fixedApplications) {
    fixedCounts.set(app.status, (fixedCounts.get(app.status) ?? 0) + 1);
  }

  const queue: ApplicationStatus[] = [];
  for (const status of applicationStatuses) {
    const needed = TARGET_COUNTS[status] - (fixedCounts.get(status) ?? 0);
    for (let i = 0; i < needed; i += 1) queue.push(status);
  }

  const rng = createRng(20261207);
  for (let i = queue.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }

  let nextNumber = 826;
  return queue.map((status, index) => {
    while (FIXED_APP_NUMBERS.has(nextNumber)) nextNumber -= 1;
    const number = nextNumber;
    nextNumber -= 1;

    let clientNumber = int(rng, 1, initialClients.length);
    while (FIXED_CLIENT_NUMBERS.has(clientNumber))
      clientNumber = int(rng, 1, initialClients.length);
    const client = initialClients[clientNumber - 1];

    const country = pickCountry(rng());
    const closed =
      status === "approved" || status === "rejected" || status === "cancelled";
    const priorityRoll = rng();
    const priority: Priority = closed
      ? "normal"
      : priorityRoll < 0.08
        ? "urgent"
        : priorityRoll < 0.28
          ? "high"
          : "normal";

    const base: BaseApplication = {
      id: `APP-2026-${pad4(number)}`,
      clientId: client.id,
      clientName: client.name,
      country,
      visaCategory: pick(rng, visaCategories[country]),
      staffId: staffMembers[int(rng, 0, staffMembers.length - 1)].id,
      officerId: officerForCountry(country).id,
      submitted: closed
        ? isoAfter("2026-08-01", int(rng, 0, 100))
        : isoAfter("2026-10-01", int(rng, 0, 66)),
      // Open cases all fall after 14 Dec 2026, so the Figma rows stay on top when sorted by deadline.
      deadline: closed ? null : isoAfter("2026-12-15", int(rng, 0, 70)),
      status,
      priority,
    };
    return { ...base, ...makeCase(base, createRng(number * 31 + index)) };
  });
}

export const initialApplications: Application[] = [
  ...fixedApplications,
  ...buildGenerated(),
];
