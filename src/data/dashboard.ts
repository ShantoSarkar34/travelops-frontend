import type {
  ActivityItem,
  CountryShare,
  DateRangePreset,
  DeadlineRow,
  Kpi,
  PipelineStage,
  TrendPoint,
  WorkloadMember,
} from "@/types/dashboard";

/** "Today" for the mock dashboard. Matches the end of the default date range. */
export const REFERENCE_DATE = "2026-12-07";

export const jurisdictionCount = 5;
export const totalClients = 1248;

export const dateRangePresets: DateRangePreset[] = [
  { id: "30d", name: "Last 30 days", label: "07 Nov – 07 Dec 2026" },
  { id: "7d", name: "Last 7 days", label: "01 Dec – 07 Dec 2026" },
  { id: "quarter", name: "This quarter", label: "01 Oct – 07 Dec 2026" },
];

/** Cases sum to 386, which is the Active Applications KPI. */
export const countryDistribution: CountryShare[] = [
  { id: "uk", name: "United Kingdom", cases: 128, tone: "brand" },
  { id: "ca", name: "Canada", cases: 94, tone: "brandSoft" },
  { id: "de", name: "Germany", cases: 68, tone: "muted" },
  { id: "fr", name: "France (Schengen)", cases: 54, tone: "brandSoft" },
  { id: "au", name: "Australia", cases: 42, tone: "slate" },
];

export const totalActiveApplications = countryDistribution.reduce(
  (sum, country) => sum + country.cases,
  0,
);

/** The first four stages also sum to 386. Approved (30d) is not an active case. */
export const pipelineStages: PipelineStage[] = [
  {
    id: "documents-pending",
    label: "Documents Pending",
    count: 74,
    tone: "amber",
  },
  {
    id: "document-verification",
    label: "Doc Verification",
    count: 58,
    tone: "blue",
  },
  { id: "officer-review", label: "Officer Review", count: 84, tone: "blue" },
  {
    id: "submitted-processing",
    label: "Submitted / Processing",
    count: 170,
    tone: "neutral",
  },
  { id: "approved-30d", label: "Approved (30d)", count: 112, tone: "green" },
];

function stageCount(id: string): number {
  const stage = pipelineStages.find((item) => item.id === id);
  if (!stage) throw new Error(`Unknown pipeline stage: ${id}`);
  return stage.count;
}

/**
 * Values equal the bar heights in Figma. Dec approved (112) equals the
 * "Approved This Month" KPI. Sep approved is missing in Figma; set to 64 here.
 */
export const applicationTrend: TrendPoint[] = [
  { month: "Jul", submitted: 80, approved: 64 },
  { month: "Aug", submitted: 96, approved: 80 },
  { month: "Sep", submitted: 80, approved: 64 },
  { month: "Oct", submitted: 112, approved: 96 },
  { month: "Nov", submitted: 112, approved: 96 },
  { month: "Dec", submitted: 128, approved: 112 },
];

export const currentTrendMonth = "Dec";

export const kpis: Kpi[] = [
  {
    id: "clients",
    label: "Total Clients",
    value: "1,248",
    note: "+4.2% vs last mo",
    noteTone: "success",
    icon: "clients",
    href: "/clients",
  },
  {
    id: "active",
    label: "Active Applications",
    value: String(totalActiveApplications),
    note: `${stageCount("document-verification") + stageCount("officer-review")} in review`,
    noteTone: "brand",
    icon: "applications",
    href: "/applications",
  },
  {
    id: "pending-docs",
    label: "Pending Documents",
    value: String(stageCount("documents-pending")),
    note: "19 urgent",
    noteTone: "warning",
    icon: "documents",
    href: "/documents",
  },
  {
    id: "approved",
    label: "Approved This Month",
    value: String(stageCount("approved-30d")),
    note: "94.1% rate",
    noteTone: "success",
    icon: "approved",
    href: "/applications?status=approved",
  },
  {
    id: "rejected",
    label: "Rejected Applications",
    value: "9",
    note: "2.3% rate",
    noteTone: "neutral",
    icon: "rejected",
    href: "/applications?status=rejected",
  },
  {
    id: "overdue",
    label: "Overdue Tasks",
    value: "18",
    valueTone: "danger",
    note: "6 critical",
    noteTone: "danger",
    icon: "overdue",
    href: "/tasks?filter=overdue",
  },
];

export const upcomingDeadlines: DeadlineRow[] = [
  {
    id: "APP-2026-0842",
    client: "Tariq Al-Mansoor",
    country: "UK Skilled",
    due: "2026-12-09",
    status: { label: "Docs Pending", tone: "amber" },
  },
  {
    id: "APP-2026-0839",
    client: "Elena Rostova",
    country: "Germany EU",
    due: "2026-12-10",
    status: { label: "Officer Review", tone: "blue" },
  },
  {
    id: "APP-2026-0831",
    client: "Kenji Takahashi",
    country: "Canada Express",
    due: "2026-12-12",
    status: { label: "Verification", tone: "blue" },
  },
  {
    id: "APP-2026-0827",
    client: "Amara Okafor",
    country: "Australia 482",
    due: "2026-12-14",
    status: { label: "Ready to Submit", tone: "green" },
  },
];

export const teamWorkload: WorkloadMember[] = [
  { id: "sarah", name: "Sarah Jenkins", active: 28, capacity: 30 },
  { id: "marcus", name: "Marcus Vance", active: 22, capacity: 30 },
  { id: "priya", name: "Priya Patel", active: 19, capacity: 30 },
  { id: "david", name: "David Kim", active: 14, capacity: 30 },
];

export const recentActivities: ActivityItem[] = [
  {
    id: "a1",
    tone: "success",
    parts: [
      { text: "UK Officer " },
      { text: "A. Sterling", style: "medium" },
      { text: " approved" },
      { text: "APP-2026-0814", style: "mono" },
    ],
    time: "12m ago",
  },
  {
    id: "a2",
    tone: "warning",
    parts: [
      { text: "Correction requested on" },
      { text: "Bank_Stmt_v2.pdf", style: "mono" },
    ],
    time: "41m ago",
  },
  {
    id: "a3",
    tone: "brand",
    parts: [
      { text: "Case access granted to " },
      { text: "Dr. H. Weber", style: "medium" },
      { text: " (DE)" },
    ],
    time: "2h ago",
  },
  {
    id: "a4",
    tone: "slate",
    parts: [
      { text: "New client " },
      { text: "CL-1052", style: "medium" },
      { text: " onboarded by Sarah J." },
    ],
    time: "4h ago",
  },
];
