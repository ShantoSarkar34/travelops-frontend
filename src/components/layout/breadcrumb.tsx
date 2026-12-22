"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { buildBreadcrumbs } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Breadcrumb() {
    const pathname = usePathname();
    const crumbs = buildBreadcrumbs(pathname);

    return (
        <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex flex-wrap items-center gap-1.25">
                {crumbs.map((crumb: any, index: any) => {
                    const last = index === crumbs.length - 1;
                    return (
                        <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.25">
                            {crumb.href && !last ? (
                                <Link
                                    href={crumb.href}
                                    className="text-xs font-medium tracking-[0.1px] text-slate-600 hover:text-slate-900"
                                >
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span
                                    aria-current={last ? "page" : undefined}
                                    className={cn(
                                        last
                                            ? "text-[13px] font-semibold text-slate-900"
                                            : "text-xs font-medium tracking-[0.1px] text-slate-600",
                                    )}
                                >
                                    {crumb.label}
                                </span>
                            )}
                            {!last && (
                                <ChevronRight className="size-3.5 text-slate-400" aria-hidden="true" />
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}