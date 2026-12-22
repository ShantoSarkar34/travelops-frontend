"use client";

import { Calendar, Check, ChevronDown, FilePlus2, UserPlus } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import {
    DropdownItem,
    DropdownLabel,
    DropdownMenu,
} from "@/components/ui/dropdown-menu";
import { getAgency } from "@/data/agencies";
import { dateRangePresets, jurisdictionCount } from "@/data/dashboard";
import { toast } from "@/stores/toast-store";
import { useUiStore } from "@/stores/ui-store";

export function DashboardHeader() {
    const agencyId = useUiStore((state) => state.agencyId);
    const agency = getAgency(agencyId);
    const [rangeId, setRangeId] = useState(dateRangePresets[0].id);
    const range =
        dateRangePresets.find((preset) => preset.id === rangeId) ?? dateRangePresets[0];

    return (
        <section
            aria-labelledby="dashboard-title"
            className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
        >
            <div className="max-w-2xl">
                <h1
                    id="dashboard-title"
                    className="font-display text-2xl leading-8 tracking-[-0.25px] text-slate-900 md:text-[28px] md:leading-9"
                >
                    {agency.fullName} — Operations Overview
                </h1>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                    Multi-country visa processing, document compliance, and team workload
                    across {jurisdictionCount} active jurisdictions.
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <DropdownMenu
                    align="end"
                    panelClassName="w-64"
                    triggerLabel={`Date range: ${range.label}`}
                    triggerClassName="inline-flex h-[34px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-[13px] text-xs font-medium tracking-[0.1px] text-slate-900 hover:bg-slate-50"
                    trigger={
                        <>
                            <Calendar className="size-4 text-slate-600" aria-hidden="true" />
                            {range.label}
                            <ChevronDown className="size-4 text-slate-600" aria-hidden="true" />
                        </>
                    }
                >
                    <DropdownLabel>Date range</DropdownLabel>
                    {dateRangePresets.map((preset) => (
                        <DropdownItem
                            key={preset.id}
                            icon={
                                preset.id === rangeId ? (
                                    <Check className="size-4" aria-hidden="true" />
                                ) : (
                                    <span className="block size-4" />
                                )
                            }
                            onSelect={() => {
                                if (preset.id === rangeId) return;
                                setRangeId(preset.id);
                                toast.info("Range updated. The mock data isn't filtered by date in this build.");
                            }}
                        >
                            <span className="flex flex-col">
                                <span>{preset.name}</span>
                                <span className="font-mono text-[11px] font-normal text-slate-500">
                                    {preset.label}
                                </span>
                            </span>
                        </DropdownItem>
                    ))}
                </DropdownMenu>

                <ButtonLink
                    href="/clients?create=1"
                    variant="secondary"
                    className="h-8.5 px-3.25 text-xs tracking-[0.1px]"
                >
                    <UserPlus className="mr-1.5 size-4" aria-hidden="true" />
                    Add Client
                </ButtonLink>

                <ButtonLink href="/applications?create=1" className="text-xs tracking-[0.1px]">
                    <FilePlus2 className="mr-1.5 size-4" aria-hidden="true" />
                    New Visa Application
                </ButtonLink>
            </div>
        </section>
    );
}