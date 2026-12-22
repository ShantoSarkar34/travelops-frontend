import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type TableScrollProps = {
    children: ReactNode;
    /** Tailwind classes for the <table>, usually a min width such as "min-w-[758px]". */
    tableClassName?: string;
    className?: string;
};

/** Horizontally scrolling table with the "scroll sideways" hint shown on mobile only. */
export function TableScroll({ children, tableClassName, className }: TableScrollProps) {
    return (
        <div className={className}>
            <p className="bg-hint px-3 py-2 text-[11px] text-hint-ink md:hidden">
                Scroll sideways to see more columns &nbsp;→
            </p>
            <div className="overflow-x-auto">
                <table className={cn("w-full border-collapse text-left", tableClassName)}>{children}</table>
            </div>
        </div>
    );
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
    return (
        <th
            scope="col"
            className={cn(
                "px-3 py-2.5 text-xs font-medium leading-4 tracking-[0.1px] text-slate-600",
                className,
            )}
            {...props}
        />
    );
}

export function Td({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
    return (
        <td
            className={cn("px-3 py-3 align-middle text-[13px] leading-4.5 text-slate-900", className)}
            {...props}
        />
    );
}