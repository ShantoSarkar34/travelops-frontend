import { cn } from "@/lib/utils";

const toneClasses = {
    brand: "bg-brand-soft",
    success: "bg-success",
    danger: "bg-danger",
    warning: "bg-warning",
} as const;

type ProgressBarProps = {
    value: number;
    max?: number;
    tone?: keyof typeof toneClasses;
    label: string;
    className?: string;
};

export function ProgressBar({
    value,
    max = 100,
    tone = "brand",
    label,
    className,
}: ProgressBarProps) {
    const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={value}
            className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-200", className)}
        >
            <div
                className={cn("h-full rounded-full transition-[width]", toneClasses[tone])}
                style={{ width: `${percent}%` }}
            />
        </div>
    );
}