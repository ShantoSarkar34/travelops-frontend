import {
  Activity,
  AlertTriangle,
  CalendarDays,
  Clock,
  Contact,
  FileCheck2,
  FolderKanban,
  FolderOpen,
  Globe,
  KeyRound,
  Landmark,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  Lock,
  Plane,
  ScrollText,
  Settings,
  ShieldCheck,
  UserCog,
  UserPlus,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** Static count shown in the nav (matches the dashboard data). */
  count?: string;
  /** Small trailing icon badge from the Figma design. */
  badgeIcon?: LucideIcon;
  badgeTone?: "warning" | "danger";
  /** A shortcut to a page already owned by another item; never highlighted. */
  alias?: boolean;
};

export type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};

/** Labels and order follow the Figma sidebar. */
export const navGroups: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: "customer",
    label: "Customer Management",
    items: [
      {
        id: "clients",
        label: "Clients",
        href: "/clients",
        icon: Users,
        count: "1,248",
      },
      { id: "leads", label: "Leads", href: "/more/leads", icon: UserPlus },
      {
        id: "contacts",
        label: "Contacts",
        href: "/more/contacts",
        icon: Contact,
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    items: [
      {
        id: "applications",
        label: "Visa Applications",
        href: "/applications",
        icon: FileCheck2,
        count: "386",
      },
      {
        id: "bookings",
        label: "Bookings",
        href: "/more/bookings",
        icon: Plane,
      },
      {
        id: "country-processing",
        label: "Country Processing",
        href: "/officer",
        icon: Globe,
      },
    ],
  },
  {
    id: "documents",
    label: "Document Management",
    items: [
      {
        id: "document-center",
        label: "Document Center",
        href: "/documents",
        icon: FolderOpen,
      },
      {
        id: "document-verification",
        label: "Document Verification",
        href: "/documents?status=pending",
        icon: ShieldCheck,
        badgeIcon: Clock,
        badgeTone: "warning",
        alias: true,
      },
      {
        id: "access-permissions",
        label: "Access Permissions",
        href: "/permissions#case-grants",
        icon: KeyRound,
        alias: true,
      },
    ],
  },
  {
    id: "work",
    label: "Work Management",
    items: [
      {
        id: "workspaces",
        label: "Workspaces",
        href: "/more/workspaces",
        icon: LayoutGrid,
      },
      {
        id: "projects",
        label: "Projects",
        href: "/more/projects",
        icon: FolderKanban,
      },
      {
        id: "my-tasks",
        label: "My Tasks",
        href: "/tasks",
        icon: ListChecks,
        badgeIcon: AlertTriangle,
        badgeTone: "danger",
      },
      {
        id: "calendar",
        label: "Calendar",
        href: "/more/calendar",
        icon: CalendarDays,
      },
    ],
  },
  {
    id: "team",
    label: "Team",
    items: [
      { id: "members", label: "Members", href: "/team", icon: UserCog },
      {
        id: "country-officers",
        label: "Country Officers",
        href: "/team?tab=officers",
        icon: Landmark,
        alias: true,
      },
    ],
  },
  {
    id: "insights",
    label: "Insights & Admin",
    items: [
      {
        id: "reports",
        label: "Reports & Analytics",
        href: "/more/reports",
        icon: Activity,
      },
      {
        id: "activity-logs",
        label: "Activity Logs",
        href: "/audit-logs",
        icon: ScrollText,
      },
      {
        id: "automation",
        label: "Automation Rules",
        href: "/workflows",
        icon: Workflow,
      },
      {
        id: "roles",
        label: "Roles & Permissions",
        href: "/permissions",
        icon: Lock,
      },
      {
        id: "settings",
        label: "Agency Settings",
        href: "/more/settings",
        icon: Settings,
      },
    ],
  },
];

export function flatNavItems(): { group: NavGroup; item: NavItem }[] {
  return navGroups.flatMap((group) =>
    group.items.map((item) => ({ group, item })),
  );
}

export function findActiveItem(
  pathname: string,
): { group: NavGroup; item: NavItem } | null {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (item.alias) continue;
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
        return { group, item };
      }
    }
  }
  return null;
}

/** On mobile, Figma puts the active group first in the horizontal nav. */
export function orderGroupsForMobile(activeGroupId?: string): NavGroup[] {
  const active = navGroups.find((group) => group.id === activeGroupId);
  if (!active) return navGroups;
  return [active, ...navGroups.filter((group) => group.id !== active.id)];
}

export type Crumb = { label: string; href?: string };

function humanize(segment: string): string {
  const value = decodeURIComponent(segment);
  if (/^[A-Za-z]{2,4}-[\w-]*\d[\w-]*$/.test(value)) return value.toUpperCase();
  return value.replace(/[-_]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export function buildBreadcrumbs(pathname: string): Crumb[] {
  const active = findActiveItem(pathname);
  if (!active) {
    const last = pathname.split("/").filter(Boolean).pop() ?? "dashboard";
    return [{ label: "Overview" }, { label: humanize(last) }];
  }
  const crumbs: Crumb[] = [
    { label: active.group.label },
    { label: active.item.label, href: active.item.href },
  ];
  pathname
    .slice(active.item.href.length)
    .split("/")
    .filter(Boolean)
    .forEach((segment) => crumbs.push({ label: humanize(segment) }));
  return crumbs;
}
