import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type PillTone = "amber" | "blue" | "green" | "neutral" | "red";

const toneClasses: Record<PillTone, string> = {
    amber: "bg-chip-amber text-chip-amber-ink",
    blue: "bg-chip-blue text-chip-blue-ink",
    green: "bg-chip-green text-chip-green-ink",
    neutral: "bg-slate-100 text-slate-900",
    red: "bg-danger-tint text-danger",
};

type PillProps = HTMLAttributes<HTMLSpanElement> & {
    tone?: PillTone;
    /** "count" = monospace number chip, "status" = semibold label chip. */
    variant?: "count" | "status";
};

export function Pill({
    tone = "neutral",
    variant = "status",
    className,
    ...props
}: PillProps) {
    return (
        <span
            className={cn(
                "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5",
                variant === "count"
                    ? "font-mono text-xs leading-4"
                    : "text-[11px] font-semibold leading-3.5 tracking-[0.4px]",
                toneClasses[tone],
                className,
            )}
            {...props}
        />
    );
}