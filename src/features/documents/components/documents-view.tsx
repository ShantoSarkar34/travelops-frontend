"use client";

import { ArrowRight, FileUp, LockKeyhole, ShieldCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { FilterMenu, type FilterOption } from "@/components/shared/filter-menu";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state-message";
import { getAgency } from "@/data/agencies";
import { CURRENT_USER_ID } from "@/data/principals";
import { documentStatusMeta } from "@/lib/document-meta";
import { useApplicationsStore } from "@/stores/applications-store";
import { useDocumentsStore } from "@/stores/documents-store";
import { toast } from "@/stores/toast-store";
import { useUiStore } from "@/stores/ui-store";
import type { DocumentCategory, DocumentStatus, VaultDocument } from "@/types/document";
import { buildVaultTree, parentKeys } from "../lib/vault-tree";
import { DocumentDetail } from "./document-detail";
import { DocumentViewerModal } from "./document-viewer-modal";
import { DocumentsTable } from "./documents-table";
import { FolderVault } from "./folder-vault";
import { PermissionsModal } from "./permissions-modal";
import { ReviewModal } from "./review-modal";
import { UploadModal, type UploadApplicationOption } from "./upload-modal";

const DEFAULT_APP = "APP-2026-0842";
const VIEWER_NAME = "Elena Vance";

type StatusFilter = "all" | "attention" | DocumentStatus;

const statusOptions: FilterOption<StatusFilter>[] = [
  { value: "all", label: "All" },
  { value: "attention", label: "Needs attention" },
  { value: "approved", label: documentStatusMeta.approved.label },
  { value: "correction_needed", label: documentStatusMeta.correction_needed.label },
  { value: "pending_review", label: documentStatusMeta.pending_review.label },
  { value: "rejected", label: documentStatusMeta.rejected.label },
];

function matchesStatus(doc: VaultDocument, filter: StatusFilter): boolean {
  if (filter === "all") return true;
  if (filter === "attention") {
    return doc.status === "pending_review" || doc.status === "correction_needed";
  }
  return doc.status === filter;
}

type ModalState =
  | { kind: "none" }
  | { kind: "upload"; replaceId?: string }
  | { kind: "permissions" }
  | { kind: "review" }
  | { kind: "viewer" };

export function DocumentsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const documents = useDocumentsStore((state) => state.documents);
  const applications = useApplicationsStore((state) => state.applications);
  const agencyId = useUiStore((state) => state.agencyId);
  const approveDocument = useDocumentsStore((state) => state.approve);

  const [initial] = useState(() => {
    const docs = useDocumentsStore.getState().documents;
    const apps = useApplicationsStore.getState().applications;
    const appParam = searchParams.get("application");
    const clientParam = searchParams.get("client");
    const statusParam = searchParams.get("status");
    let appId = DEFAULT_APP;
    if (appParam && apps.some((app) => app.id === appParam)) {
      appId = appParam;
    } else if (clientParam) {
      const match =
        apps.find((app) => app.clientId === clientParam && docs.some((doc) => doc.applicationId === app.id)) ??
        apps.find((app) => app.clientId === clientParam);
      if (match) appId = match.id;
    }
    const app = apps.find((entry) => entry.id === appId);
    const status: StatusFilter =
      statusParam === "pending"
        ? "attention"
        : (statusOptions.find((option) => option.value === statusParam)?.value ?? "all");
    return {
      appId,
      status,
      expanded: new Set(app ? parentKeys(app) : []),
      upload: searchParams.get("create") === "1",
    };
  });

  const [activeAppId, setActiveAppId] = useState(initial.appId);
  const [expanded, setExpanded] = useState<Set<string>>(initial.expanded);
  const [category, setCategory] = useState<DocumentCategory | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initial.status);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(initial.upload ? { kind: "upload" } : { kind: "none" });
  const [uploadClient] = useState(() => searchParams.get("client"));

  const agency = getAgency(agencyId);
  const activeApp = applications.find((app) => app.id === activeAppId);

  const vaultApps = useMemo(() => {
    const ids = new Set(documents.map((doc) => doc.applicationId));
    ids.add(activeAppId);
    return applications.filter((app) => ids.has(app.id));
  }, [documents, applications, activeAppId]);
  const tree = useMemo(() => buildVaultTree(vaultApps), [vaultApps]);

  const caseDocs = useMemo(
    () => documents.filter((doc) => doc.applicationId === activeAppId),
    [documents, activeAppId],
  );
  const visibleDocs = caseDocs.filter(
    (doc) => (!category || doc.category === category) && matchesStatus(doc, statusFilter),
  );
  const selected = visibleDocs.find((doc) => doc.id === selectedDocId) ?? visibleDocs[0] ?? null;
  const userPermissions = selected?.permissions[CURRENT_USER_ID] ?? [];

  const uploadOptions: UploadApplicationOption[] = useMemo(() => {
    const ids = new Set(vaultApps.map((app) => app.id));
    const extra = uploadClient ? applications.filter((app) => app.clientId === uploadClient) : [];
    extra.forEach((app) => ids.add(app.id));
    return applications
      .filter((app) => ids.has(app.id))
      .map((app) => ({ id: app.id, label: `${app.id} — ${app.clientName}` }));
  }, [vaultApps, applications, uploadClient]);
  const uploadDefault = uploadOptions.some((option) => option.id === activeAppId)
    ? activeAppId
    : (uploadOptions[0]?.id ?? activeAppId);

  const replaceDoc =
    modal.kind === "upload" && modal.replaceId
      ? documents.find((doc) => doc.id === modal.replaceId)
      : undefined;

  function toggleNode(key: string) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function selectApp(id: string) {
    const app = applications.find((entry) => entry.id === id);
    setActiveAppId(id);
    setSelectedDocId(null);
    if (app) setExpanded((current) => new Set([...current, ...parentKeys(app)]));
  }

  function download() {
    if (!selected) return;
    if (!userPermissions.includes("download")) {
      toast.error("You don't have permission to download this document.");
      return;
    }
    toast.info("Download is simulated. This build has no file storage.");
  }

  function closeModal() {
    setModal({ kind: "none" });
    if (searchParams.get("create")) router.replace("/documents");
  }

  if (!activeApp) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-6">
        <Card>
          <EmptyState
            title="Folder not found"
            description="That application folder does not exist in this mock workspace."
            action={<ButtonLink href="/documents" variant="secondary">Back to the vault</ButtonLink>}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1680px] px-4 py-5 md:px-6 md:py-6">
      <div className="grid items-start gap-5 xl:grid-cols-[248px_minmax(0,1fr)]">
        <FolderVault
          agencyName={agency.shortName}
          tree={tree}
          expanded={expanded}
          activeAppId={activeAppId}
          onToggle={toggleNode}
          onSelectApp={selectApp}
          category={category}
          onCategory={setCategory}
          className="xl:sticky xl:top-20"
        />

        <div className="min-w-0 space-y-5">
          <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <h1 className="font-display text-2xl leading-8 tracking-[-0.25px] text-slate-900 md:text-[28px] md:leading-9">
                Secure Document Center
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm leading-5 text-slate-600">
                {agency.shortName}
                <ArrowRight className="size-3.5" aria-hidden="true" />
                {activeApp.country}
                <ArrowRight className="size-3.5" aria-hidden="true" />
                {activeApp.clientName}
                <ArrowRight className="size-3.5" aria-hidden="true" />
                <span className="font-mono text-[13px] text-brand">{activeApp.id}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                disabled={!selected}
                onClick={() => setModal({ kind: "permissions" })}
                leftIcon={<ShieldCheck className="size-4" aria-hidden="true" />}
              >
                Manage Permissions
              </Button>
              <Button
                onClick={() => setModal({ kind: "upload" })}
                leftIcon={<FileUp className="size-4" aria-hidden="true" />}
              >
                Upload Document
              </Button>
            </div>
          </header>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-3">
              <p className="text-[13px] text-slate-600">
                {visibleDocs.length} of {caseDocs.length} documents
                {category ? ` · ${category}` : ""}
              </p>
              <FilterMenu label="Status" value={statusFilter} options={statusOptions} onChange={setStatusFilter} />
            </div>
            {visibleDocs.length === 0 ? (
              <EmptyState
                title={caseDocs.length === 0 ? "No documents in this folder" : "No documents match the filters"}
                description={
                  caseDocs.length === 0
                    ? "Upload the first document for this case."
                    : "Try another category or status."
                }
                action={
                  caseDocs.length === 0 ? (
                    <Button onClick={() => setModal({ kind: "upload" })}>Upload Document</Button>
                  ) : (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setCategory(null);
                        setStatusFilter("all");
                      }}
                    >
                      Clear filters
                    </Button>
                  )
                }
              />
            ) : (
              <DocumentsTable rows={visibleDocs} selectedId={selected?.id ?? null} onSelect={setSelectedDocId} />
            )}
          </Card>

          <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-chip-amber text-warning">
              <LockKeyhole className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] font-semibold leading-4.5 text-slate-900">
                Zero Public URLs Enforced
              </h2>
              <p className="mt-0.5 text-[13px] leading-5 text-slate-600">
                All files use signed, case-scoped tokens with time-bound officer grants and full audit
                logging.
              </p>
            </div>
            <ButtonLink href="/permissions" variant="secondary" className="self-start sm:self-center">
              Configure Access Rules
            </ButtonLink>
          </Card>

          {selected ? (
            <DocumentDetail
              key={selected.id}
              doc={selected}
              viewerName={VIEWER_NAME}
              userPermissions={userPermissions}
              onApprove={() => {
                approveDocument(selected.id);
                toast.success(`${selected.fileName} approved.`);
              }}
              onReject={() => setModal({ kind: "review" })}
              onOpenViewer={() => setModal({ kind: "viewer" })}
              onDownload={download}
              onEditPermissions={() => setModal({ kind: "permissions" })}
              onNewVersion={() => setModal({ kind: "upload", replaceId: selected.id })}
            />
          ) : (
            <Card>
              <EmptyState
                title="No document selected"
                description="Select a document to see its preview, version history and who can access it."
              />
            </Card>
          )}
        </div>
      </div>

      {modal.kind === "upload" && (
        <UploadModal
          applicationOptions={uploadOptions}
          defaultApplicationId={uploadDefault}
          replaceDoc={replaceDoc}
          onClose={closeModal}
          onUploaded={(doc) => {
            selectApp(doc.applicationId);
            setCategory(null);
            setStatusFilter("all");
            setSelectedDocId(doc.id);
            closeModal();
          }}
        />
      )}
      {modal.kind === "permissions" && selected && (
        <PermissionsModal doc={selected} caseDocumentCount={caseDocs.length} onClose={closeModal} />
      )}
      {modal.kind === "review" && selected && <ReviewModal doc={selected} onClose={closeModal} />}
      {modal.kind === "viewer" && selected && (
        <DocumentViewerModal
          doc={selected}
          viewerName={VIEWER_NAME}
          canDownload={userPermissions.includes("download")}
          onDownload={download}
          onClose={closeModal}
        />
      )}
    </div>
  );
}