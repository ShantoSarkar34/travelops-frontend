"use client";

import { ArrowLeft, FilePlus2, FileUp } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { TableScroll, Td, Th } from "@/components/ui/data-table";
import { Pill, type PillTone } from "@/components/ui/pill";
import { EmptyState } from "@/components/ui/state-message";
import { Panel } from "@/components/shared/panel";
import { getOfficer, getStaff } from "@/data/people";
import { priorityMeta, statusMeta } from "@/lib/application-status";
import { clientStatusMeta, paymentMeta } from "@/lib/client-status";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useApplicationsStore } from "@/stores/applications-store";
import { useClientsStore } from "@/stores/clients-store";
import type { ChecklistStatus } from "@/types/application";
import { dotColors } from "./client-profile-panel";

const checklistTone: Record<ChecklistStatus, { label: string; tone: PillTone }> = {
  verified: { label: "Verified", tone: "green" },
  pending: { label: "Pending", tone: "amber" },
  correction_needed: { label: "Correction Needed", tone: "amber" },
};

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-xs font-medium text-slate-600">{label}</dt>
      <dd className={cn("text-right text-[13px] text-slate-900", mono && "font-mono text-xs")}>{value}</dd>
    </div>
  );
}

export function ClientDetailView({ id }: { id: string }) {
  const client = useClientsStore((state) => state.clients.find((entry) => entry.id === id));
  const applications = useApplicationsStore((state) => state.applications);
  const clientApps = useMemo(
    () => applications.filter((app) => app.clientId === id),
    [applications, id],
  );

  if (!client) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-6">
        <Card>
          <EmptyState
            title="Client not found"
            description={`No client with the ID ${id} exists in this mock workspace.`}
            action={
              <ButtonLink href="/clients" variant="secondary">
                Back to clients
              </ButtonLink>
            }
          />
        </Card>
      </div>
    );
  }

  const status = clientStatusMeta[client.status];
  const payment = paymentMeta[client.payment.state];
  const documents = clientApps.flatMap((app) =>
    app.checklist.map((item) => ({ ...item, appId: app.id })),
  );
  const activity = [
    ...client.timeline.map((event) => ({ id: event.id, actor: event.actor, text: event.text, when: event.when, tone: event.tone })),
    ...clientApps.flatMap((app) =>
      app.history.slice(0, 2).map((event) => ({ id: event.id, actor: event.actor, text: `${event.text} (${app.id})`, when: event.at, tone: event.tone })),
    ),
  ];

  return (
    <div className="mx-auto w-full max-w-[1680px] space-y-5 px-4 py-5 md:px-6 md:py-6">
      <Link href="/clients" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to clients
      </Link>

      <Card className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={client.name} size="lg" className="size-14 bg-brand text-lg" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl leading-8 tracking-[-0.25px] text-slate-900">{client.name}</h1>
              <Pill tone={status.tone}>{status.label}</Pill>
            </div>
            <p className="font-mono text-xs text-slate-600">
              {client.id} · {client.phone}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/applications?create=1&client=${client.id}`}>
            <FilePlus2 className="mr-1.5 size-4" aria-hidden="true" />
            New Visa Application
          </ButtonLink>
          <ButtonLink href={`/documents?create=1&client=${client.id}`} variant="secondary">
            <FileUp className="mr-1.5 size-4" aria-hidden="true" />
            Upload Document
          </ButtonLink>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card className="overflow-hidden">
            <div className="border-b border-slate-200 p-4">
              <h2 className="text-[15px] font-semibold leading-5.5 text-slate-900">
                Application history ({clientApps.length})
              </h2>
            </div>
            {clientApps.length === 0 ? (
              <EmptyState title="No applications yet" description="Create the first visa application for this client." />
            ) : (
              <TableScroll tableClassName="min-w-[640px]">
                <caption className="sr-only">Applications for {client.name}</caption>
                <thead className="bg-slate-100">
                  <tr className="border-b border-slate-200">
                    <Th>Application ID</Th>
                    <Th>Country</Th>
                    <Th>Visa Category</Th>
                    <Th>Officer</Th>
                    <Th>Deadline</Th>
                    <Th>Status</Th>
                    <Th>Priority</Th>
                  </tr>
                </thead>
                <tbody>
                  {clientApps.map((app) => (
                    <tr key={app.id} className="border-t border-slate-200 hover:bg-slate-50">
                      <Td className="whitespace-nowrap">
                        <Link href={`/applications?id=${app.id}`} className="font-mono text-xs text-brand hover:underline">
                          {app.id}
                        </Link>
                      </Td>
                      <Td className="whitespace-nowrap">{app.country}</Td>
                      <Td className="whitespace-nowrap">{app.visaCategory}</Td>
                      <Td className="whitespace-nowrap">{getOfficer(app.officerId).name}</Td>
                      <Td className="whitespace-nowrap font-mono text-xs text-slate-600">
                        {app.deadline ? formatDate(app.deadline) : "—"}
                      </Td>
                      <Td>
                        <Pill tone={statusMeta[app.status].tone}>{statusMeta[app.status].label}</Pill>
                      </Td>
                      <Td>
                        <Pill tone={priorityMeta[app.priority].tone}>{priorityMeta[app.priority].label}</Pill>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableScroll>
            )}
          </Card>

          <Panel
            title="Associated documents"
            description={`${client.documents.verified} / ${client.documents.total} verified across all files`}
          >
            {documents.length === 0 ? (
              <p className="text-[13px] text-slate-600">No document checklists yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {documents.slice(0, 8).map((doc) => (
                  <li key={doc.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-slate-900">{doc.name}</p>
                      <p className="truncate font-mono text-xs text-slate-500">
                        {doc.appId} · {doc.detail}
                      </p>
                    </div>
                    <Pill tone={checklistTone[doc.status].tone}>{checklistTone[doc.status].label}</Pill>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Personal information">
            <dl className="divide-y divide-slate-100">
              <InfoRow label="Full name" value={client.name} />
              <InfoRow label="Nationality" value={client.nationality} />
              <InfoRow label="Passport No." value={client.passportNo} mono />
              <InfoRow label="Passport expiry" value={formatDate(client.passportExpiry)} mono />
            </dl>
          </Panel>

          <Panel title="Contact details &amp; account">
            <dl className="divide-y divide-slate-100">
              <InfoRow label="Email" value={client.email} />
              <InfoRow label="Phone" value={client.phone} mono />
              <InfoRow label="Assigned staff" value={getStaff(client.staffId).name} />
              <InfoRow label="Last activity" value={formatDate(client.lastActivity)} mono />
              <InfoRow label="Payments" value={`${formatCurrency(client.payment.total)} · ${payment.label}`} />
            </dl>
            {client.note && (
              <p className="rounded-lg bg-chip-amber p-3 text-[13px] leading-4.5 text-chip-amber-ink">
                {client.note}
              </p>
            )}
          </Panel>

          <Panel title="Activity history">
            <ul className="space-y-2.5">
              {activity.map((event) => (
                <li key={event.id} className="flex items-start gap-2 text-[13px] leading-4.5 text-slate-900">
                  <span aria-hidden="true" className={cn("mt-1.75 size-1.5 shrink-0 rounded-full", dotColors[event.tone])} />
                  <p>
                    <span className="font-semibold">{event.actor}</span> {event.text}{" "}
                    <span className="font-mono text-xs text-slate-500">· {event.when}</span>
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}