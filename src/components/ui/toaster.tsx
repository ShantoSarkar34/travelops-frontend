"use client";

import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useToastStore } from "@/stores/toast-store";

const icons = { success: CheckCircle2, info: Info, error: XCircle } as const;
const iconColors = {
    success: "text-emerald-400",
    info: "text-sky-300",
    error: "text-red-400",
} as const;

export function Toaster() {
    const toasts = useToastStore((state) => state.toasts);
    const dismiss = useToastStore((state) => state.dismiss);

    return (
        <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed inset-x-4 bottom-4 z-60 flex flex-col items-center gap-2 md:inset-x-auto md:right-4 md:items-end"
        >
            {toasts.map((item) => {
                const Icon = icons[item.tone];
                return (
                    <div
                        key={item.id}
                        className="pointer-events-auto flex w-full max-w-sm animate-pop items-start gap-2.5 rounded-lg bg-slate-900 px-3 py-2.5 text-[13px] text-white shadow-lg"
                    >
                        <Icon
                            className={`mt-0.5 size-4 shrink-0 ${iconColors[item.tone]}`}
                            aria-hidden="true"
                        />
                        <p className="min-w-0 flex-1">{item.message}</p>
                        <button
                            type="button"
                            aria-label="Dismiss message"
                            onClick={() => dismiss(item.id)}
                            className="rounded p-0.5 text-slate-400 hover:text-white"
                        >
                            <X className="size-3.5" aria-hidden="true" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}