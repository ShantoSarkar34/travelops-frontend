import { differenceInCalendarDays, format, parseISO } from "date-fns";
import Link from "next/link";
import { PanelLink } from "@/components/shared/panel";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { EmptyState } from "@/components/ui/state-message";
import { REFERENCE_DATE } from "@/data/dashboard";
import { cn } from "@/lib/utils";
import type { DeadlineRow } from "@/types/dashboard";

function dueTone(due: string): string {
    const days = differenceInCalendarDays(parseISO(due), parseISO(REFERENCE_DATE));
    if (days <= 2) return "text-danger";
    if (days <= 3) return "text-warning";
    return "text-slate-600";
}

export function DeadlinesCard({
    rows,
    className,
}: {
    rows: DeadlineRow[];
    className?: string;
}) {
    return (
        <Card
            role="region"
            aria-labelledby="deadlines-title"
            className={cn("flex flex-col overflow-hidden", className)}
        >
            <div className="flex items-center gap-4 border-b border-slate-200 p-4 pb-4.25">
                <div className="min-w-0 flex-1">
                    <h2 id="deadlines-title" className="text-[15px] font-semibold leading-5.5 text-slate-900">
                        Upcoming Deadlines
                    </h2>
                    <p className="text-[13px] leading-4.5 text-slate-600">
                        Cases requiring submission or officer action within 7 days
                    </p>
                </div>
                <PanelLink href="/applications">View all</PanelLink>
            </div>

            {rows.length === 0 ? (
                <EmptyState
                    title="No upcoming deadlines"
                    description="Nothing needs submission or officer action in the next 7 days."
                />
            ) : (
                <>
                    <p className="bg-hint px-3 py-2 text-[11px] text-hint-ink md:hidden">
                        Scroll sideways to see more columns &nbsp;→
                    </p>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-135 border-collapse text-left">
                            <caption className="sr-only">Upcoming application deadlines</caption>
                            <thead className="bg-slate-100">
                                <tr className="border-b border-slate-200">
                                    {["App ID", "Client", "Country", "Due", "Status"].map((heading) => (
                                        <th
                                            key={heading}
                                            scope="col"
                                            className="whitespace-nowrap px-4 py-2.5 text-xs font-medium leading-4 tracking-[0.1px] text-slate-600"
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row) => {
                                    const dueDate = parseISO(row.due);
                                    return (
                                        <tr key={row.id} className="border-t border-slate-200 first:border-t-0">
                                            <td className="whitespace-nowrap px-4 py-3.5">
                                                <Link
                                                    href={`/applications?id=${row.id}`}
                                                    className="font-mono text-xs leading-4 text-brand hover:underline"
                                                >
                                                    {row.id}
                                                </Link>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5 text-[13px] font-medium leading-4.5 text-slate-900">
                                                {row.client}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5 text-[13px] leading-4.5 text-slate-600">
                                                {row.country}
                                            </td>
                                            <td
                                                className={cn(
                                                    "whitespace-nowrap px-4 py-3.5 font-mono text-xs leading-4",
                                                    dueTone(row.due),
                                                )}
                                            >
                                                <time dateTime={row.due}>{format(dueDate, "dd MMM")}</time>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3.5">
                                                <Pill tone={row.status.tone}>{row.status.label}</Pill>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </Card>
    );
}