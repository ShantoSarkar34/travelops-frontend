"use client";

import { ArrowRightLeft, LogOut, MoreVertical, UserCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import {
    DropdownItem,
    DropdownMenu,
    DropdownSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast } from "@/stores/toast-store";

type UserCardProps = { variant?: "full" | "rail" };

export function UserCard({ variant = "full" }: UserCardProps) {
    const router = useRouter();
    const rail = variant === "rail";

    return (
        <DropdownMenu
            side="top"
            align={rail ? "start" : "end"}
            rootClassName="block w-full"
            triggerLabel="Account menu"
            triggerClassName={cn(
                "flex w-full items-center gap-3 text-left hover:bg-shell-line/60",
                rail ? "justify-center p-3" : "px-5 py-3.5",
            )}
            trigger={
                <>
                    <Avatar name="Elena Vance" className="bg-brand-soft" />
                    {!rail && (
                        <>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13px] font-semibold leading-4.5 text-slate-50">
                                    Elena Vance
                                </span>
                                <span className="block truncate text-[11px] leading-3.5 text-slate-400">
                                    elena@meridianglobal.io
                                </span>
                            </span>
                            <MoreVertical className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                        </>
                    )}
                </>
            }
        >
            <DropdownItem
                icon={<UserCircle className="size-4" aria-hidden="true" />}
                onSelect={() => toast.info("Profile editing isn't part of this build.")}
            >
                My profile
            </DropdownItem>
            <DropdownItem
                icon={<ArrowRightLeft className="size-4" aria-hidden="true" />}
                onSelect={() => router.push("/officer")}
            >
                Switch to Country Officer view
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem
                tone="danger"
                icon={<LogOut className="size-4" aria-hidden="true" />}
                onSelect={() => toast.info("Sign-out is simulated. This build has no authentication.")}
            >
                Sign out
            </DropdownItem>
        </DropdownMenu>
    );
}