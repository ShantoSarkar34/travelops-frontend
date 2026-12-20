"use client";

import {
    Bell,
    FilePlus2,
    FileText,
    HelpCircle,
    Info,
    KeyRound,
    ListChecks,
    ListPlus,
    Clock,
    Plus,
    Upload,
    UserPlus,
    Workflow,
    type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { Button, IconButton } from "@/components/ui/button";
import {
    DropdownItem,
    DropdownLabel,
    DropdownMenu,
} from "@/components/ui/dropdown-menu";
import { Modal } from "@/components/ui/modal";
import { getAgency } from "@/data/agencies";
import { useDismiss } from "@/hooks/use-dismiss";
import { cn } from "@/lib/utils";
import { useNotificationStore } from "@/stores/notification-store";
import { useUiStore } from "@/stores/ui-store";
import type { NotificationType } from "@/types/notification";

/* ---------- Quick Create ---------- */

const quickCreateItems: { label: string; href: string; icon: LucideIcon }[] = [
    { label: "Add Client", href: "/clients?create=1", icon: UserPlus },
    { label: "New Visa Application", href: "/applications?create=1", icon: FilePlus2 },
    { label: "Upload Document", href: "/documents?create=1", icon: Upload },
    { label: "New Task", href: "/tasks?create=1", icon: ListPlus },
    { label: "Add Team Member", href: "/team?create=1", icon: UserPlus },
    { label: "New Workflow Rule", href: "/workflows?create=1", icon: Workflow },
];

export function QuickCreateMenu() {
    const router = useRouter();
    return (
        <DropdownMenu
            align="start"
            panelClassName="w-60"
            triggerClassName="inline-flex h-7 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-medium tracking-[0.1px] text-white hover:bg-brand-strong"
            trigger={
                <>
                    <Plus className="size-4" aria-hidden="true" />
                    Quick Create
                </>
            }
        >
            <DropdownLabel>Create new</DropdownLabel>
            {quickCreateItems.map(({ label, href, icon: Icon }) => (
                <DropdownItem
                    key={label}
                    icon={<Icon className="size-4" aria-hidden="true" />}
                    onSelect={() => router.push(href)}
                >
                    {label}
                </DropdownItem>
            ))}
        </DropdownMenu>
    );
}

/* ---------- Notifications ---------- */

const typeIcons: Record<NotificationType, LucideIcon> = {
    document: FileText,
    deadline: Clock,
    access: KeyRound,
    task: ListChecks,
    system: Info,
};

export function NotificationsMenu() {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const items = useNotificationStore((state) => state.items);
    const markRead = useNotificationStore((state) => state.markRead);
    const markAllRead = useNotificationStore((state) => state.markAllRead);
    const unread = items.filter((item) => !item.read).length;

    const close = useCallback(() => setOpen(false), []);
    useDismiss(rootRef, open, close);

    return (
        <div ref={rootRef} className="relative">
            <IconButton
                label={`Notifications (${unread} unread)`}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
            >
                <Bell className="size-4.5 text-slate-700" aria-hidden="true" />
                {unread > 0 && (
                    <span
                        aria-hidden="true"
                        className="absolute right-1.5 top-1.5 size-2 rounded-full bg-danger"
                    />
                )}
            </IconButton>
            {open && (
                <div
                    role="dialog"
                    aria-label="Notifications"
                    className="fixed inset-x-4 top-30 z-40 animate-pop rounded-xl border border-slate-200 bg-white shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
                >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
                        <h2 className="text-sm font-semibold text-slate-900">
                            Notifications
                            {unread > 0 && (
                                <span className="ml-2 rounded bg-danger-tint px-1.5 py-0.5 text-[11px] font-semibold text-danger">
                                    {unread} new
                                </span>
                            )}
                        </h2>
                        <button
                            type="button"
                            onClick={markAllRead}
                            disabled={unread === 0}
                            className="text-xs font-semibold text-brand-soft hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
                        >
                            Mark all as read
                        </button>
                    </div>
                    <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                        {items.slice(0, 6).map((item) => {
                            const Icon = typeIcons[item.type];
                            return (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        onClick={() => markRead(item.id)}
                                        className={cn(
                                            "flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50",
                                            !item.read && "bg-brand-tint/50",
                                        )}
                                    >
                                        <Icon className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden="true" />
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-semibold text-slate-900">
                                                    {item.title}
                                                    {!item.read && <span className="sr-only"> (unread)</span>}
                                                </span>
                                                <span className="shrink-0 font-mono text-[11px] text-slate-400">
                                                    {item.time}
                                                </span>
                                            </span>
                                            <span className="mt-0.5 block text-[13px] text-slate-600">
                                                {item.message}
                                            </span>
                                        </span>
                                        {!item.read && (
                                            <span
                                                aria-hidden="true"
                                                className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-soft"
                                            />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    <div className="border-t border-slate-200 px-4 py-2.5">
                        <Link
                            href="/audit-logs"
                            onClick={close}
                            className="text-xs font-semibold text-brand-soft hover:underline"
                        >
                            View all activity
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ---------- Help ---------- */

export function HelpButton() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <IconButton label="Help documentation" onClick={() => setOpen(true)}>
                <HelpCircle className="size-4.5 text-slate-700" aria-hidden="true" />
            </IconButton>
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title="Help & shortcuts"
                description="TravelOps assessment build"
                footer={<Button onClick={() => setOpen(false)}>Got it</Button>}
            >
                <div className="space-y-4 text-[13px] text-slate-600">
                    <div>
                        <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-[0.4px] text-slate-500">
                            Shortcuts
                        </h3>
                        <ul className="space-y-1.5">
                            <li className="flex items-center justify-between">
                                Focus global search
                                <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-xs">
                                    Ctrl / ⌘ + K
                                </kbd>
                            </li>
                            <li className="flex items-center justify-between">
                                Close dialogs, menus and panels
                                <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-xs">
                                    Esc
                                </kbd>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-[0.4px] text-slate-500">
                            About this build
                        </h3>
                        <p>
                            This is a frontend-only build. All data is mock data held in browser
                            memory, and role-based views are simulated. There is no backend,
                            authentication or real file storage.
                        </p>
                    </div>
                </div>
            </Modal>
        </>
    );
}

/* ---------- Agency pill ---------- */

export function AgencyPill() {
    const agencyId = useUiStore((state) => state.agencyId);
    const agency = getAgency(agencyId);
    return (
        <span
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.75 py-1.25 text-xs font-medium tracking-[0.1px] text-slate-900 md:hidden xl:inline-flex"
            title="Current agency"
        >
            <span className="size-2 rounded-full bg-success" aria-hidden="true" />
            {agency.shortName}
        </span>
    );
}