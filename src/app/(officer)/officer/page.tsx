import Link from "next/link";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata = { title: "Officer Portal" };

export default function OfficerPortalPage() {
  return (
    <>
      <div className="bg-shell-900 px-4 py-3 text-sm text-white">
        <Link href="/dashboard" className="underline underline-offset-4">
          Back to agency dashboard
        </Link>
      </div>
      <PlaceholderPage
        title="Country Officer Portal"
        description="Role-scoped workspace showing only explicitly assigned applications."
        phase="Phase 5"
      />
    </>
  );
}