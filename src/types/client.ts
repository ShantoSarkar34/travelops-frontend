export type ClientStatus = "active" | "onboarding" | "inactive";
export type PaymentState = "paid" | "partial" | "due";
export type TimelineTone = "brand" | "slate" | "success" | "warning" | "danger";

export type TimelineEvent = {
  id: string;
  actor: string;
  text: string;
  when: string;
  tone: TimelineTone;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  passportNo: string;
  /** ISO date */
  passportExpiry: string;
  staffId: string;
  status: ClientStatus;
  /** ISO date */
  lastActivity: string;
  documents: { verified: number; total: number; pendingReview: number };
  payment: { total: number; state: PaymentState };
  note?: string;
  timeline: TimelineEvent[];
};
