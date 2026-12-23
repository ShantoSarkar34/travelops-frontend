"use client";

import { Download, FilePlus2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { FilterMenu, type FilterOption } from "@/components/shared/filter-menu";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { EmptyState } from "@/components/ui/state-message";
import { getOfficer, getStaff, jurisdictions } from "@/data/people";
import {
    applicationStatuses,
    priorityMeta,
    statusMeta,
    type Priority,
} from "@/lib/application-status";
import { downloadCsv } from "@/lib/csv";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useApplicationsStore } from "@/stores/applications-store";
import { toast } from "@/stores/toast-store";
import {
    activeStatuses,
    countByTab,
    defaultFilters,
    selectApplications,
    type ApplicationFilters,
    type SortKey,
    type StatusTab,
} from "../lib/queries";
import { ApplicationDetail } from "./application-detail";
import { ApplicationsTable } from "./applications-table";
import { CreateApplicationModal } from "./create-application-modal";

const DEFAULT_PAGE_SIZE = 10;

const tabOrder: StatusTab[] = [
    "all",
    "inquiry",
    "documents_pending",
    "document_verification",
    "officer_review",
    "submitted",
    "processing",
    "approved",
    "rejected",
    "cancelled",
];

const countryOptions: FilterOption<"all" | (typeof jurisdictions)[number]>[] = [
    { value: "all", label: "All" },
    ...jurisdictions.map((country) => ({ value: country, label: country })),
];

const priorityOptions: FilterOption<"all" | Priority>[] = [
    { value: "all", label: "All" },
    ...(["urgent", "high", "normal"] as Priority[]).map((value) => ({
        value,
        label: priorityMeta[value].label,
    })),
];

const sortOptions: FilterOption<SortKey>[] = [
    { value: "deadline", label: "Deadline" },
    { value: "submitted", label: "Newest submitted" },
    { value: "priority", label: "Priority" },
    { value: "client", label: "Client (A–Z)" },
];

function parseTab(value: string | null): StatusTab {
    return applicationStatuses.find((status) => status === value) ?? "all";
}

function buildInitial(id: string | null, statusParam: string | null) {
    const all = useApplicationsStore.getState().applications;
    const target = id ? all.find((app) => app.id === id) : undefined;
    let tab = parseTab(statusParam);
    if (tab === "all" && target && !activeStatuses.includes(target.status)) tab = target.status;
    const filters: ApplicationFilters = { ...defaultFilters, tab };
    let page = 1;
    if (target) {
        const index = selectApplications(all, filters).findIndex((app) => app.id === target.id);
        if (index >= 0) page = Math.floor(index / DEFAULT_PAGE_SIZE) + 1;
    }
    return { filters, page, selectedId: target ? target.id : null };
}

function tabLabel(tab: StatusTab): string {
    return tab === "all" ? "All" : statusMeta[tab].tabLabel;
}

