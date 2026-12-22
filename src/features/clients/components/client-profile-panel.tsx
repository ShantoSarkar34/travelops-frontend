"use client";

import { ExternalLink, FilePlus2, FileUp, X } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { getStaff } from "@/data/people";
import { statusMeta } from "@/lib/application-status";
import { clientStatusMeta, paymentMeta } from "@/lib/client-status";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useApplicationsStore } from "@/stores/applications-store";
import type { TimelineTone } from "@/types/client";
import type { Client } from "@/types/client";

export const dotColors: Record<TimelineTone, string> = {
    brand: "bg-brand",
    slate: "bg-slate-500",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
};

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <h3 className="text-xs font-semibold uppercase leading-3.5 tracking-[0.4px] text-slate-600">
            {children}
        </h3>
    );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
    return (
        <div>
            <dt className="text-[11px] font-medium leading-3.5 text-slate-600">{label}</dt>
            <dd className={cn("text-[13px] leading-4.5 text-slate-900", mono && "font-mono text-xs leading-4")}>
                {value}
            </dd>
        </div>
    );
}

type ClientProfilePanelProps = {
    client: Client;
    onClose: () => void;
    className?: string;
};

export function ClientProfilePanel({ client, onClose, className }: ClientProfilePanelProps) {
    const applications = useApplicationsStore((state) => state.applications);
    const clientApps = useMemo(
        () => applications.filter((app) => app.clientId === client.id),
        [applications, client.id],
    );
    const status = clientStatusMeta[client.status];
    const payment = paymentMeta[client.payment.state];

    return (
        <Card
            role="region"
            aria-label={`${client.name} profile summary`}
            className={cn("flex flex-col gap-5 p-5", className)}
        >
            <div className="flex items-start gap-3 border-b border-slate-200 pb-4">
                <Avatar name={client.name} size="lg" className="bg-brand" />
                <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[15px] font-semibold leading-5.5 text-slate-900">{client.name}</h2>
                        <Pill tone={status.tone}>{status.label}</Pill>
                    </div>
                    <p className="font-mono text-xs leading-4 text-slate-600">
                        {client.id} · {client.phone}
                    </p>
                </div>
                <Link
                    href={`/clients/${client.id}`}
                    aria-label="Open full profile"
                    title="Open full profile"
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                >
                    <ExternalLink className="size-4.5" aria-hidden="true" />
                </Link>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close client panel"
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                >
                    <X className="size-4.5" aria-hidden="true" />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <ButtonLink href={`/applications?create=1&client=${client.id}`}>
                    <FilePlus2 className="mr-1.5 size-4" aria-hidden="true" />
                    New Visa App
                </ButtonLink>
                <ButtonLink href={`/documents?create=1&client=${client.id}`} variant="secondary">
                    <FileUp className="mr-1.5 size-4" aria-hidden="true" />
                    Upload Doc
                </ButtonLink>
            </div>

            <section className="space-y-2.5">
                <SectionLabel>Passport &amp; Identity</SectionLabel>
                <dl className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <Field label="Passport No." value={client.passportNo} mono />
                    <Field label="Expiry Date" value={formatDate(client.passportExpiry)} mono />
                    <Field label="Nationality" value={client.nationality} />
                    <Field label="Assigned Staff" value={getStaff(client.staffId).name} />
                </dl>
            </section>

            <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                    <SectionLabel>Visa Applications ({clientApps.length})</SectionLabel>
                    <Link href="/applications" className="text-xs font-medium tracking-[0.1px] text-brand hover:underline">
                        View all
                    </Link>
                </div>
                {clientApps.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-300 p-3 text-[13px] text-slate-600">
                        No visa applications yet.
                    </p>
                ) : (
                    <ul className="space-y-2">
                        {clientApps.map((app) => (
                            <li
                                key={app.id}
                                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
                            >
                                <div className="min-w-0">
                                    <Link
                                        href={`/applications?id=${app.id}`}
                                        className="font-mono text-xs leading-4 text-brand hover:underline"
                                    >
                                        {app.id}
                                    </Link>
                                    <p className="truncate text-[13px] leading-4.5 text-slate-900">
                                        {app.country === "United Kingdom" ? "UK" : app.country} {app.visaCategory}
                                    </p>
                                </div>
                                <Pill tone={statusMeta[app.status].tone}>{statusMeta[app.status].label}</Pill>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 p-3">
                    <p className="text-xs font-medium text-slate-600">Documents</p>
                    <p className="mt-0.5 text-[15px] font-semibold leading-5.5 text-slate-900">
                        {client.documents.verified} / {client.documents.total} Verified
                    </p>
                    <p
                        className={cn(
                            "text-[13px] leading-4.5",
                            client.documents.pendingReview > 0 ? "text-warning" : "text-success",
                        )}
                    >
                        {client.documents.pendingReview > 0
                            ? `${client.documents.pendingReview} pending review`
                            : "All reviewed"}
                    </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                    <p className="text-xs font-medium text-slate-600">Payments</p>
                    <p className="mt-0.5 text-[15px] font-semibold leading-5.5 text-slate-900">
                        {formatCurrency(client.payment.total)}
                    </p>
                    <p className={cn("text-[13px] leading-4.5", payment.textClass)}>{payment.label}</p>
                </div>
            </section>

            <section className="space-y-2.5">
                <SectionLabel>Internal Notes &amp; Timeline</SectionLabel>
                {client.note && (
                    <p className="rounded-lg bg-chip-amber p-3 text-[13px] leading-4.5 text-chip-amber-ink">
                        {client.note}
                    </p>
                )}
                <ul className="space-y-2">
                    {client.timeline.map((event) => (
                        <li key={event.id} className="flex items-start gap-2 text-[13px] leading-4.5 text-slate-900">
                            <span
                                aria-hidden="true"
                                className={cn("mt-1.75 size-1.5 shrink-0 rounded-full", dotColors[event.tone])}
                            />
                            <p>
                                <span className="font-semibold">{event.actor}</span> {event.text}{" "}
                                <span className="font-mono text-xs text-slate-500">· {event.when}</span>
                            </p>
                        </li>
                    ))}
                </ul>
            </section>
        </Card>
    );
}