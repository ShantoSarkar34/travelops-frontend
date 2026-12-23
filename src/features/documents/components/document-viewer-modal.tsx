"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { VaultDocument } from "@/types/document";

const PAGES = 4;
const lineWidths = ["w-full", "w-11/12", "w-4/5", "w-full", "w-2/3", "w-full", "w-5/6", "w-3/4"];

type DocumentViewerModalProps = {
  doc: VaultDocument;
  viewerName: string;
  canDownload: boolean;
  onDownload: () => void;
  onClose: () => void;
};

export function DocumentViewerModal({
  doc,
  viewerName,
  canDownload,
  onDownload,
  onClose,
}: DocumentViewerModalProps) {
  const [page, setPage] = useState(doc.status === "correction_needed" ? PAGES : 1);
  const flagged = doc.status === "correction_needed" && page === PAGES;

  return (
    <Modal
      open
      onClose={onClose}
      title={doc.fileName}
      description={`Page ${page} of ${PAGES} · Watermarked for ${viewerName} · Preview only`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1}>
            Previous page
          </Button>
          <Button variant="secondary" onClick={() => setPage((value) => Math.min(PAGES, value + 1))} disabled={page === PAGES}>
            Next page
          </Button>
          <Button variant="secondary" onClick={onDownload} disabled={!canDownload}>
            Download
          </Button>
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      <div
        role="img"
        aria-label={`Simulated preview of page ${page} of ${doc.fileName}`}
        className="relative mx-auto aspect-1/1.25 w-full max-w-md select-none overflow-hidden rounded-lg border border-slate-200 bg-white p-6 shadow-inner"
      >
        <div className="mb-5 h-4 w-1/3 rounded bg-slate-300" />
        <div className="space-y-2.5">
          {lineWidths.map((width, index) => (
            <div key={index} className={`h-2 rounded bg-slate-200 ${width}`} />
          ))}
        </div>
        <div className="mt-6 space-y-2.5">
          {lineWidths
            .slice()
            .reverse()
            .map((width, index) => (
              <div key={index} className={`h-2 rounded bg-slate-200 ${width}`} />
            ))}
        </div>
        {flagged && (
          <div className="absolute inset-x-6 bottom-6 rounded border-2 border-dashed border-danger bg-danger-tint/60 px-3 py-2 text-center text-xs font-semibold text-danger">
            Official bank branch stamp missing
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex rotate-[-28deg] flex-col items-center justify-center gap-12 text-2xl font-bold text-slate-900/10"
        >
          {[0, 1, 2].map((row) => (
            <span key={row} className="whitespace-nowrap">
              CONFIDENTIAL · {viewerName}
            </span>
          ))}
        </div>
      </div>
    </Modal>
  );
}