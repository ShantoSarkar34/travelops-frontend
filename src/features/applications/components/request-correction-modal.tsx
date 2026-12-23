"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Select, Textarea } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { useApplicationsStore } from "@/stores/applications-store";
import { toast } from "@/stores/toast-store";
import type { Application } from "@/types/application";

const schema = z.object({
    itemId: z.string().min(1, "Select a document."),
    note: z.string().trim().min(5, "Describe what needs to be corrected (at least 5 characters)."),
});
type FormValues = z.infer<typeof schema>;

type RequestCorrectionModalProps = {
    application: Application;
    initialItemId?: string;
    onClose: () => void;
};

export function RequestCorrectionModal({
    application,
    initialItemId,
    onClose,
}: RequestCorrectionModalProps) {
    const requestCorrection = useApplicationsStore((state) => state.requestCorrection);
    const defaultItem =
        initialItemId ??
        application.checklist.find((item) => item.status !== "verified")?.id ??
        application.checklist[0]?.id ??
        "";

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { itemId: defaultItem, note: "" },
    });

    function onSubmit(values: FormValues) {
        requestCorrection(application.id, values.itemId, values.note.trim());
        toast.success("Correction requested. A follow-up task was added.");
        onClose();
    }

    return (
        <Modal
            open
            onClose={onClose}
            title="Request Document Correction"
            description={`${application.id} · ${application.clientName}`}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="correction-form">
                        Send request
                    </Button>
                </>
            }
        >
            <form id="correction-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Field label="Document" htmlFor="correction-item" required error={errors.itemId?.message}>
                    <Select id="correction-item" invalid={!!errors.itemId} {...register("itemId")}>
                        {application.checklist.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.name}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="What needs to be corrected?" htmlFor="correction-note" required error={errors.note?.message}>
                    <Textarea
                        id="correction-note"
                        invalid={!!errors.note}
                        placeholder="e.g. Missing official bank stamp on page 4"
                        {...register("note")}
                    />
                </Field>
            </form>
        </Modal>
    );
}