import { Suspense } from "react";
import { Skeleton } from "@/components/ui/state-message";
import { DocumentsView } from "@/features/documents/components/documents-view";

export const metadata = { title: "Document Center" };

function DocumentsFallback() {
  return (
    <div className="mx-auto w-full max-w-[1680px] space-y-4 px-4 py-5 md:px-6">
      <Skeleton className="h-8 w-72" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <Suspense fallback={<DocumentsFallback />}>
      <DocumentsView />
    </Suspense>
  );
}