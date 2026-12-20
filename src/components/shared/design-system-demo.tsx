"use client";

import { Bell, Download, Plus, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import {
    DropdownItem,
    DropdownLabel,
    DropdownMenu,
    DropdownSeparator,
} from "@/components/ui/dropdown-menu";
import { Drawer } from "@/components/ui/drawer";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SearchInput } from "@/components/ui/search-input";
import {
    EmptyState,
    ErrorState,
    RestrictedState,
    Skeleton,
} from "@/components/ui/state-message";

export function DesignSystemDemo() {
    const [query, setQuery] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [lastAction, setLastAction] = useState("None yet");

    return (
        <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6 md:px-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Design System</h1>
                <p className="mt-1 text-slate-600">
                    Phase 2A test page. Last menu action:{" "}
                    <span className="font-mono text-xs">{lastAction}</span>
                </p>
            </div>

            <Card>
                <CardHeader title="Buttons" description="Variants, sizes, icons and icon-only." />
                <div className="flex flex-wrap items-center gap-2 px-4 pb-4 md:px-5 md:pb-5">
                    <Button leftIcon={<Plus className="size-4" aria-hidden="true" />}>Quick Create</Button>
                    <Button variant="secondary" leftIcon={<Download className="size-4" aria-hidden="true" />}>
                        Export
                    </Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="success">Approve</Button>
                    <Button variant="danger" leftIcon={<Trash2 className="size-4" aria-hidden="true" />}>
                        Reject
                    </Button>
                    <Button size="sm">Small</Button>
                    <Button size="lg">Large</Button>
                    <Button disabled>Disabled</Button>
                    <IconButton label="Notifications">
                        <Bell className="size-4.5" aria-hidden="true" />
                        <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-danger" />
                    </IconButton>
                </div>
            </Card>

            <Card>
                <CardHeader title="Badges, avatars and progress" />
                <div className="space-y-4 px-4 pb-4 md:px-5 md:pb-5">
                    <div className="flex flex-wrap gap-2">
                        <Badge>Neutral</Badge>
                        <Badge tone="brand">Processing</Badge>
                        <Badge tone="success" dot>Approved</Badge>
                        <Badge tone="danger" dot>Rejected</Badge>
                        <Badge tone="warning">Pending</Badge>
                        <Badge tone="info">In review</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                        <Avatar name="Elena Vance" />
                        <Avatar name="Sarah Jenkins" />
                        <Avatar name="Alistair Sterling" size="lg" />
                        <Avatar name="Dr. Lukas Weber" size="sm" />
                    </div>
                    <div className="max-w-md space-y-3">
                        <ProgressBar label="Sarah Jenkins workload" value={28} max={30} tone="danger" />
                        <ProgressBar label="Marcus Vance workload" value={22} max={30} />
                        <ProgressBar label="David Kim workload" value={14} max={30} tone="success" />
                    </div>
                </div>
            </Card>

            <Card>
                <CardHeader title="Form controls" />
                <div className="grid gap-4 px-4 pb-4 md:grid-cols-2 md:px-5 md:pb-5">
                    <div className="md:col-span-2">
                        <SearchInput
                            value={query}
                            onValueChange={setQuery}
                            placeholder="Search clients, APP-ID, docs..."
                            shortcutHint="⌘K"
                            aria-label="Search"
                        />
                    </div>
                    <Field label="Client name" htmlFor="ds-name" required>
                        <Input id="ds-name" placeholder="Tariq Al-Mansoor" />
                    </Field>
                    <Field label="Destination" htmlFor="ds-country" hint="Active jurisdictions only.">
                        <Select id="ds-country" defaultValue="uk">
                            <option value="uk">United Kingdom</option>
                            <option value="ca">Canada</option>
                            <option value="de">Germany</option>
                        </Select>
                    </Field>
                    <Field label="Email" htmlFor="ds-email" error="Enter a valid email address.">
                        <Input id="ds-email" invalid defaultValue="not-an-email" />
                    </Field>
                    <Field label="Notes" htmlFor="ds-notes">
                        <Textarea id="ds-notes" placeholder="Internal notes" />
                    </Field>
                </div>
            </Card>

            <Card>
                <CardHeader title="Menu, modal and drawer" description="Try keyboard: arrows, Esc, Tab." />
                <div className="flex flex-wrap items-center gap-2 px-4 pb-4 md:px-5 md:pb-5">
                    <DropdownMenu
                        align="start"
                        triggerClassName="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-[13px] font-medium text-white hover:bg-brand-strong"
                        trigger={
                            <>
                                <Plus className="size-4" aria-hidden="true" />
                                Quick Create
                            </>
                        }
                    >
                        <DropdownLabel>Create</DropdownLabel>
                        <DropdownItem
                            icon={<UserPlus className="size-4" aria-hidden="true" />}
                            onSelect={() => setLastAction("Add Client")}
                        >
                            Add Client
                        </DropdownItem>
                        <DropdownItem onSelect={() => setLastAction("New Visa Application")}>
                            New Visa Application
                        </DropdownItem>
                        <DropdownSeparator />
                        <DropdownItem tone="danger" onSelect={() => setLastAction("Danger action")}>
                            Danger action
                        </DropdownItem>
                    </DropdownMenu>
                    <Button variant="secondary" onClick={() => setModalOpen(true)}>
                        Open modal
                    </Button>
                    <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                        Open drawer
                    </Button>
                </div>
            </Card>

            <div className="grid gap-5 md:grid-cols-3">
                <Card>
                    <EmptyState title="No clients found" description="Try a different search or filter." />
                </Card>
                <Card>
                    <RestrictedState
                        title="Access restricted"
                        description="This case isn't assigned to you."
                    />
                </Card>
                <Card>
                    <ErrorState
                        title="Couldn't load data"
                        description="Please try again."
                        action={<Button size="sm" variant="secondary">Retry</Button>}
                    />
                </Card>
            </div>

            <Card className="space-y-2 p-4 md:p-5">
                <p className="text-xs font-medium text-slate-500">Loading skeleton</p>
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-2/3" />
            </Card>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Add Client"
                description="Mock form, nothing is saved."
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                        <Button onClick={() => setModalOpen(false)}>Save client</Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <Field label="Full name" htmlFor="m-name" required>
                        <Input id="m-name" placeholder="Full name" />
                    </Field>
                    <Field label="Email" htmlFor="m-email">
                        <Input id="m-email" type="email" placeholder="name@company.com" />
                    </Field>
                </div>
            </Modal>

            <Drawer
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                title="Obtain stamped bank statement page 4"
                eyebrow={
                    <>
                        <Badge tone="brand">In Progress</Badge>
                        <Badge tone="danger">High</Badge>
                    </>
                }
                footer={<Button onClick={() => setDrawerOpen(false)}>Done</Button>}
            >
                <p className="text-slate-600">
                    Task drawer sample. On a 390px screen this fills the whole screen; from
                    768px up it is a side panel.
                </p>
            </Drawer>
        </div>
    );
}