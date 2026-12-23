"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { useDocumentsStore } from "@/stores/documents-store";
import { toast } from "@/stores/toast-store";
import type { VaultDocument } from "@/types/document";

const schema = z.object({
    kind: z.enum(["correction", "reject"]),
    note: z.string().trim().min(5, "Explain the issue (at least 5 characters)."),
});
type FormValues = z.infer<typeof schema>;

const options = [
    {
        value: "correction" as const,
        title: "Request correction",
        description: "The client is asked to upload a corrected file. A follow-up task is created.",
    },
    {
        value: "reject" as const,
        title: "Reject document",
        description: "The document is rejected and a replacement is required.",
    },
];

type ReviewModalProps = { doc: VaultDocument; onClose: () => void };

export function ReviewModal({ doc, onClose }: ReviewModalProps) {
    const flag = useDocumentsStore((state) => state.flag);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { kind: "correction", note: "" },
    });

    function onSubmit(values: FormValues) {
        flag(doc.id, values.kind, values.note.trim());
        toast.success(
            values.kind === "correction" ? "Correction requested." : "Document rejected.",
        );
        onClose();
    }

    return (
        <Modal
            open
            onClose={onClose}
            title="Reject / Flag Document"
            description={`${doc.fileName} · ${doc.id}`}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="danger" type="submit" form="review-form">
                        Submit
                    </Button>
                </>
            }
        >
            <form id="review-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <fieldset className="space-y-2">
                    <legend className="mb-1.5 text-xs font-medium text-slate-700">Action</legend>
                    {options.map((option) => (
                        <label
                            key={option.value}
                            className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 has-checked:border-brand has-checked:bg-brand-tint"
                        >
                            <input type="radio" value={option.value} className="mt-1 accent-brand" {...register("kind")} />
                            <span>
                                <span className="block text-[13px] font-medium text-slate-900">{option.title}</span>
                                <span className="block text-xs text-slate-600">{option.description}</span>
                            </span>
                        </label>
                    ))}
                </fieldset>
                <Field label="Reason" htmlFor="review-note" required error={errors.note?.message}>
                    <Textarea
                        id="review-note"
                        invalid={!!errors.note}
                        placeholder="e.g. Page 4 lacks an official bank stamp"
                        {...register("note")}
                    />
                </Field>
            </form>
        </Modal>
    );
}