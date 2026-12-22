"use client";

import { Select } from "@/components/ui/form-controls";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

type PageItem = number | "ellipsis";

function getPageItems(page: number, pageCount: number): PageItem[] {
    const pages = new Set<number>([1, pageCount, page - 1, page, page + 1]);
    if (page <= 2) {
        pages.add(2);
        pages.add(3);
    }
    if (page >= pageCount - 1) {
        pages.add(pageCount - 1);
        pages.add(pageCount - 2);
    }
    const sorted = [...pages].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b);
    const items: PageItem[] = [];
    sorted.forEach((value, index) => {
        if (index > 0) {
            const gap = value - sorted[index - 1];
            if (gap === 2) items.push(value - 1);
            else if (gap > 2) items.push("ellipsis");
        }
        items.push(value);
    });
    return items;
}

const buttonBase =
    "inline-flex h-6 items-center justify-center rounded-lg border px-[11px] text-xs font-semibold leading-[14px] transition-colors disabled:cursor-not-allowed disabled:opacity-50";

type PaginationProps = {
    page: number;
    pageSize: number;
    total: number;
    noun: string;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
    pageSizeOptions?: number[];
};

export function Pagination({
    page,
    pageSize,
    total,
    noun,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = [5, 10, 25],
}: PaginationProps) {
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, total);

    return (
        <div className="flex flex-col gap-3 border-t border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
            <p className="text-[13px] leading-4.5 text-slate-600">
                Showing {formatNumber(start)}–{formatNumber(end)} of {formatNumber(total)} {noun}
            </p>
            <div className="flex flex-wrap items-center gap-3">
                {onPageSizeChange && (
                    <label className="hidden items-center gap-2 text-xs text-slate-600 sm:flex">
                        Rows
                        <span className="w-18">
                            <Select
                                aria-label="Rows per page"
                                value={pageSize}
                                onChange={(event) => onPageSizeChange(Number(event.target.value))}
                                className="h-7 pl-2 pr-7 text-xs"
                            >
                                {pageSizeOptions.map((size) => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </Select>
                        </span>
                    </label>
                )}
                <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1.5">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => onPageChange(page - 1)}
                        className={cn(buttonBase, "border-slate-200 bg-white text-slate-900 hover:bg-slate-50")}
                    >
                        Previous
                    </button>
                    {getPageItems(page, pageCount).map((item, index) =>
                        item === "ellipsis" ? (
                            <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-xs text-slate-500">
                                …
                            </span>
                        ) : (
                            <button
                                key={item}
                                type="button"
                                aria-label={`Page ${item}`}
                                aria-current={item === page ? "page" : undefined}
                                onClick={() => onPageChange(item)}
                                className={cn(
                                    buttonBase,
                                    "min-w-6 px-2",
                                    item === page
                                        ? "border-brand bg-brand text-white"
                                        : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50",
                                )}
                            >
                                {item}
                            </button>
                        ),
                    )}
                    <button
                        type="button"
                        disabled={page >= pageCount}
                        onClick={() => onPageChange(page + 1)}
                        className={cn(buttonBase, "border-slate-200 bg-white text-slate-900 hover:bg-slate-50")}
                    >
                        Next
                    </button>
                </nav>
            </div>
        </div>
    );
}