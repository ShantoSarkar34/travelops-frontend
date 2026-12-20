import Link from "next/link";
import { LayoutDashboard } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/clients", label: "Clients" },
  { href: "/applications", label: "Applications" },
  { href: "/documents", label: "Documents" },
  { href: "/tasks", label: "Tasks" },
  { href: "/team", label: "Team" },
  { href: "/workflows", label: "Workflows" },
  { href: "/permissions", label: "Permissions" },
  { href: "/audit-logs", label: "Audit Logs" },
  { href: "/officer", label: "Officer Portal" },
  { href: "/design-system", label: "Design System" },
];

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen">
      <header className="bg-shell text-white">
        <div className="flex items-center gap-2.5 px-3.5 py-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-brand">
            <LayoutDashboard className="size-4.5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg tracking-tight">TravelOps</span>
          <span className="rounded bg-shell-line px-1.5 py-0.5 font-mono text-xs text-slate-400">
            ENT
          </span>
        </div>
        <nav
          aria-label="Temporary navigation"
          className="scrollbar-none flex gap-1 overflow-x-auto px-3 pb-3"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-400 hover:bg-shell-line hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}