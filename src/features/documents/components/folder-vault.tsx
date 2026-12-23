"use client";

import { Building2, Folder, FolderOpen, Lock, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { documentCategories } from "@/lib/document-meta";
import { cn } from "@/lib/utils";
import type { DocumentCategory } from "@/types/document";
import type { VaultCountryNode } from "../lib/vault-tree";

type FolderVaultProps = {
    agencyName: string;
    tree: VaultCountryNode[];
    expanded: ReadonlySet<string>;
    activeAppId: string;
    onToggle: (key: string) => void;
    onSelectApp: (id: string) => void;
    category: DocumentCategory | null;
    onCategory: (category: DocumentCategory | null) => void;
    className?: string;
};

const rowBase =
    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] leading-[18px] text-slate-900 hover:bg-slate-50";

export function FolderVault({
    agencyName,
    tree,
    expanded,
    activeAppId,
    onToggle,
    onSelectApp,
    category,
    onCategory,
    className,
}: FolderVaultProps) {
    return (
        <Card role="region" aria-label="Folder vault" className={cn("p-4", className)}>
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold leading-5.5 text-slate-900">Folder Vault</h2>
                <span className="inline-flex items-center gap-1 rounded-lg border border-chip-blue bg-brand-tint px-2 py-0.5 text-xs font-medium text-brand">
                    <Lock className="size-3" aria-hidden="true" />
                    Private
                </span>
            </div>

            <div className="mt-3">
                <p className="flex items-center gap-2.5 px-2.5 py-2 text-[13px] font-medium leading-4.5 text-slate-900">
                    <Building2 className="size-4 text-slate-600" aria-hidden="true" />
                    {agencyName}
                </p>
                <ul className="ml-3 space-y-0.5">
                    {tree.map((country) => {
                        const open = expanded.has(country.key);
                        const containsActive = country.clients.some((client) => client.apps.includes(activeAppId));
                        return (
                            <li key={country.key}>
                                <button
                                    type="button"
                                    aria-expanded={open}
                                    onClick={() => onToggle(country.key)}
                                    className={cn(rowBase, containsActive && "bg-slate-100")}
                                >
                                    {open ? (
                                        <FolderOpen className="size-4 text-slate-600" aria-hidden="true" />
                                    ) : (
                                        <Folder className="size-4 text-slate-600" aria-hidden="true" />
                                    )}
                                    {country.name} ({country.cases})
                                </button>
                                {open && (
                                    <ul className="ml-3.5 mt-0.5 space-y-0.5">
                                        {country.clients.length === 0 && (
                                            <li className="px-2.5 py-1.5 text-xs text-slate-500">
                                                No clients in the vault yet
                                            </li>
                                        )}
                                        {country.clients.map((client) => {
                                            const clientOpen = expanded.has(client.key);
                                            return (
                                                <li key={client.key}>
                                                    <button
                                                        type="button"
                                                        aria-expanded={clientOpen}
                                                        onClick={() => onToggle(client.key)}
                                                        className={rowBase}
                                                    >
                                                        <User className="size-4 text-slate-600" aria-hidden="true" />
                                                        {client.name}
                                                    </button>
                                                    {clientOpen && (
                                                        <ul className="ml-3.5 mt-0.5 space-y-0.5">
                                                            {client.apps.map((appId) => {
                                                                const active = appId === activeAppId;
                                                                return (
                                                                    <li key={appId}>
                                                                        <button
                                                                            type="button"
                                                                            aria-current={active ? "true" : undefined}
                                                                            onClick={() => onSelectApp(appId)}
                                                                            className={cn(
                                                                                rowBase,
                                                                                "font-mono text-xs leading-4",
                                                                                active
                                                                                    ? "bg-chip-blue text-brand hover:bg-chip-blue"
                                                                                    : "text-slate-600",
                                                                            )}
                                                                        >
                                                                            <Folder
                                                                                className={cn("size-4", active ? "text-brand" : "text-slate-600")}
                                                                                aria-hidden="true"
                                                                            />
                                                                            {appId}
                                                                        </button>
                                                                    </li>
                                                                );
                                                            })}
                                                        </ul>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4">
                <h3 className="text-xs font-semibold uppercase leading-3.5 tracking-[0.4px] text-slate-600">
                    Categories
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                    {documentCategories.map((item: any) => {
                        const active = category === item;
                        return (
                            <button
                                key={item}
                                type="button"
                                aria-pressed={active}
                                onClick={() => onCategory(active ? null : item)}
                                className={cn(
                                    "rounded-lg px-2.5 py-1 text-xs font-medium tracking-[0.1px] transition-colors",
                                    active
                                        ? "bg-brand text-white"
                                        : "bg-slate-100 text-slate-900 hover:bg-slate-200",
                                )}
                            >
                                {item}
                            </button>
                        );
                    })}
                </div>
            </div>
        </Card>
    );
}