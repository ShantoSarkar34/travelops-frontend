import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/state-message";

const sections: Record<string, { title: string; description: string }> = {
    leads: {
        title: "Leads",
        description: "Lead tracking isn't one of the 10 required areas, so it isn't built here.",
    },
    contacts: {
        title: "Contacts",
        description: "A separate contacts book isn't part of this build. Client contact details live on each client profile.",
    },
    bookings: {
        title: "Bookings",
        description: "TravelOps is an operations CRM, not a booking site, so flights and hotels are out of scope.",
    },
    workspaces: {
        title: "Workspaces",
        description: "Workspace management isn't part of this build. Use the agency switcher in the sidebar.",
    },
    projects: {
        title: "Projects",
        description: "Project planning isn't part of this build. See Tasks for the board and list views.",
    },
    calendar: {
        title: "Calendar",
        description: "A calendar view isn't part of this build. Upcoming deadlines are on the dashboard.",
    },
    reports: {
        title: "Reports & Analytics",
        description: "Detailed reporting isn't part of this build. The dashboard shows the key analytics.",
    },
    settings: {
        title: "Agency Settings",
        description: "Agency settings aren't part of this build. See Roles & Permissions for access control.",
    },
};

export default async function MoreSectionPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const section = sections[slug];
    if (!section) notFound();

    return (
        <section className="mx-auto w-full max-w-3xl px-4 py-6 md:px-6 lg:py-10">
            <Card>
                <EmptyState
                    title={`${section.title} isn't included in this build`}
                    description={section.description}
                    action={
                        <Link
                            href="/dashboard"
                            className="inline-flex h-8 items-center rounded-lg bg-brand px-3.5 text-[13px] font-medium text-white hover:bg-brand-strong"
                        >
                            Back to dashboard
                        </Link>
                    }
                />
            </Card>
        </section>
    );
}