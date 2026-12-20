import type { AppNotification } from "@/types/notification";

export const initialNotifications: AppNotification[] = [
  {
    id: "n1",
    type: "document",
    title: "Document flagged",
    message:
      "Alistair Sterling flagged Bank_Statement_90d_v2.pdf on APP-2026-0842.",
    time: "12m ago",
    read: false,
  },
  {
    id: "n2",
    type: "deadline",
    title: "Deadline approaching",
    message: "APP-2026-0842 UK Skilled Worker deadline is in 48 hours.",
    time: "1h ago",
    read: false,
  },
  {
    id: "n3",
    type: "access",
    title: "Access granted",
    message: "Case access granted to Dr. Lukas Weber for APP-2026-0839.",
    time: "2h ago",
    read: false,
  },
  {
    id: "n4",
    type: "task",
    title: "Task overdue",
    message: "Book VFS biometrics for APP-2026-0831 is past its due date.",
    time: "3h ago",
    read: false,
  },
  {
    id: "n5",
    type: "document",
    title: "Application approved",
    message: "UK Officer A. Sterling approved APP-2026-0814.",
    time: "4h ago",
    read: false,
  },
  {
    id: "n6",
    type: "system",
    title: "New client onboarded",
    message: "Client CL-1052 was onboarded by Sarah Jenkins.",
    time: "5h ago",
    read: false,
  },
  {
    id: "n7",
    type: "task",
    title: "Task completed",
    message: "Verify Certificate of Sponsorship (CoS) was marked complete.",
    time: "Yesterday",
    read: true,
  },
  {
    id: "n8",
    type: "system",
    title: "Workflow executed",
    message: "Auto-create correction task ran for Bank_Stmt_v2.pdf.",
    time: "Yesterday",
    read: true,
  },
];
