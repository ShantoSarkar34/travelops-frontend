import { cn } from "@/lib/utils";

const palette = [
    "bg-brand-soft",
    "bg-emerald-700",
    "bg-violet-700",
    "bg-amber-700",
    "bg-rose-700",
    "bg-cyan-700",
];

const sizeClasses = {
    sm: "size-6 text-[10px]",
    md: "size-8 text-xs",
    lg: "size-11 text-base",
} as const;

export function getInitials(name: string): string {
    const parts = name.replace(/^(Dr\.?|Mr\.?|Ms\.?)\s+/i, "").trim().split(/\s+/);
    const first = parts[0]?.[0] ?? "";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
}

function colorFor(name: string): string {
    let hash = 0;
    for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return palette[hash % palette.length];
}

type AvatarProps = {
    name: string;
    size?: keyof typeof sizeClasses;
    className?: string;
};

export function Avatar({ name, size = "md", className }: AvatarProps) {
    return (
        <span
            role="img"
            aria-label={name}
            className={cn(
                "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white",
                colorFor(name),
                sizeClasses[size],
                className,
            )}
        >
            {getInitials(name)}
        </span>
    );
}