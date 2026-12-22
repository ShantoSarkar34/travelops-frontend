"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type KeyboardEvent,
    type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

type MenuContextValue = { close: () => void };
const MenuContext = createContext<MenuContextValue | null>(null);

type DropdownMenuProps = {
    trigger: ReactNode;
    triggerLabel?: string;
    triggerClassName?: string;
    align?: "start" | "end";
    side?: "bottom" | "top";
    /** Render the panel in document.body so scroll containers can't clip it. */
    portal?: boolean;
    rootClassName?: string;
    panelClassName?: string;
    children: ReactNode;
};

export function DropdownMenu({
    trigger,
    triggerLabel,
    triggerClassName,
    align = "end",
    side = "bottom",
    portal = false,
    rootClassName,
    panelClassName,
    children,
}: DropdownMenuProps) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState<CSSProperties | null>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const menuId = useId();

    const closeAndFocus = useCallback(() => {
        setOpen(false);
        triggerRef.current?.focus();
    }, []);
    const context = useMemo(() => ({ close: closeAndFocus }), [closeAndFocus]);

    useEffect(() => {
        if (!open) return;

        function onPointerDown(event: PointerEvent) {
            const target = event.target as Node;
            if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return;
            setOpen(false);
        }
        function onKeyDown(event: globalThis.KeyboardEvent) {
            if (event.key === "Escape") setOpen(false);
        }
        function onViewportChange() {
            setOpen(false);
        }

        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        if (portal) {
            window.addEventListener("resize", onViewportChange);
            window.addEventListener("scroll", onViewportChange, true);
        }
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("resize", onViewportChange);
            window.removeEventListener("scroll", onViewportChange, true);
        };
    }, [open, portal]);

    useEffect(() => {
        if (open) {
            panelRef.current
                ?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')
                ?.focus();
        }
    }, [open]);

    function toggle() {
        if (open) {
            setOpen(false);
            return;
        }
        if (portal && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const next: CSSProperties = {};
            if (side === "top") next.bottom = window.innerHeight - rect.top + 8;
            else next.top = rect.bottom + 8;
            if (align === "end") next.right = Math.max(8, window.innerWidth - rect.right);
            else next.left = Math.max(8, rect.left);
            setPosition(next);
        }
        setOpen(true);
    }

    function onPanelKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key === "Escape") {
            event.preventDefault();
            closeAndFocus();
            return;
        }
        const items = Array.from(
            panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
        );
        if (items.length === 0) return;
        const index = items.indexOf(document.activeElement as HTMLElement);
        if (event.key === "ArrowDown") {
            event.preventDefault();
            items[(index + 1) % items.length].focus();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            items[(index - 1 + items.length) % items.length].focus();
        } else if (event.key === "Home") {
            event.preventDefault();
            items[0].focus();
        } else if (event.key === "End") {
            event.preventDefault();
            items[items.length - 1].focus();
        } else if (event.key === "Tab") {
            setOpen(false);
        }
    }

    const panel = open ? (
        <div
            ref={panelRef}
            id={menuId}
            role="menu"
            onKeyDown={onPanelKeyDown}
            style={portal ? (position ?? undefined) : undefined}
            className={cn(
                "min-w-52 max-w-[calc(100vw-2rem)] animate-pop rounded-xl border border-slate-200 bg-white p-1 shadow-lg",
                portal
                    ? "fixed z-50"
                    : cn(
                        "absolute z-40",
                        side === "top" ? "bottom-full mb-2" : "mt-2",
                        align === "end" ? "right-0" : "left-0",
                    ),
                panelClassName,
            )}
        >
            <MenuContext.Provider value={context}>{children}</MenuContext.Provider>
        </div>
    ) : null;

    return (
        <div ref={rootRef} className={cn("relative inline-block", rootClassName)}>
            <button
                ref={triggerRef}
                type="button"
                aria-label={triggerLabel}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? menuId : undefined}
                onClick={toggle}
                className={triggerClassName}
            >
                {trigger}
            </button>
            {portal ? panel && createPortal(panel, document.body) : panel}
        </div>
    );
}

type DropdownItemProps = {
    children: ReactNode;
    icon?: ReactNode;
    onSelect?: () => void;
    tone?: "default" | "danger";
    disabled?: boolean;
};

export function DropdownItem({
    children,
    icon,
    onSelect,
    tone = "default",
    disabled,
}: DropdownItemProps) {
    const context = useContext(MenuContext);
    return (
        <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={disabled}
            onClick={() => {
                onSelect?.();
                context?.close();
            }}
            className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium disabled:opacity-50",
                tone === "danger"
                    ? "text-danger hover:bg-danger-tint focus:bg-danger-tint"
                    : "text-slate-700 hover:bg-slate-100 focus:bg-slate-100",
            )}
        >
            {icon && <span className="shrink-0 text-slate-500">{icon}</span>}
            {children}
        </button>
    );
}

export function DropdownLabel({ children }: { children: ReactNode }) {
    return (
        <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.4px] text-slate-400">
            {children}
        </p>
    );
}

export function DropdownSeparator() {
    return <div role="separator" className="my-1 h-px bg-slate-100" />;
}