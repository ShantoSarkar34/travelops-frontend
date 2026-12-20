"use client";

import { Search, X } from "lucide-react";
import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type"> & {
    value: string;
    onValueChange: (value: string) => void;
    shortcutHint?: string;
    wrapperClassName?: string;
};

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
    function SearchInput(
        { value, onValueChange, shortcutHint, wrapperClassName, className, placeholder = "Search...", ...props },
        ref,
    ) {
        return (
            <div className={cn("relative w-full", wrapperClassName)}>
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-500"
                />
                <input
                    ref={ref}
                    type="search"
                    value={value}
                    placeholder={placeholder}
                    onChange={(event) => onValueChange(event.target.value)}
                    className={cn(
                        "h-8 w-full rounded border border-slate-200 bg-slate-100 pl-8 text-xs text-slate-900 placeholder:text-slate-500",
                        "[&::-webkit-search-cancel-button]:hidden",
                        shortcutHint || value ? "pr-12" : "pr-3",
                        className,
                    )}
                    {...props}
                />
                {value ? (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => onValueChange("")}
                        className="absolute right-2 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded text-slate-500 hover:bg-slate-200"
                    >
                        <X className="size-3.5" aria-hidden="true" />
                    </button>
                ) : shortcutHint ? (
                    <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-xs text-slate-500">
                        {shortcutHint}
                    </kbd>
                ) : null}
            </div>
        );
    },
);