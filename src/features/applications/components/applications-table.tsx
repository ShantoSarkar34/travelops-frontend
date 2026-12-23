"use client";

import { TableScroll, Td, Th } from "@/components/ui/data-table";
import { Pill } from "@/components/ui/pill";
import { getOfficer, getStaff } from "@/data/people";
import { priorityMeta, statusMeta } from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Application } from "@/types/application";
import { deadlineTone } from "../lib/queries";

type ApplicationsTableProps = {
    rows: Application[];
    selectedId: string | null;
    onSelect: (id: string) => void;
};

export function ApplicationsTable({ rows, selectedId, onSelect }: ApplicationsTableProps) {
    return (
        <TableScroll tableClassName="min-w-[1120px]">
            <caption className="sr-only">Visa applications</caption>
            <thead className="bg-slate-100">
                <tr className="border-b border-slate-200">
                    <Th>Application ID</Th>
                    <Th>Client</Th>
                    <Th>Country</Th>
                    <Th>Visa Category</Th>
                    <Th>Assigned Staff</Th>
                    <Th>Country Officer</Th>
                    <Th>Submitted</Th>
                    <Th>Deadline</Th>
                    <Th>Status</Th>
                    <Th>Priority</Th>
                </tr>
            </thead>
            <tbody>
                {rows.map((app) => {
                    const selected = app.id === selectedId;
                    const status = statusMeta[app.status];
                    const priority = priorityMeta[app.priority];
                    return (
                        <tr
                            key={app.id}
                            onClick={() => onSelect(app.id)}
                            aria-current={selected ? "true" : undefined}
                            className={cn(
                                "cursor-pointer border-t border-slate-200",
                                selected ? "bg-hint" : "hover:bg-slate-50",
                            )}
                        >
                            <Td className="whitespace-nowrap">
                                <button
                                    type="button"
                                    className={cn(
                                        "font-mono text-xs leading-4 text-brand hover:underline",
                                        selected && "font-semibold",
                                    )}
                                >
                                    {app.id}
                                </button>
                            </Td>
                            <Td className="whitespace-nowrap font-medium">{app.clientName}</Td>
                            <Td className="whitespace-nowrap">{app.country}</Td>
                            <Td className="whitespace-nowrap text-slate-600">{app.visaCategory}</Td>
                            <Td className="whitespace-nowrap">{getStaff(app.staffId).name}</Td>
                            <Td className="whitespace-nowrap">{getOfficer(app.officerId).name}</Td>
                            <Td className="whitespace-nowrap font-mono text-xs leading-4 text-slate-500">
                                {formatDate(app.submitted)}
                            </Td>
                            <Td className={cn("whitespace-nowrap font-mono text-xs leading-4", deadlineTone(app.deadline))}>
                                {app.deadline ? formatDate(app.deadline) : "—"}
                            </Td>
                            <Td>
                                <Pill tone={status.tone}>{status.label}</Pill>
                            </Td>
                            <Td>
                                <Pill tone={priority.tone}>{priority.label}</Pill>
                            </Td>
                        </tr>
                    );
                })}
            </tbody>
        </TableScroll>
    );
}