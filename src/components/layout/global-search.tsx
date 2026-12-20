"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { SearchInput } from "@/components/ui/search-input";
import { searchRecords, type SearchRecord } from "@/data/search-index";
import { useDismiss } from "@/hooks/use-dismiss";
import { flatNavItems } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function GlobalSearch() {
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listId = useId();

    const close = useCallback(() => setOpen(false), []);
    useDismiss(rootRef, open, close);

    const results = useMemo<SearchRecord[]>(() => {
        const q = query.trim().toLowerCase();
        if (!q) return [];
        const pages: SearchRecord[] = flatNavItems()
            .filter(({ item }) => !item.alias)
            .map(({ group, item }) => ({
                id: `page-${item.id}`,
                label: item.label,
                hint: `Page · ${group.label}`,
                href: item.href,
            }));
        return [...searchRecords, ...pages]
            .filter(
                (record) =>
                    record.label.toLowerCase().includes(q) ||
                    record.hint.toLowerCase().includes(q),
            )
            .slice(0, 6);
    }, [query]);

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                inputRef.current?.focus();
            }
        }
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);

    function go(record: SearchRecord) {
        router.push(record.href);
        setQuery("");
        setOpen(false);
        inputRef.current?.blur();
    }

    const showPanel = open && query.trim().length > 0;

    return (
        <div ref={rootRef} className="relative w-64 md:w-44 lg:w-64 xl:w-80">
            <SearchInput
                ref={inputRef}
                value={query}
                onValueChange={(value) => {
                    setQuery(value);
                    setActiveIndex(0);
                    setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setOpen(true);
                        setActiveIndex((index) => Math.min(index + 1, results.length - 1));
                    } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        setActiveIndex((index) => Math.max(index - 1, 0));
                    } else if (event.key === "Enter" && results[activeIndex]) {
                        event.preventDefault();
                        go(results[activeIndex]);
                    }
                }}
                placeholder="Search clients, APP-ID, docs..."
                shortcutHint="⌘K"
                role="combobox"
                aria-label="Global search"
                aria-autocomplete="list"
                aria-expanded={showPanel && results.length > 0}
                aria-controls={listId}
                aria-activedescendant={
                    showPanel && results.length > 0 ? `${listId}-${activeIndex}` : undefined
                }
            />
            {showPanel && (
                <div className="absolute left-0 top-full z-40 mt-1.5 w-72 max-w-[calc(100vw-2rem)] animate-pop rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                    {results.length > 0 ? (
                        <ul id={listId} role="listbox" aria-label="Search results">
                            {results.map((record, index) => (
                                <li
                                    key={record.id}
                                    id={`${listId}-${index}`}
                                    role="option"
                                    aria-selected={index === activeIndex}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => go(record)}
                                    className={cn(
                                        "cursor-pointer rounded-lg px-2.5 py-2",
                                        index === activeIndex && "bg-slate-100",
                                    )}
                                >
                                    <p className="truncate text-[13px] font-medium text-slate-900">
                                        {record.label}
                                    </p>
                                    <p className="truncate text-xs text-slate-500">{record.hint}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p id={listId} className="px-3 py-4 text-center text-[13px] text-slate-500">
                            No results for &ldquo;{query.trim()}&rdquo;
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}