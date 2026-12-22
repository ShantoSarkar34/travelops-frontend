import Link from "next/link";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type PanelProps = {
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
};

/** Dashboard card: 21px padding, title + description header, optional action. */
export function Panel({ title, description, action, children, className }: PanelProps) {
    const headingId = useId();
    return (
        <Card
            role="region"
            aria-labelledby={headingId}
            className={cn("flex flex-col gap-4 p-5.25", className)}
        >
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <h2 id={headingId} className="text-[15px] font-semibold leading-5.5 text-slate-900">
                        {title}
                    </h2>
                    {description && (
                        <p className="text-[13px] leading-4.5 text-slate-600">{description}</p>
                    )}
                </div>
                {action}
            </div>
            {children}
        </Card>
    );
}

export function PanelLink({ className, ...props }: ComponentProps<typeof Link>) {
    return (
        <Link
            className={cn(
                "shrink-0 text-xs font-medium leading-4 tracking-[0.1px] text-brand hover:underline",
                className,
            )}
            {...props}
        />
    );
}