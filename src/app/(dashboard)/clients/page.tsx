import { Suspense } from "react";
import { Skeleton } from "@/components/ui/state-message";
import { ClientsView } from "@/features/clients/components/clients-view";

export const metadata = { title: "Clients" };

function ClientsFallback() {
  return (
    <div className="mx-auto w-full max-w-[1680px] space-y-4 px-4 py-5 md:px-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function ClientsPage() {
  return (
    <Suspense fallback={<ClientsFallback />}>
      <ClientsView />
    </Suspense>
  );
}