"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownItem, DropdownMenu } from "@/components/ui/dropdown-menu";
import { Pill } from "@/components/ui/pill";
import { getOfficer, getStaff } from "@/data/people";
import {
    decisionStatuses,
    nextStatus,
    priorityMeta,
    statusMeta,
} from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useApplicationsStore } from "@/stores/applications-store";
import { toast } from "@/stores/toast-store";
import type { Application } from "@/types/application";
import { dotColors } from "@/features/clients/components/client-profile-panel";
import { AddTaskModal } from "./add-task-modal";
import { AssignOfficerModal } from "./assign-officer-modal";
import { CaseTasksCard } from "./case-tasks-card";
import { DocumentChecklist } from "./document-checklist";
import { RequestCorrectionModal } from "./request-correction-modal";
import { StatusStepper } from "./status-stepper";
import { Modal } from "@/components/ui/modal";

type ModalState =
    | { kind: "none" }
    | { kind: "correction"; itemId?: string }
    | { kind: "officer" }
    | { kind: "task" }
    | { kind: "advance" };

export function ApplicationDetail({ app }: { app: Application }) {
    const setStatus = useApplicationsStore((state) => state.setStatus);
    const verifyDocument = useApplicationsStore((state) => state.verifyDocument);
    const [modal, setModal] = useState<ModalState>({ kind: "none" });

    const staff = getStaff(app.staffId);
    const officer = getOfficer(app.officerId);
    const next = nextStatus(app.status);
    const decided = decisionStatuses.includes(app.status);
    const needsCorrection = app.checklist.some((item) => item.status === "correction_needed");
    const countryShort = app.country === "United Kingdom" ? "UK" : app.country;
    const status = statusMeta[app.status];
    const priority = priorityMeta[app.priority];

    function move(target: typeof app.status, message: string) {
        setStatus(app.id, target);
        toast.success(message);
    }

    function advance() {
        if (!next) return;
        move(next, `${app.id} moved to ${statusMeta[next].label}.`);
    }

    function handleAdvance() {
        if (next === "submitted" && needsCorrection) {
            setModal({ kind: "advance" });
            return;
        }
        advance();
    }

    const close = () => setModal({ kind: "none" });

    return (
        <div className="space-y-4">
            <Card role="region" aria-labelledby="application-title" className="space-y-4 p-5">
                <div className="space-y-2">
                    <p className="font-mono text-xs leading-4 text-brand">{app.id}</p>
                    <h2
                        id="application-title"
                        className="font-display text-xl leading-7 tracking-[-0.25px] text-slate-900 md:text-2xl md:leading-8"
                    >
                        {app.clientName} — {countryShort} {app.visaCategory}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                        <Pill tone={status.tone}>{status.label}</Pill>
                        <Pill tone={priority.tone}>{priority.label}</Pill>
                    </div>
                    <p className="font-mono text-xs leading-5 text-slate-600">
                        Client ID:{" "}
                        <Link href={`/clients/${app.clientId}`} className="text-brand hover:underline">
                            {app.clientId}
                        </Link>
                        {app.sponsor ? ` · Sponsor: ${app.sponsor}` : ""}
                        {app.deadline ? ` · Deadline: ${formatDate(app.deadline)}` : " · Case closed"}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="secondary"
                        disabled={decided}
                        onClick={() => setModal({ kind: "correction" })}
                    >
                        Request Correction
                    </Button>
                    <Button variant="secondary" onClick={() => setModal({ kind: "officer" })}>
                        Assign Officer
                    </Button>
                    {next && (
                        <Button onClick={handleAdvance}>Advance to {statusMeta[next].label}</Button>
                    )}
                    {!next && !decided && (
                        <DropdownMenu
                            align="start"
                            panelClassName="w-48"
                            triggerLabel="Record decision"
                            triggerClassName="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-[13px] font-medium text-white hover:bg-brand-strong"
                            trigger={
                                <>
                                    Record Decision
                                    <ChevronDown className="size-4" aria-hidden="true" />
                                </>
                            }
                        >
                            <DropdownItem onSelect={() => move("approved", `${app.id} approved.`)}>Approve</DropdownItem>
                            <DropdownItem tone="danger" onSelect={() => move("rejected", `${app.id} rejected.`)}>
                                Reject
                            </DropdownItem>
                            <DropdownItem onSelect={() => move("cancelled", `${app.id} cancelled.`)}>Cancel case</DropdownItem>
                        </DropdownMenu>
                    )}
                    {decided && (
                        <Button
                            variant="secondary"
                            onClick={() => move("processing", `${app.id} reopened and set to Processing.`)}
                        >
                            Reopen case
                        </Button>
                    )}
                </div>

                <div className="border-t border-slate-200 pt-4">
                    <StatusStepper status={app.status} />
                </div>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2 min-[1360px]:grid-cols-12">
                <div className="min-w-0 space-y-4 min-[1360px]:col-span-7">
                    <DocumentChecklist
                        app={app}
                        readOnly={decided}
                        onVerify={(itemId) => {
                            verifyDocument(app.id, itemId);
                            toast.success("Document marked as verified.");
                        }}
                        onRequestCorrection={(itemId) => setModal({ kind: "correction", itemId })}
                    />
                    <CaseTasksCard app={app} readOnly={decided} onAddTask={() => setModal({ kind: "task" })} />
                </div>

                <div className="min-w-0 space-y-4 min-[1360px]:col-span-5">
                    <Card role="region" aria-label="Assigned officers and case access" className="space-y-3 p-5">
                        <h3 className="text-[15px] font-semibold leading-5.5 text-slate-900">
                            Assigned Officers &amp; Case Access
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <p className="text-[11px] font-medium leading-3.5 text-slate-600">Agency Staff</p>
                                <p className="mt-0.5 text-[13px] font-semibold leading-4.5 text-slate-900">{staff.name}</p>
                                <p className="mt-1 font-mono text-[11px] leading-4 text-success">Full Case Access</p>
                            </div>
                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <p className="text-[11px] font-medium leading-3.5 text-slate-600">
                                    Country Officer ({countryShort})
                                </p>
                                <p className="mt-0.5 text-[13px] font-semibold leading-4.5 text-slate-900">{officer.name}</p>
                                <p className="mt-1 font-mono text-[11px] leading-4 text-success">Explicitly Authorized</p>
                            </div>
                        </div>
                    </Card>

                    <Card role="region" aria-label="Internal notes" className="space-y-2 p-5">
                        <h3 className="text-[15px] font-semibold leading-5.5 text-slate-900">Internal Notes</h3>
                        <p className="text-[13px] leading-5 text-slate-700">
                            {app.notes || "No internal notes for this case."}
                        </p>
                    </Card>

                    <Card role="region" aria-label="Processing history" className="space-y-3 p-5">
                        <h3 className="text-[15px] font-semibold leading-5.5 text-slate-900">Processing History</h3>
                        <ul className="space-y-3">
                            {app.history.map((event) => (
                                <li key={event.id} className="flex items-start gap-2.5 text-[13px] leading-4.5 text-slate-900">
                                    <span
                                        aria-hidden="true"
                                        className={cn("mt-1.5 size-2 shrink-0 rounded-full", dotColors[event.tone])}
                                    />
                                    <p>
                                        <span className="font-semibold">{event.actor}</span> {event.text}{" "}
                                        <span className="font-mono text-xs text-slate-500">· {event.at}</span>
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </Card>
                </div>
            </div>

            {modal.kind === "correction" && (
                <RequestCorrectionModal application={app} initialItemId={modal.itemId} onClose={close} />
            )}
            {modal.kind === "officer" && <AssignOfficerModal application={app} onClose={close} />}
            {modal.kind === "task" && <AddTaskModal application={app} onClose={close} />}
            {modal.kind === "advance" && next && (
                <Modal
                    open
                    onClose={close}
                    title={`Advance to ${statusMeta[next].label}?`}
                    description="This case still has a document marked as needing correction."
                    size="sm"
                    footer={
                        <>
                            <Button variant="secondary" onClick={close}>
                                Go back
                            </Button>
                            <Button
                                onClick={() => {
                                    advance();
                                    close();
                                }}
                            >
                                Advance anyway
                            </Button>
                        </>
                    }
                >
                    <p className="text-[13px] leading-5 text-slate-700">
                        The country officer may reject a submission that has an unresolved document correction. You can
                        resolve it first from the document checklist.
                    </p>
                </Modal>
            )}
        </div>
    );
}