export function ApplicationsView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const applications = useApplicationsStore((state) => state.applications);
    const detailRef = useRef<HTMLDivElement>(null);

    const [initial] = useState(() =>
        buildInitial(searchParams.get("id"), searchParams.get("status")),
    );
    const [filters, setFilters] = useState<ApplicationFilters>(initial.filters);
    const [page, setPage] = useState(initial.page);
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
    const [selectedId, setSelectedId] = useState<string | null>(initial.selectedId);
    const [createOpen, setCreateOpen] = useState(searchParams.get("create") === "1");
    const [createClient] = useState(() => searchParams.get("client"));

    const filtered = useMemo(() => selectApplications(applications, filters), [applications, filters]);
    const counts = useMemo(() => countByTab(applications), [applications]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const selected =
        (selectedId ? applications.find((app) => app.id === selectedId) : undefined) ??
        filtered[0] ??
        null;

    const filtersApplied =
        filters.query !== "" || filters.country !== "all" || filters.priority !== "all";

    function update(patch: Partial<ApplicationFilters>) {
        setFilters((current) => ({ ...current, ...patch }));
        setPage(1);
    }

    function selectRow(id: string) {
        setSelectedId(id);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        requestAnimationFrame(() =>
            detailRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }),
        );
    }

    function exportQueue() {
        downloadCsv("travelops-application-queue.csv", [
            ["Application ID", "Client", "Country", "Visa Category", "Assigned Staff", "Country Officer", "Submitted", "Deadline", "Status", "Priority"],
            ...filtered.map((app) => [
                app.id,
                app.clientName,
                app.country,
                app.visaCategory,
                getStaff(app.staffId).name,
                getOfficer(app.officerId).name,
                app.submitted,
                app.deadline ?? "",
                statusMeta[app.status].label,
                priorityMeta[app.priority].label,
            ]),
        ]);
        toast.success(`Exported ${formatNumber(filtered.length)} applications to CSV.`);
    }

    function closeCreate() {
        setCreateOpen(false);
        if (searchParams.get("create")) router.replace("/applications");
    }

    const visibleTabs = tabOrder.filter(
        (tab) => tab !== "inquiry" || (counts.inquiry ?? 0) > 0 || filters.tab === "inquiry",
    );

    return (
        <div className="mx-auto w-full max-w-[1680px] space-y-5 px-4 py-5 md:px-6 md:py-6">
            <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                    <h1 className="font-display text-2xl leading-8 tracking-[-0.25px] text-slate-900 md:text-[28px] md:leading-9">
                        Visa Application Management
                    </h1>
                    <p className="mt-1 text-sm leading-5 text-slate-600">
                        Track multi-country visa pipelines, verify document checklists, and manage country officer
                        assignments.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="secondary" onClick={exportQueue} leftIcon={<Download className="size-4" aria-hidden="true" />}>
                        Export Queue
                    </Button>
                    <Button onClick={() => setCreateOpen(true)} leftIcon={<FilePlus2 className="size-4" aria-hidden="true" />}>
                        Create Application
                    </Button>
                </div>
            </header>

            <Card className="space-y-3 p-3">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                    {visibleTabs.map((tab) => {
                        const active = filters.tab === tab;
                        return (
                            <button
                                key={tab}
                                type="button"
                                aria-pressed={active}
                                onClick={() => update({ tab })}
                                className={cn(
                                    "h-7 rounded-lg border px-3 text-xs font-semibold tracking-[0.1px] transition-colors",
                                    active
                                        ? "border-brand bg-brand text-white"
                                        : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50",
                                )}
                            >
                                {tabLabel(tab)} ({formatNumber(counts[tab] ?? 0)})
                            </button>
                        );
                    })}
                </div>
                <SearchInput
                    value={filters.query}
                    onValueChange={(query) => update({ query })}
                    placeholder="Search by APP-ID, client name, or officer..."
                    aria-label="Search applications"
                />
                <div className="flex flex-wrap gap-2">
                    <FilterMenu label="Country" value={filters.country} options={countryOptions} onChange={(country) => update({ country })} />
                    <FilterMenu label="Priority" value={filters.priority} options={priorityOptions} onChange={(priority) => update({ priority })} />
                    <FilterMenu label="Sort" value={filters.sort} options={sortOptions} onChange={(sort) => update({ sort })} />
                </div>
            </Card>

            <Card className="overflow-hidden">
                {filtered.length === 0 ? (
                    <EmptyState
                        title="No applications match your filters"
                        description="Try another status tab, search term or filter."
                        action={
                            filtersApplied ? (
                                <Button
                                    variant="secondary"
                                    onClick={() => update({ query: "", country: "all", priority: "all" })}
                                >
                                    Clear filters
                                </Button>
                            ) : undefined
                        }
                    />
                ) : (
                    <ApplicationsTable rows={rows} selectedId={selected?.id ?? null} onSelect={selectRow} />
                )}
                <Pagination
                    page={currentPage}
                    pageSize={pageSize}
                    total={filtered.length}
                    noun="applications"
                    onPageChange={setPage}
                    onPageSizeChange={(size) => {
                        setPageSize(size);
                        setPage(1);
                    }}
                />
            </Card>

            <div ref={detailRef} className="scroll-mt-32 md:scroll-mt-20">
                {selected ? (
                    <ApplicationDetail key={selected.id} app={selected} />
                ) : (
                    <Card>
                        <EmptyState
                            title="No application selected"
                            description="Select an application from the table to see its checklist, tasks and history."
                        />
                    </Card>
                )}
            </div>

            {createOpen && (
                <CreateApplicationModal
                    initialClientId={createClient}
                    onClose={closeCreate}
                    onCreated={(application) => {
                        setFilters(defaultFilters);
                        setPage(1);
                        closeCreate();
                        selectRow(application.id);
                    }}
                />
            )}
        </div>
    );
}