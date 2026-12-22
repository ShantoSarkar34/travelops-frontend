import { ClientDetailView } from "@/features/clients/components/client-detail-view";

export const metadata = { title: "Client Profile" };

export default async function ClientDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    return <ClientDetailView id={id} />;
}