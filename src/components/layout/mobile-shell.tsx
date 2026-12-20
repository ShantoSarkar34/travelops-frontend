"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { findActiveItem, orderGroupsForMobile } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { WorkspaceSwitcher } from "./workspace-switcher";

export function MobileShell() {
    const pathname = usePathname();
    const active = findActiveItem(pathname);
    const groups = orderGroupsForMobile(active?.group.id);

    return (
        <div className="border-b border-shell-line bg-shell md:hidden">
            <div className="flex items-center gap-2.5 border-b border-shell-line px-3.5 pb-2.75 pt-2.5">
                <Link href="/dashboard" aria-label="TravelOps home" className="shrink-0">
                    <Brand />
                </Link>
                <WorkspaceSwitcher className="flex-1" />
            </div>
            <nav
                aria-label="Primary"
                className="scrollbar-none flex gap-4 overflow-x-auto px-3.5 pb-2.5 pt-2"
            >
                {groups.map((group) => (
                    <div key={group.id} className="flex shrink-0 flex-col gap-1.25">
                        <p className="px-2.5 text-[11px] font-semibold uppercase leading-3.5 tracking-[0.4px] text-slate-400">
                            {group.label}
                        </p>
                        <ul className="flex gap-1.5">
                            {group.items.map((item) => {
                                const isActive = active?.item.id === item.id;
                                const Icon = item.icon;
                                const BadgeIcon = item.badgeIcon;
                                const hasTrailing = Boolean(item.count || BadgeIcon);
                                return (
                                    <li key={item.id}>
                                        <Link
                                            href={item.href}
                                            aria-current={isActive ? "page" : undefined}
                                            className={cn(
                                                "flex items-center gap-2.5 whitespace-nowrap rounded-lg px-2.5 text-[13px] font-medium tracking-[0.1px]",
                                                isActive
                                                    ? "bg-shell-line py-2 text-slate-50"
                                                    : "py-1.5 text-slate-400 active:bg-shell-line",
                                                hasTrailing && "min-w-57.75",
                                            )}
                                        >
                                            <Icon className="size-4.5 shrink-0" aria-hidden="true" />
                                            <span>{item.label}</span>
                                            {item.count && (
                                                <span className="ml-auto font-mono text-xs font-normal">
                                                    {item.count}
                                                </span>
                                            )}
                                            {BadgeIcon && (
                                                <span
                                                    className={cn(
                                                        "ml-auto grid h-4.5 w-6.5 place-items-center rounded",
                                                        item.badgeTone === "danger"
                                                            ? "bg-danger/20 text-red-300"
                                                            : "bg-warning/20 text-amber-300",
                                                    )}
                                                >
                                                    <BadgeIcon className="size-3.5" aria-hidden="true" />
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>
        </div>
    );
}