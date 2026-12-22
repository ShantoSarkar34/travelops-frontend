"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { staffMembers } from "@/data/people";

type ReassignStaffModalProps = {
    /** Client ids to reassign, or null when closed. */
    ids: string[] | null;
    onClose: () => void;
    onConfirm: (ids: string[], staffId: string) => void;
};

export function ReassignStaffModal({ ids, onClose, onConfirm }: ReassignStaffModalProps) {
    const [staffId, setStaffId] = useState(staffMembers[0].id);
    const count = ids?.length ?? 0;

    return (
        <Modal
            open={ids !== null}
            onClose={onClose}
            title="Reassign Staff"
            description={`Choose the specialist who will manage ${count === 1 ? "this client" : `these ${count} clients`}.`}
            size="sm"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={() => ids && onConfirm(ids, staffId)}>Reassign</Button>
                </>
            }
        >
            <Field label="Assigned staff" htmlFor="reassign-staff">
                <Select id="reassign-staff" value={staffId} onChange={(event) => setStaffId(event.target.value)}>
                    {staffMembers.map((member) => (
                        <option key={member.id} value={member.id}>
                            {member.name}
                        </option>
                    ))}
                </Select>
            </Field>
        </Modal>
    );
}