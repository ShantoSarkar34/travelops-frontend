"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { CURRENT_USER_ID, getPrincipal, principals, type Principal } from "@/data/principals";
import {
    accessLevelMeta,
    allPermissions,
    normalizePermissions,
    permissionLabels,
} from "@/lib/document-meta";
import { useDocumentsStore } from "@/stores/documents-store";
import { toast } from "@/stores/toast-store";
import type { AccessLevel, PermissionKey, PermissionMap, VaultDocument } from "@/types/document";

const kindRank: Record<Principal["kind"], number> = { owner: 0, staff: 1, officer: 2 };

type PermissionsModalProps = {
    doc: VaultDocument;
    caseDocumentCount: number;
    onClose: () => void;
};

export function PermissionsModal({ doc, caseDocumentCount, onClose }: PermissionsModalProps) {
    const updateAccess = useDocumentsStore((state) => state.updateAccess);
    const [accessLevel, setAccessLevel] = useState<AccessLevel>(doc.accessLevel);
    const [permissions, setPermissions] = useState<PermissionMap>(() =>
        Object.fromEntries(Object.entries(doc.permissions).map(([id, keys]) => [id, [...keys]])),
    );
    const [applyToCase, setApplyToCase] = useState(false);
    const [addId, setAddId] = useState("");

    const rowIds = Object.keys(permissions)
        .filter((id) => getPrincipal(id))
        .sort((a, b) => kindRank[getPrincipal(a)!.kind] - kindRank[getPrincipal(b)!.kind]);
    const available = principals.filter((principal) => !(principal.id in permissions));
    const officerLosesAccess =
        accessLevel === "restricted" &&
        rowIds.some((id) => getPrincipal(id)?.kind === "officer");

    function toggle(id: string, key: PermissionKey, checked: boolean) {
        setPermissions((current) => {
            const keys = new Set(current[id] ?? []);
            if (checked) keys.add(key);
            else keys.delete(key);
            return { ...current, [id]: allPermissions.filter((item: any) => keys.has(item)) };
        });
    }

    function remove(id: string) {
        setPermissions((current) => {
            const next = { ...current };
            delete next[id];
            return next;
        });
    }

    function addUser() {
        if (!addId) return;
        setPermissions((current) => ({ ...current, [addId]: ["view"] }));
        setAddId("");
    }

    function save() {
        updateAccess(doc.id, {
            accessLevel,
            permissions: normalizePermissions(permissions, accessLevel),
            applyToCase,
        });
        toast.success(
            applyToCase
                ? `Permissions updated on ${caseDocumentCount} documents.`
                : "Permissions updated.",
        );
        onClose();
    }

    return (
        <Modal
            open
            onClose={onClose}
            title="Manage Permissions"
            description={`${doc.fileName} · ${doc.id}`}
            size="xl"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={save}>Save permissions</Button>
                </>
            }
        >
            <div className="space-y-5">
                <Field
                    label="Access level"
                    htmlFor="perm-access"
                    hint={accessLevelMeta[accessLevel].description}
                >
                    <Select
                        id="perm-access"
                        value={accessLevel}
                        onChange={(event) => setAccessLevel(event.target.value as AccessLevel)}
                    >
                        {(Object.keys(accessLevelMeta) as AccessLevel[]).map((level) => (
                            <option key={level} value={level}>
                                {accessLevelMeta[level].label}
                            </option>
                        ))}
                    </Select>
                </Field>

                {officerLosesAccess && (
                    <p role="status" className="rounded-lg bg-chip-amber p-3 text-[13px] leading-5 text-chip-amber-ink">
                        Restricted documents are agency-staff only. Country officers listed below will lose access
                        when you save.
                    </p>
                )}

                <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full min-w-160 border-collapse text-left">
                        <caption className="sr-only">Permissions per user</caption>
                        <thead className="bg-slate-100">
                            <tr className="border-b border-slate-200">
                                <th scope="col" className="px-3 py-2.5 text-xs font-medium text-slate-600">
                                    User
                                </th>
                                {allPermissions.map((key) => (
                                    <th key={key} scope="col" className="px-2 py-2.5 text-center text-xs font-medium text-slate-600">
                                        {permissionLabels[key]}
                                    </th>
                                ))}
                                <th scope="col" className="w-10 px-2 py-2.5">
                                    <span className="sr-only">Remove</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {rowIds.map((id) => {
                                const principal = getPrincipal(id);
                                if (!principal) return null;
                                const isOwner = id === CURRENT_USER_ID;
                                const officerPiiDownload =
                                    principal.kind === "officer" && accessLevel === "view_only_pii";
                                return (
                                    <tr key={id} className="border-t border-slate-200">
                                        <td className="px-3 py-2.5">
                                            <p className="text-[13px] font-medium leading-4.5 text-slate-900">{principal.name}</p>
                                            <p className="text-xs leading-4 text-slate-500">{principal.roleLabel}</p>
                                        </td>
                                        {allPermissions.map((key) => (
                                            <td key={key} className="px-2 py-2.5 text-center">
                                                <Checkbox
                                                    aria-label={`${principal.name}: ${permissionLabels[key]}`}
                                                    checked={isOwner || (permissions[id] ?? []).includes(key)}
                                                    disabled={isOwner || (officerPiiDownload && key === "download")}
                                                    onChange={(event) => toggle(id, key, event.target.checked)}
                                                    className="mx-auto"
                                                />
                                            </td>
                                        ))}
                                        <td className="px-2 py-2.5 text-center">
                                            {!isOwner && (
                                                <button
                                                    type="button"
                                                    aria-label={`Remove ${principal.name}`}
                                                    onClick={() => remove(id)}
                                                    className="grid size-7 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                                                >
                                                    <X className="size-4" aria-hidden="true" />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-slate-500">
                    The agency owner always has full access. View-Only (PII) documents never allow officer downloads.
                </p>

                <div className="flex flex-wrap items-end gap-2">
                    <div className="min-w-0 flex-1 basis-56">
                        <Field label="Add a user" htmlFor="perm-add">
                            <Select id="perm-add" value={addId} onChange={(event) => setAddId(event.target.value)}>
                                <option value="">Select a user</option>
                                {available.map((principal) => (
                                    <option key={principal.id} value={principal.id}>
                                        {principal.name} ({principal.roleLabel})
                                    </option>
                                ))}
                            </Select>
                        </Field>
                    </div>
                    <Button variant="secondary" onClick={addUser} disabled={!addId}>
                        Add user
                    </Button>
                </div>

                {caseDocumentCount > 1 && (
                    <label className="flex items-start gap-2.5 text-[13px] leading-5 text-slate-700">
                        <Checkbox
                            checked={applyToCase}
                            onChange={(event) => setApplyToCase(event.target.checked)}
                            className="mt-0.5"
                        />
                        <span>
                            Apply these settings to all {caseDocumentCount} documents in this case
                        </span>
                    </label>
                )}
            </div>
        </Modal>
    );
}