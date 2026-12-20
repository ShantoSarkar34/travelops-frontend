"use client";

import {
    PanelLeftClose,
    PanelLeftOpen,
    type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef } from "react";
import { useDismiss } from "@/hooks/use-dismiss";
import { findActiveItem, navGroups, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { Brand } from "./brand";
import { UserCard } from "./user-card";
import { WorkspaceSwitcher } from "./workspace-switcher";

type Variant = "full" | "rail";

type SidebarLinkProps = {
    item: NavItem;
    active: boolean;
    rail: boolean;
    onNavigate?: () => void;
};

function SidebarLink({ item, active, rail, onNavigate }: SidebarLinkProps) {
    const Icon = item.icon;
    const BadgeIcon = item.badgeIcon;
    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            aria-label={rail ? item.label : undefined}
            title={rail ? item.label : undefined}
            className={cn(
                "flex items-center rounded-lg text-[13px] font-medium tracking-[0.1px] transition-colors",
                rail ? "mx-auto size-10 justify-center" : "gap-2.5 px-2.5 py-2",
                active
                    ? "bg-shell-line text-slate-50"
                    : "text-slate-400 hover:bg-shell-line/60 hover:text-slate-50",
            )}
        >
            <Icon className="size-4.5 shrink-0" aria-hidden="true" />
            {!rail && <span className="min-w-0 truncate">{item.label}</span>}
            {!rail && item.count && (
                <span className="ml-auto font-mono text-xs font-normal">{item.count}</span>
            )}
            {!rail && BadgeIcon && (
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
    );
}

type Toggle = { label: string; icon: LucideIcon; run: () => void };

type SidebarBodyProps = {
    variant: Variant;
    onNavigate?: () => void;
    toggle?: Toggle;
};

function SidebarBody({ variant, onNavigate, toggle }: SidebarBodyProps) {
    const pathname = usePathname();
    const activeId = findActiveItem(pathname)?.item.id;
    const rail = variant === "rail";
    const ToggleIcon = toggle?.icon;

    return (
        <div className="flex h-full flex-col">
            <div
                className={cn(
                    "flex border-b border-shell-line",
                    rail ? "flex-col items-center gap-2 px-2 py-3" : "items-center justify-between px-3.5 py-3",
                )}
            >
                <Link href="/dashboard" onClick={onNavigate} aria-label="TravelOps home">
                    <Brand compact={rail} />
                </Link>
                {toggle && ToggleIcon && (
                    <button
                        type="button"
                        onClick={toggle.run}
                        aria-label={toggle.label}
                        title={toggle.label}
                        className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-shell-line hover:text-slate-50"
                    >
                        <ToggleIcon className="size-4.5" aria-hidden="true" />
                    </button>
                )}
            </div>

            {!rail && (
                <div className="border-b border-shell-line px-3.5 py-3">
                    <WorkspaceSwitcher />
                </div>
            )}

            <nav aria-label="Primary" className="scrollbar-none flex-1 overflow-y-auto px-3 py-3">
                {navGroups.map((group, groupIndex) => (
                    <div
                        key={group.id}
                        className={cn(
                            rail
                                ? groupIndex > 0 && "mt-3 border-t border-shell-line pt-3"
                                : "mb-4",
                        )}
                    >
                        {!rail && (
                            <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase leading-3.5 tracking-[0.4px] text-slate-400">
                                {group.label}
                            </p>
                        )}
                        <ul className="space-y-0.5">
                            {group.items.map((item) => (
                                <li key={item.id}>
                                    <SidebarLink
                                        item={item}
                                        active={activeId === item.id}
                                        rail={rail}
                                        onNavigate={onNavigate}
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="border-t border-shell-line">
                <UserCard variant={variant} />
            </div>
        </div>
    );
}

export function Sidebar() {
    const navExpanded = useUiStore((state) => state.navExpanded);
    const setNavExpanded = useUiStore((state) => state.setNavExpanded);
    const overlayRef = useRef<HTMLElement>(null);
    const closeOverlay = useCallback(() => setNavExpanded(false), [setNavExpanded]);

    useDismiss(overlayRef, navExpanded, closeOverlay);

    return (
        <>
            <aside className="hidden shrink-0 border-r border-shell-line bg-shell md:sticky md:top-0 md:block md:h-screen md:w-18 lg:w-64">
                <div className="h-full lg:hidden">
                    <SidebarBody
                        variant="rail"
                        toggle={{
                            label: "Expand navigation",
                            icon: PanelLeftOpen,
                            run: () => setNavExpanded(true),
                        }}
                    />
                </div>
                <div className="hidden h-full lg:block">
                    <SidebarBody variant="full" />
                </div>
            </aside>

            {navExpanded && (
                <div className="fixed inset-0 z-50 hidden md:block lg:hidden">
                    <div aria-hidden="true" className="absolute inset-0 animate-fade bg-slate-900/50" />
                    <aside
                        ref={overlayRef}
                        aria-label="Expanded navigation"
                        className="absolute inset-y-0 left-0 w-64 border-r border-shell-line bg-shell shadow-xl"
                    >
                        <SidebarBody
                            variant="full"
                            onNavigate={closeOverlay}
                            toggle={{
                                label: "Collapse navigation",
                                icon: PanelLeftClose,
                                run: closeOverlay,
                            }}
                        />
                    </aside>
                </div>
            )}
        </>
    );
}