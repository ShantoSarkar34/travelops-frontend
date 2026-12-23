"use client";

import { FileText } from "lucide-react";
import { TableScroll, Td, Th } from "@/components/ui/data-table";
import { Pill } from "@/components/ui/pill";
import { accessLevelMeta, documentStatusMeta } from "@/lib/document-meta";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { VaultDocument } from "@/types/document";

function FileBadge({ doc }: { doc: VaultDocument }) {
    if (doc.accessLevel === "restricted" || doc.fileType !== "pdf") {
        return <FileText className="size-6 shrink-0 text-slate-500" aria-hidden="true" />;
    }
    const flagged = doc.status === "correction_needed" || doc.status === "rejected";
    return (
        <span
            aria-hidden="true"
            className={cn(
                "grid size-6 shrink-0 place-items-center rounded-[5px] border-2 text-[7px] font-bold leading-none",
                flagged ? "border-danger text-danger" : "border-brand text-brand",
            )}
        >
            PDF
        </span>
    );
}

type DocumentsTableProps = {
    rows: VaultDocument[];
    selectedId: string | null;
    onSelect: (id: string) => void;
};

export function DocumentsTable({ rows, selectedId, onSelect }: DocumentsTableProps) {
    return (
        <TableScroll tableClassName="min-w-[700px]">
            <caption className="sr-only">Documents in the selected case folder</caption>
            <thead className="bg-slate-100">
                <tr className="border-b border-slate-200">
                    <Th>Document Name</Th>
                    <Th>Version</Th>
                    <Th>Status</Th>
                    <Th>Access Level</Th>
                    <Th>Expiry</Th>
                    <Th>Updated</Th>
                </tr>
            </thead>
            <tbody>
                {rows.map((doc) => {
                    const selected = doc.id === selectedId;
                    const status = documentStatusMeta[doc.status];
                    const access = accessLevelMeta[doc.accessLevel];
                    return (
                        <tr
                            key={doc.id}
                            onClick={() => onSelect(doc.id)}
                            className={cn(
                                "cursor-pointer border-t border-slate-200",
                                selected ? "bg-hint" : "hover:bg-slate-50",
                            )}
                        >
                            <Td>
                                <div className="flex items-center gap-3">
                                    <FileBadge doc={doc} />
                                    <div className="min-w-0">
                                        <button
                                            type="button"
                                            aria-current={selected ? "true" : undefined}
                                            className="block whitespace-nowrap text-left text-[13px] font-medium leading-4.5 hover:underline"
                                        >
                                            {doc.fileName}
                                        </button>
                                        <span className="block whitespace-nowrap font-mono text-xs leading-4 text-slate-600">
                                            Uploaded by {doc.uploadedBy}
                                        </span>
                                    </div>
                                </div>
                            </Td>
                            <Td className="font-mono text-xs text-slate-900">{doc.version}</Td>
                            <Td>
                                <Pill tone={status.tone}>{status.label}</Pill>
                            </Td>
                            <Td>
                                <Pill tone={access.tone}>{access.label}</Pill>
                            </Td>
                            <Td className="whitespace-nowrap font-mono text-xs leading-4 text-slate-600">
                                {doc.expiry ? formatDate(doc.expiry) : "—"}
                            </Td>
                            <Td className="whitespace-nowrap font-mono text-xs leading-4 text-slate-600">
                                {formatDate(doc.updated)}
                            </Td>
                        </tr>
                    );
                })}
            </tbody>
        </TableScroll>
    );
}