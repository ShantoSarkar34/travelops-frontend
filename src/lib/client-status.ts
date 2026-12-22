import type { PillTone } from "@/components/ui/pill";
import type { ClientStatus, PaymentState } from "@/types/client";

export const clientStatusMeta: Record<
  ClientStatus,
  { label: string; tone: PillTone }
> = {
  active: { label: "Active", tone: "green" },
  onboarding: { label: "Onboarding", tone: "amber" },
  inactive: { label: "Inactive", tone: "neutral" },
};

export const paymentMeta: Record<
  PaymentState,
  { label: string; textClass: string }
> = {
  paid: { label: "Paid in full", textClass: "text-success" },
  partial: { label: "Partially paid", textClass: "text-warning" },
  due: { label: "Payment due", textClass: "text-danger" },
};
