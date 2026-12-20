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
];

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen">
      <header className="bg-shell-900 text-white">
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="grid size-8 place-items-center rounded-lg bg-brand-600">
            <LayoutDashboard className="size-4" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold">TravelOps</span>
          <span className="rounded bg-shell-700 px-1.5 py-0.5 font-mono text-[10px] text-ink-400">
            ENT
          </span>
        </div>
        <nav
          aria-label="Temporary navigation"
          className="flex gap-1 overflow-x-auto px-3 pb-3"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-ink-400 hover:bg-shell-800 hover:text-white"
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