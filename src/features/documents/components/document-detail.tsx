"use client";

import { format, parseISO } from "date-fns";
import { Check, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { getPrincipal, type Principal } from "@/data/principals";
import { documentStatusMeta, permissionSummary } from "@/lib/document-meta";
import { useUiStore } from "@/stores/ui-store";
import type { PermissionKey, VaultDocument } from "@/types/document";

const kindRank: Record<Principal["kind"], number> = { officer: 0, staff: 1, owner: 2 };

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <h3 className="text-xs font-semibold uppercase leading-3.5 tracking-[0.4px] text-slate-600">
            {children}
        </h3>
    );
}

type DocumentDetailProps = {
    doc: VaultDocument;
    viewerName: string;
    userPermissions: PermissionKey[];
    onApprove: () => void;
    onReject: () => void;
    onOpenViewer: () => void;
    onDownload: () => void;
    onEditPermissions: () => void;
    onNewVersion: () => void;
};

export function DocumentDetail({
    doc,
    viewerName,
    userPermissions,
    onApprove,
    onReject,
    onOpenViewer,
    onDownload,
    onEditPermissions,
    onNewVersion,
}: DocumentDetailProps) {
    const can = (key: PermissionKey) => userPermissions.includes(key);
    const status = documentStatusMeta[doc.status];
    void useUiStore;

    const authorized: { principal: Principal; keys: PermissionKey[] }[] = [];
    for (const [id, keys] of Object.entries(doc.permissions)) {
        const principal = getPrincipal(id);
        if (principal && keys.length > 0) authorized.push({ principal, keys });
    }
    authorized.sort((a, b) => kindRank[a.principal.kind] - kindRank[b.principal.kind]);

    const reviewTitle = doc.review
        ? doc.review.officer
            ? `Officer ${doc.review.author} (${doc.review.role})`
            : `${doc.review.author} (${doc.review.role})`
        : "";

    return (
        <Card role="region" aria-labelledby="document-title" className="p-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="min-w-0">
                    <h2 id="document-title" className="break-all text-[15px] font-semibold leading-5.5 text-slate-900">
                        {doc.fileName}
                    </h2>
                    <p className="font-mono text-xs leading-4 text-slate-600">
                        {doc.id} · {doc.sizeLabel} · {doc.format}
                    </p>
                </div>
                <Pill tone={status.tone}>{status.shortLabel}</Pill>
            </div>

            <div className="mt-5 grid gap-x-6 gap-y-5 md:grid-cols-2">
                <div className="space-y-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center">
                        <ShieldCheck className="mx-auto size-7 text-brand-soft" aria-hidden="true" />
                        <p className="mt-2 text-[13px] font-semibold leading-4.5 text-slate-900">
                            Encrypted Document Preview
                        </p>
                        <p className="mt-1 text-[13px] leading-4.5 text-slate-600">
                            Watermarked for {viewerName}
                            {doc.previewNote ? ` · ${doc.previewNote}` : ""}
                        </p>
                        <div className="mt-3 flex flex-wrap justify-center gap-2">
                            <Button variant="secondary" size="sm" onClick={onOpenViewer} disabled={!can("view")}>
                                Open Viewer
                            </Button>
                            <Button variant="secondary" size="sm" onClick={onDownload} disabled={!can("download")}>
                                Download
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <Button
                            variant="success"
                            onClick={onApprove}
                            disabled={!can("approve") || doc.status === "approved"}
                            leftIcon={<Check className="size-4" aria-hidden="true" />}
                        >
                            Approve Doc
                        </Button>
                        <Button
                            variant="danger"
                            onClick={onReject}
                            disabled={!can("reject")}
                            leftIcon={<X className="size-4" aria-hidden="true" />}
                        >
                            Reject / Flag
                        </Button>
                    </div>

                    {doc.review && (
                        <div className="rounded-lg bg-chip-amber p-3 text-chip-amber-ink">
                            <p className="text-xs font-semibold leading-4">{reviewTitle}</p>
                            <p className="mt-0.5 text-[13px] leading-5">{doc.review.text}</p>
                        </div>
                    )}
                </div>

                <div className="space-y-5">
                    <section className="space-y-2.5">
                        <div className="flex items-center justify-between">
                            <SectionLabel>Version History</SectionLabel>
                            {can("replace") && (
                                <button
                                    type="button"
                                    onClick={onNewVersion}
                                    className="text-xs font-medium tracking-[0.1px] text-brand hover:underline"
                                >
                                    Upload new version
                                </button>
                            )}
                        </div>
                        <ul className="space-y-2">
                            {doc.versions.map((item, index) => (
                                <li
                                    key={item.version}
                                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs leading-4 text-slate-900"
                                >
                                    <span>
                                        {item.version}
                                        {index === 0 ? " (Current)" : ""}
                                    </span>
                                    <span className="text-slate-600">
                                        {format(parseISO(item.date), "dd MMM")} · {item.by}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="space-y-2.5">
                        <div className="flex items-center justify-between">
                            <SectionLabel>Authorized Users ({authorized.length})</SectionLabel>
                            <button
                                type="button"
                                onClick={onEditPermissions}
                                className="text-xs font-medium tracking-[0.1px] text-brand hover:underline"
                            >
                                Edit
                            </button>
                        </div>
                        <ul className="space-y-2">
                            {authorized.map(({ principal, keys }) => {
                                const summary = permissionSummary(keys);
                                return (
                                    <li key={principal.id} className="flex items-center justify-between gap-3">
                                        <span className="text-[13px] leading-4.5 text-slate-900">
                                            {principal.name} ({principal.roleLabel})
                                        </span>
                                        <Pill tone={summary.tone}>{summary.label}</Pill>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                </div>
            </div>
        </Card>
    );
}