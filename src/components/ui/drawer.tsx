"use client";

import { X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useIsClient } from "@/hooks/use-is-client";
import { useOverlay } from "@/hooks/use-overlay";
import { cn } from "@/lib/utils";
import { IconButton } from "./button";

const widthClasses = {
    md: "md:max-w-md",
    lg: "md:max-w-xl",
} as const;

type DrawerProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    eyebrow?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    width?: keyof typeof widthClasses;
};

/** Right-side panel. Full-screen on mobile, a side panel from 768px up. */
export function Drawer({
    open,
    onClose,
    title,
    eyebrow,
    children,
    footer,
    width = "md",
}: DrawerProps) {
    const mounted = useIsClient();
    const panelRef = useRef<HTMLDivElement>(null);
    const titleId = useId();

    useOverlay(open && mounted, onClose, panelRef);

    if (!open || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-50">
            <div
                aria-hidden="true"
                onClick={onClose}
                className="absolute inset-0 animate-fade bg-slate-900/50"
            />
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                tabIndex={-1}
                className={cn(
                    "absolute inset-y-0 right-0 flex w-full animate-drawer flex-col bg-white shadow-xl",
                    widthClasses[width],
                )}
            >
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-4 md:px-5">
                    <div className="min-w-0 space-y-1.5">
                        {eyebrow && <div className="flex flex-wrap gap-2">{eyebrow}</div>}
                        <h2 id={titleId} className="text-base font-semibold text-slate-900">
                            {title}
                        </h2>
                    </div>
                    <IconButton label="Close panel" variant="ghost" size="sm" onClick={onClose}>
                        <X className="size-4" aria-hidden="true" />
                    </IconButton>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto p-4 md:px-5">{children}</div>
                {footer && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 p-4 md:px-5">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body,
    );
}