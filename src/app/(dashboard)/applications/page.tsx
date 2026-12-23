import { Suspense } from "react";
import { Skeleton } from "@/components/ui/state-message";
import { ApplicationsView } from "@/features/applications/components/applications-view";

export const metadata = { title: "Visa Applications" };

function ApplicationsFallback() {
  return (
    <div className="mx-auto w-full max-w-[1680px] space-y-4 px-4 py-5 md:px-6">
      <Skeleton className="h-8 w-72" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={<ApplicationsFallback />}>
      <ApplicationsView />
    </Suspense>
  );
}