"use client";

import { Download, UserPlus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { EmptyState } from "@/components/ui/state-message";
import { FilterMenu, type FilterOption } from "@/components/shared/filter-menu";
import { getStaff, jurisdictions, staffMembers, type Jurisdiction } from "@/data/people";
import { clientStatusMeta } from "@/lib/client-status";
import { downloadCsv } from "@/lib/csv";
import { formatNumber } from "@/lib/format";
import { useApplicationsStore } from "@/stores/applications-store";
import { useClientsStore } from "@/stores/clients-store";
import { toast } from "@/stores/toast-store";
import type { ClientStatus } from "@/types/client";
import { AddClientModal } from "./add-client-modal";
import { ClientProfilePanel } from "./client-profile-panel";
import { ClientsTable } from "./clients-table";
import { ReassignStaffModal } from "./reassign-staff-modal";

type StatusFilter = "all" | ClientStatus;
type CountryFilter = "all" | Jurisdiction;
type SortKey = "last_activity" | "name" | "client_id" | "apps";

const idNumber = (id: string) => Number(id.slice(3));

const sortOptions: FilterOption<SortKey>[] = [
    { value: "last_activity", label: "Last Activity" },
    { value: "name", label: "Name (A–Z)" },
    { value: "client_id", label: "Client ID" },
    { value: "apps", label: "Active Apps" },
];

const statusOptions: FilterOption<StatusFilter>[] = [
    { value: "all", label: "All" },
    { value: "active", label: clientStatusMeta.active.label },
    { value: "onboarding", label: clientStatusMeta.onboarding.label },
    { value: "inactive", label: clientStatusMeta.inactive.label },
];

const countryOptions: FilterOption<CountryFilter>[] = [
    { value: "all", label: `All (${jurisdictions.length})` },
    ...jurisdictions.map((country) => ({ value: country, label: country })),
];

const staffOptions: FilterOption<string>[] = [
    { value: "all", label: "All" },
    ...staffMembers.map((member) => ({ value: member.id, label: member.name })),
];

export function ClientsView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const clients = useClientsStore((state) => state.clients);
    const setClientStatus = useClientsStore((state) => state.setStatus);
    const reassignStaff = useClientsStore((state) => state.reassignStaff);
    const applications = useApplicationsStore((state) => state.applications);

    const [query, setQuery] = useState("");
    const [country, setCountry] = useState<CountryFilter>("all");
    const [staff, setStaff] = useState("all");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [sort, setSort] = useState<SortKey>("last_activity");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);
    const [selectedIds, setSelectedIds] = useState<string[]>(["CL-1049"]);
    const [activeId, setActiveId] = useState<string | null>("CL-1049");
    const [addOpen, setAddOpen] = useState(searchParams.get("create") === "1");
    const [reassignIds, setReassignIds] = useState<string[] | null>(null);

    const clientsById = useMemo(() => new Map(clients.map((client) => [client.id, client])), [clients]);

    const appInfo = useMemo(() => {
        const map = new Map<string, { count: number; countries: Set<Jurisdiction> }>();
        for (const app of applications) {
            if (app.status === "rejected" || app.status === "cancelled") continue;
            const entry = map.get(app.clientId) ?? { count: 0, countries: new Set<Jurisdiction>() };
            entry.count += 1;
            entry.countries.add(app.country);
            map.set(app.clientId, entry);
        }
        return map;
    }, [applications]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = clients.filter((client) => {
            if (status !== "all" && client.status !== status) return false;
            if (staff !== "all" && client.staffId !== staff) return false;
            if (country !== "all" && !appInfo.get(client.id)?.countries.has(country)) return false;
            if (q) {
                const haystack = `${client.id} ${client.name} ${client.email} ${client.passportNo} ${client.phone}`.toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
        list.sort((a, b) => {
            switch (sort) {
                case "name":
                    return a.name.localeCompare(b.name);
                case "client_id":
                    return idNumber(b.id) - idNumber(a.id);
                case "apps":
                    return (
                        (appInfo.get(b.id)?.count ?? 0) - (appInfo.get(a.id)?.count ?? 0) ||
                        a.name.localeCompare(b.name)
                    );
                default:
                    return b.lastActivity.localeCompare(a.lastActivity) || idNumber(b.id) - idNumber(a.id);
            }
        });
        return list;
    }, [clients, appInfo, query, status, staff, country, sort]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const activeClient = activeId ? clientsById.get(activeId) : undefined;
    const filtersApplied = query !== "" || country !== "all" || staff !== "all" || status !== "all";

    function resetPage<T>(setter: (value: T) => void) {
        return (value: T) => {
            setter(value);
            setPage(1);
        };
    }

    function clearFilters() {
        setQuery("");
        setCountry("all");
        setStaff("all");
        setStatus("all");
        setPage(1);
    }

    function toggleRow(id: string) {
        setSelectedIds((current) =>
            current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
        );
    }

    function togglePage(checked: boolean) {
        const ids = pageRows.map((row) => row.id);
        setSelectedIds((current) =>
            checked ? [...new Set([...current, ...ids])] : current.filter((id) => !ids.includes(id)),
        );
    }

    function newApplicationFor(id: string) {
        router.push(`/applications?create=1&client=${id}`);
    }

    function toggleStatus(id: string) {
        const client = clientsById.get(id);
        if (!client) return;
        const next: ClientStatus = client.status === "inactive" ? "active" : "inactive";
        setClientStatus([id], next);
        toast.success(`${client.name} marked as ${clientStatusMeta[next].label.toLowerCase()}.`);
    }

    function exportCsv() {
        downloadCsv("travelops-clients.csv", [
            ["Client ID", "Name", "Email", "Phone", "Nationality", "Assigned Staff", "Active Apps", "Last Activity", "Status"],
            ...filtered.map((client) => [
                client.id,
                client.name,
                client.email,
                client.phone,
                client.nationality,
                getStaff(client.staffId).name,
                appInfo.get(client.id)?.count ?? 0,
                client.lastActivity,
                clientStatusMeta[client.status].label,
            ]),
        ]);
        toast.success(`Exported ${formatNumber(filtered.length)} clients to CSV.`);
    }

    function closeAdd() {
        setAddOpen(false);
        if (searchParams.get("create")) router.replace("/clients");
    }

    return (
        <div className="mx-auto w-full max-w-[1680px] space-y-5 px-4 py-5 md:px-6 md:py-6">
            <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                    <h1 className="font-display text-2xl leading-8 tracking-[-0.25px] text-slate-900 md:text-[28px] md:leading-9">
                        Client Directory
                    </h1>
                    <p className="mt-1 text-sm leading-5 text-slate-600">
                        Manage client profiles, passport records, assigned case specialists, and active visa files.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="secondary" onClick={exportCsv} leftIcon={<Download className="size-4" aria-hidden="true" />}>
                        Export CSV
                    </Button>
                    <Button onClick={() => setAddOpen(true)} leftIcon={<UserPlus className="size-4" aria-hidden="true" />}>
                        Add New Client
                    </Button>
                </div>
            </header>

            <div className="grid items-start gap-5 min-[1360px]:grid-cols-[minmax(0,1fr)_380px]">
                <div className="min-w-0 space-y-4">
                    <Card className="space-y-2 p-2">
                        <SearchInput
                            value={query}
                            onValueChange={resetPage(setQuery)}
                            placeholder="Search by Client ID, name, email, or passport..."
                            aria-label="Search clients"
                        />
                        <div className="flex flex-wrap gap-2">
                            <FilterMenu label="Country" value={country} options={countryOptions} onChange={resetPage(setCountry)} />
                            <FilterMenu label="Staff" value={staff} options={staffOptions} onChange={resetPage(setStaff)} />
                            <FilterMenu label="Status" value={status} options={statusOptions} onChange={resetPage(setStatus)} />
                            <FilterMenu label="Sort" value={sort} options={sortOptions} onChange={resetPage(setSort)} />
                        </div>
                    </Card>

                    {selectedIds.length > 0 && (
                        <div
                            role="status"
                            className="flex flex-col gap-2 rounded-card border border-chip-blue bg-chip-blue/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <p className="text-[13px] font-medium leading-4.5 text-chip-blue-ink">
                                {selectedIds.length === 1
                                    ? `1 client selected (${selectedIds[0]})`
                                    : `${selectedIds.length} clients selected`}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setReassignIds(selectedIds)}
                                    className="h-6 rounded-lg border border-slate-200 bg-white px-2.75 text-xs font-semibold text-slate-900 hover:bg-slate-50"
                                >
                                    Reassign Staff
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        selectedIds.length === 1
                                            ? newApplicationFor(selectedIds[0])
                                            : toast.error("Select a single client to create an application.")
                                    }
                                    className="h-6 rounded-lg border border-slate-200 bg-white px-2.75 text-xs font-semibold text-slate-900 hover:bg-slate-50"
                                >
                                    Create Application
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedIds([])}
                                    className="h-6 rounded-lg px-2 text-xs font-semibold text-chip-blue-ink hover:underline"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>
                    )}

                    <Card className="overflow-hidden">
                        {filtered.length === 0 ? (
                            <EmptyState
                                title="No clients match your filters"
                                description="Try a different search term or clear the filters."
                                action={
                                    filtersApplied ? (
                                        <Button variant="secondary" onClick={clearFilters}>
                                            Clear filters
                                        </Button>
                                    ) : undefined
                                }
                            />
                        ) : (
                            <ClientsTable
                                rows={pageRows}
                                selectedIds={selectedIds}
                                activeId={activeId}
                                appCount={(clientId) => appInfo.get(clientId)?.count ?? 0}
                                onToggleRow={toggleRow}
                                onTogglePage={togglePage}
                                onActivate={setActiveId}
                                onOpenFull={(id) => router.push(`/clients/${id}`)}
                                onNewApplication={newApplicationFor}
                                onToggleStatus={toggleStatus}
                                onReassign={(id) => setReassignIds([id])}
                            />
                        )}
                        <Pagination
                            page={currentPage}
                            pageSize={pageSize}
                            total={filtered.length}
                            noun="clients"
                            onPageChange={setPage}
                            onPageSizeChange={(size) => {
                                setPageSize(size);
                                setPage(1);
                            }}
                        />
                    </Card>
                </div>

                {activeClient ? (
                    <ClientProfilePanel
                        key={activeClient.id}
                        client={activeClient}
                        onClose={() => setActiveId(null)}
                        className="min-[1360px]:sticky min-[1360px]:top-20"
                    />
                ) : (
                    <Card className="hidden min-[1360px]:block">
                        <EmptyState
                            title="Select a client"
                            description="Choose a client from the list to see their profile summary here."
                        />
                    </Card>
                )}
            </div>

            <AddClientModal
                open={addOpen}
                onClose={closeAdd}
                onCreated={(client) => {
                    setActiveId(client.id);
                    setSort("last_activity");
                    setPage(1);
                    closeAdd();
                }}
            />
            <ReassignStaffModal
                key={reassignIds?.join(",") ?? "closed"}
                ids={reassignIds}
                onClose={() => setReassignIds(null)}
                onConfirm={(ids, staffId) => {
                    reassignStaff(ids, staffId);
                    toast.success(`Reassigned ${ids.length} client${ids.length === 1 ? "" : "s"} to ${getStaff(staffId).name}.`);
                    setReassignIds(null);
                }}
            />
        </div>
    );
}