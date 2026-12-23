"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { countryOfficers, getOfficer } from "@/data/people";
import { useApplicationsStore } from "@/stores/applications-store";
import { toast } from "@/stores/toast-store";
import type { Application } from "@/types/application";

type AssignOfficerModalProps = { application: Application; onClose: () => void };

export function AssignOfficerModal({ application, onClose }: AssignOfficerModalProps) {
  const assignOfficer = useApplicationsStore((state) => state.assignOfficer);
  const [officerId, setOfficerId] = useState(application.officerId);

  function submit() {
    if (officerId === application.officerId) {
      toast.info("That officer is already assigned to this case.");
    } else {
      assignOfficer(application.id, officerId);
      toast.success(`${getOfficer(officerId).name} now has access to ${application.id} only.`);
    }
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Assign Country Officer"
      description={`${application.id} · ${application.clientName}`}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Assign officer</Button>
        </>
      }
    >
      <Field
        label="Country officer"
        htmlFor="assign-officer"
        hint="Access is limited to this application. It does not extend to other cases in the same country."
      >
        <Select id="assign-officer" value={officerId} onChange={(event) => setOfficerId(event.target.value)}>
          {countryOfficers.map((officer) => (
            <option key={officer.id} value={officer.id}>
              {officer.name} — {officer.country}
            </option>
          ))}
        </Select>
      </Field>
    </Modal>
  );
}