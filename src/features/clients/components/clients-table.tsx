"use client";

import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { TableScroll, Td, Th } from "@/components/ui/data-table";
import {
    DropdownItem,
    DropdownMenu,
    DropdownSeparator,
} from "@/components/ui/dropdown-menu";
import { Pill } from "@/components/ui/pill";
import { shortNationality } from "@/data/clients";
import { getStaff } from "@/data/people";
import { clientStatusMeta } from "@/lib/client-status";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Client } from "@/types/client";

type ClientsTableProps = {
    rows: Client[];
    selectedIds: string[];
    activeId: string | null;
    appCount: (clientId: string) => number;
    onToggleRow: (id: string) => void;
    onTogglePage: (checked: boolean) => void;
    onActivate: (id: string) => void;
    onOpenFull: (id: string) => void;
    onNewApplication: (id: string) => void;
    onToggleStatus: (id: string) => void;
    onReassign: (id: string) => void;
};

export function ClientsTable({
    rows,
    selectedIds,
    activeId,
    appCount,
    onToggleRow,
    onTogglePage,
    onActivate,
    onOpenFull,
    onNewApplication,
    onToggleStatus,
    onReassign,
}: ClientsTableProps) {
    const selectedOnPage = rows.filter((row) => selectedIds.includes(row.id)).length;
    const allSelected = rows.length > 0 && selectedOnPage === rows.length;

    return (
        <TableScroll tableClassName="min-w-[758px]">
            <caption className="sr-only">Client directory</caption>
            <thead className="bg-slate-100">
                <tr className="border-b border-slate-200">
                    <Th className="w-10">
                        <Checkbox
                            aria-label="Select all clients on this page"
                            checked={allSelected}
                            indeterminate={selectedOnPage > 0 && !allSelected}
                            onChange={(event) => onTogglePage(event.target.checked)}
                        />
                    </Th>
                    <Th>Client ID</Th>
                    <Th>Client Name</Th>
                    <Th>Nationality</Th>
                    <Th>Assigned Staff</Th>
                    <Th>Active Apps</Th>
                    <Th>Last Activity</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Actions</Th>
                </tr>
            </thead>
            <tbody>
                {rows.map((client) => {
                    const selected = selectedIds.includes(client.id);
                    const highlighted = selected || activeId === client.id;
                    const status = clientStatusMeta[client.status];
                    return (
                        <tr
                            key={client.id}
                            className={cn(
                                "border-t border-slate-200",
                                highlighted ? "bg-hint" : "hover:bg-slate-50",
                            )}
                        >
                            <Td className="w-10">
                                <Checkbox
                                    aria-label={`Select ${client.name}`}
                                    checked={selected}
                                    onChange={() => onToggleRow(client.id)}
                                />
                            </Td>
                            <Td className="whitespace-nowrap">
                                <Link
                                    href={`/clients/${client.id}`}
                                    className="font-mono text-xs leading-4 text-brand hover:underline"
                                >
                                    {client.id}
                                </Link>
                            </Td>
                            <Td>
                                <button
                                    type="button"
                                    onClick={() => onActivate(client.id)}
                                    className="block whitespace-nowrap text-left font-medium hover:underline"
                                >
                                    {client.name}
                                </button>
                                <span className="block whitespace-nowrap text-slate-600">{client.email}</span>
                            </Td>
                            <Td className="whitespace-nowrap">{shortNationality(client.nationality)}</Td>
                            <Td className="whitespace-nowrap">{getStaff(client.staffId).name}</Td>
                            <Td className="font-mono text-xs text-slate-600">{appCount(client.id)}</Td>
                            <Td className="whitespace-nowrap font-mono text-xs leading-4 text-slate-600">
                                {formatDate(client.lastActivity)}
                            </Td>
                            <Td>
                                <Pill tone={status.tone}>{status.label}</Pill>
                            </Td>
                            <Td className="text-right">
                                <DropdownMenu
                                    portal
                                    align="end"
                                    panelClassName="w-56"
                                    triggerLabel={`Actions for ${client.name}`}
                                    triggerClassName="grid size-8 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                                    trigger={<MoreHorizontal className="size-4.5" aria-hidden="true" />}
                                >
                                    <DropdownItem onSelect={() => onActivate(client.id)}>View profile summary</DropdownItem>
                                    <DropdownItem onSelect={() => onOpenFull(client.id)}>Open full profile</DropdownItem>
                                    <DropdownItem onSelect={() => onNewApplication(client.id)}>
                                        New visa application
                                    </DropdownItem>
                                    <DropdownSeparator />
                                    <DropdownItem onSelect={() => onReassign(client.id)}>Reassign staff</DropdownItem>
                                    <DropdownItem onSelect={() => onToggleStatus(client.id)}>
                                        {client.status === "inactive" ? "Mark as active" : "Mark as inactive"}
                                    </DropdownItem>
                                </DropdownMenu>
                            </Td>
                        </tr>
                    );
                })}
            </tbody>
        </TableScroll>
    );
}