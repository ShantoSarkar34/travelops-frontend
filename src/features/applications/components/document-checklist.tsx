"use client";

import { AlertCircle, CheckCircle2, Clock, MoreHorizontal, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { DropdownItem, DropdownMenu } from "@/components/ui/dropdown-menu";
import { Pill, type PillTone } from "@/components/ui/pill";
import { cn } from "@/lib/utils";
import type { Application, ChecklistStatus } from "@/types/application";

const itemMeta: Record<
    ChecklistStatus,
    { label: string; tone: PillTone; icon: LucideIcon; iconClass: string; detailClass: string }
> = {
    verified: { label: "Verified", tone: "green", icon: CheckCircle2, iconClass: "text-success", detailClass: "text-slate-500" },
    pending: { label: "Pending", tone: "neutral", icon: Clock, iconClass: "text-slate-500", detailClass: "text-slate-500" },
    correction_needed: { label: "Correction Needed", tone: "amber", icon: AlertCircle, iconClass: "text-warning", detailClass: "text-warning" },
};

type DocumentChecklistProps = {
    app: Application;
    readOnly: boolean;
    onVerify: (itemId: string) => void;
    onRequestCorrection: (itemId: string) => void;
};

export function DocumentChecklist({ app, readOnly, onVerify, onRequestCorrection }: DocumentChecklistProps) {
    const verified = app.checklist.filter((item) => item.status === "verified").length;

    return (
        <Card role="region" aria-label="Document checklist" className="overflow-hidden">
            <div className="flex flex-col gap-1.5 border-b border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-[15px] font-semibold leading-5.5 text-slate-900">
                    Document Checklist ({verified} / {app.checklist.length} Verified)
                </h3>
                <Link
                    href={`/documents?application=${app.id}`}
                    className="text-xs font-medium tracking-[0.1px] text-brand hover:underline"
                >
                    Open in Document Center
                </Link>
            </div>
            <ul className="divide-y divide-slate-200">
                {app.checklist.map((item) => {
                    const meta = itemMeta[item.status];
                    const Icon = meta.icon;
                    return (
                        <li key={item.id} className="flex items-start gap-3 p-4">
                            <Icon className={cn("mt-0.5 size-4 shrink-0", meta.iconClass)} aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-medium leading-4.5 text-slate-900">
                                    {item.name}
                                    {item.ref ? ` (${item.ref})` : ""}
                                </p>
                                <p className={cn("mt-0.5 font-mono text-xs leading-4", meta.detailClass)}>{item.detail}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                                <Pill tone={meta.tone}>{meta.label}</Pill>
                                {!readOnly && (
                                    <DropdownMenu
                                        portal
                                        align="end"
                                        panelClassName="w-52"
                                        triggerLabel={`Actions for ${item.name}`}
                                        triggerClassName="grid size-7 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                                        trigger={<MoreHorizontal className="size-4" aria-hidden="true" />}
                                    >
                                        <DropdownItem
                                            disabled={item.status === "verified"}
                                            onSelect={() => onVerify(item.id)}
                                        >
                                            Mark as verified
                                        </DropdownItem>
                                        <DropdownItem
                                            disabled={item.status === "correction_needed"}
                                            onSelect={() => onRequestCorrection(item.id)}
                                        >
                                            Request correction
                                        </DropdownItem>
                                    </DropdownMenu>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </Card>
    );
}