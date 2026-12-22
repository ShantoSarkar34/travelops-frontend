"use client";

import { Check, ChevronDown } from "lucide-react";
import { DropdownItem, DropdownMenu } from "@/components/ui/dropdown-menu";

export type FilterOption<T extends string> = { value: T; label: string };

type FilterMenuProps<T extends string> = {
    label: string;
    value: T;
    options: FilterOption<T>[];
    onChange: (value: T) => void;
};

/** A filter chip that opens a menu of options, e.g. "Status: Active". */
export function FilterMenu<T extends string>({
    label,
    value,
    options,
    onChange,
}: FilterMenuProps<T>) {
    const current = options.find((option) => option.value === value);
    return (
        <DropdownMenu
            align="start"
            panelClassName="w-56"
            triggerLabel={`${label}: ${current?.label ?? ""}`}
            triggerClassName="inline-flex h-[30px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white pl-[11px] pr-2 text-xs font-medium tracking-[0.1px] text-slate-900 hover:bg-slate-50"
            trigger={
                <>
                    <span>
                        {label}: {current?.label}
                    </span>
                    <ChevronDown className="size-4.5 text-slate-500" aria-hidden="true" />
                </>
            }
        >
            {options.map((option) => (
                <DropdownItem
                    key={option.value}
                    icon={
                        option.value === value ? (
                            <Check className="size-4" aria-hidden="true" />
                        ) : (
                            <span className="block size-4" />
                        )
                    }
                    onSelect={() => onChange(option.value)}
                >
                    {option.label}
                </DropdownItem>
            ))}
        </DropdownMenu>
    );
}