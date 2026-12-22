import Image from "next/image";
import logo from "../../../public/logo.png"

export function Brand({ compact = false }: { compact?: boolean }) {
    return (
        <span className="flex items-center gap-1.5">
            <span className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand">
                    <Image src={logo} alt="Logo" height={17} width={17} loading="lazy" />
                </span>
                {!compact && (
                    <span className="font-display text-lg leading-6 tracking-[-0.45px] text-slate-50">
                        TravelOps
                    </span>
                )}
            </span>
            {!compact && (
                <span className="rounded bg-shell-line px-1.5 py-0.5 font-mono text-xs leading-4 text-slate-400">
                    ENT
                </span>
            )}
        </span>
    );
}