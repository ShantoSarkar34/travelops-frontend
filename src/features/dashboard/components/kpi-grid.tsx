import {
    AlertTriangle,
    CheckCircle2,
    ClipboardClock,
    ClipboardList,
    Users,
    XCircle,
    type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Kpi, KpiIconKey, KpiNoteTone } from "@/types/dashboard";

const icons: Record<KpiIconKey, { icon: LucideIcon; className: string }> = {
    clients: { icon: Users, className: "text-slate-500" },
    applications: { icon: ClipboardList, className: "text-brand-soft" },
    documents: { icon: ClipboardClock, className: "text-warning" },
    approved: { icon: CheckCircle2, className: "text-success" },
    rejected: { icon: XCircle, className: "text-danger" },
    overdue: { icon: AlertTriangle, className: "text-danger" },
};

const noteTones: Record<KpiNoteTone, string> = {
    success: "text-success",
    brand: "text-brand-soft",
    warning: "text-warning",
    neutral: "text-slate-600",
    danger: "text-danger",
};

function KpiCard({ item }: { item: Kpi }) {
    const { icon: Icon, className: iconClass } = icons[item.icon];
    return (
        <Link href={item.href} className="group block h-full rounded-card">
            <Card className="flex h-full flex-col gap-2 p-4.25 transition-colors group-hover:border-slate-300">
                <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-medium leading-4 tracking-[0.1px] text-slate-600">
                        {item.label}
                    </p>
                    <Icon className={cn("size-4.5 shrink-0", iconClass)} aria-hidden="true" />
                </div>
                <div className="flex items-center justify-between gap-4">
                    <p
                        className={cn(
                            "font-display text-2xl leading-8 tracking-[-0.25px]",
                            item.valueTone === "danger" ? "text-danger" : "text-slate-900",
                        )}
                    >
                        {item.value}
                    </p>
                    <p
                        className={cn(
                            "min-w-0 text-right text-[11px] font-semibold leading-3.5 tracking-[0.4px]",
                            noteTones[item.noteTone],
                        )}
                    >
                        {item.note}
                    </p>
                </div>
            </Card>
        </Link>
    );
}

export function KpiGrid({ items }: { items: Kpi[] }) {
    return (
        <section aria-label="Key performance metrics">
            <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 min-[1360px]:grid-cols-6">
                {items.map((item) => (
                    <li key={item.id} className="min-w-0">
                        <KpiCard item={item} />
                    </li>
                ))}
            </ul>
        </section>
    );
}