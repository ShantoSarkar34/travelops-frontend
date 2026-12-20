import { AlertTriangle, Inbox, Lock, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type StateMessageProps = {
    icon: LucideIcon;
    iconClassName: string;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
};

function StateMessage({
    icon: Icon,
    iconClassName,
    title,
    description,
    action,
    className,
}: StateMessageProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center px-4 py-10 text-center",
                className,
            )}
        >
            <span className={cn("grid size-11 place-items-center rounded-full", iconClassName)}>
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
            {description && (
                <p className="mt-1 max-w-sm text-[13px] text-slate-500">{description}</p>
            )}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}

type StateProps = Omit<StateMessageProps, "icon" | "iconClassName">;

export function EmptyState(props: StateProps) {
    return <StateMessage icon={Inbox} iconClassName="bg-slate-100 text-slate-500" {...props} />;
}

export function RestrictedState(props: StateProps) {
    return <StateMessage icon={Lock} iconClassName="bg-warning-tint text-warning" {...props} />;
}

export function ErrorState(props: StateProps) {
    return (
        <StateMessage icon={AlertTriangle} iconClassName="bg-danger-tint text-danger" {...props} />
    );
}

export function Skeleton({ className }: { className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={cn("animate-pulse rounded bg-slate-200", className)}
        />
    );
}