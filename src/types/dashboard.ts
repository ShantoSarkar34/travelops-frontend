import type { PillTone } from "@/components/ui/pill";
import type { ProgressTone } from "@/components/ui/progress-bar";

export type KpiIconKey =
  | "clients"
  | "applications"
  | "documents"
  | "approved"
  | "rejected"
  | "overdue";

export type KpiNoteTone =
  | "success"
  | "brand"
  | "warning"
  | "neutral"
  | "danger";

export type Kpi = {
  id: string;
  label: string;
  value: string;
  valueTone?: "default" | "danger";
  note: string;
  noteTone: KpiNoteTone;
  icon: KpiIconKey;
  href: string;
};

export type TrendPoint = { month: string; submitted: number; approved: number };

export type CountryShare = {
  id: string;
  name: string;
  cases: number;
  tone: ProgressTone;
};

export type PipelineStage = {
  id: string;
  label: string;
  count: number;
  tone: PillTone;
};

export type DeadlineRow = {
  id: string;
  client: string;
  country: string;
  /** ISO date, YYYY-MM-DD */
  due: string;
  status: { label: string; tone: PillTone };
};

export type WorkloadMember = {
  id: string;
  name: string;
  active: number;
  capacity: number;
};

export type ActivityPart = { text: string; style?: "medium" | "mono" };
export type ActivityTone = "success" | "warning" | "brand" | "slate";

export type ActivityItem = {
  id: string;
  tone: ActivityTone;
  parts: ActivityPart[];
  time: string;
};

export type DateRangePreset = { id: string; name: string; label: string };
