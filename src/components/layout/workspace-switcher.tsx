"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import {
    DropdownItem,
    DropdownLabel,
    DropdownMenu,
} from "@/components/ui/dropdown-menu";
import { agencies, getAgency } from "@/data/agencies";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { toast } from "@/stores/toast-store";

export function WorkspaceSwitcher({ className }: { className?: string }) {
    const agencyId = useUiStore((state) => state.agencyId);
    const setAgencyId = useUiStore((state) => state.setAgencyId);
    const current = getAgency(agencyId);

    return (
        <DropdownMenu
            align="start"
            rootClassName={cn("block min-w-0", className)}
            panelClassName="w-64"
            triggerLabel={`Workspace: ${current.shortName}`}
            triggerClassName="flex w-full items-center justify-between gap-2 rounded-lg bg-shell-line px-3 py-2 text-left hover:ring-1 hover:ring-white/10"
            trigger={
                <>
                    <span className="flex min-w-0 items-center gap-2">
                        <span className="grid size-5 shrink-0 place-items-center rounded bg-brand-soft text-[11px] font-semibold tracking-[0.4px] text-white">
                            {current.initial}
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-[13px] font-semibold leading-4.5 text-slate-50">
                                {current.shortName}
                            </span>
                            <span className="block text-[11px] font-semibold leading-3.5 tracking-[0.4px] text-slate-400">
                                {current.role}
                            </span>
                        </span>
                    </span>
                    <ChevronsUpDown className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                </>
            }
        >
            <DropdownLabel>Switch agency</DropdownLabel>
            {agencies.map((agency) => (
                <DropdownItem
                    key={agency.id}
                    icon={
                        agency.id === agencyId ? (
                            <Check className="size-4" aria-hidden="true" />
                        ) : (
                            <span className="block size-4" />
                        )
                    }
                    onSelect={() => {
                        setAgencyId(agency.id);
                        toast.info(`Switched to ${agency.fullName}`);
                    }}
                >
                    {agency.fullName}
                </DropdownItem>
            ))}
        </DropdownMenu>
    );
}