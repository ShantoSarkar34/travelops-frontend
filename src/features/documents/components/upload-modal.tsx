"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { parseISO } from "date-fns";
import { UploadCloud } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { REFERENCE_DATE } from "@/data/dashboard";
import { accessLevelMeta, documentCategories } from "@/lib/document-meta";
import { cn } from "@/lib/utils";
import { useDocumentsStore } from "@/stores/documents-store";
import { toast } from "@/stores/toast-store";
import type {
    AccessLevel,
    DocumentCategory,
    DocumentFileType,
    VaultDocument,
} from "@/types/document";

const MAX_BYTES = 10 * 1024 * 1024;

function fileTypeFor(name: string): DocumentFileType | null {
    const extension = name.split(".").pop()?.toLowerCase();
    if (extension === "pdf") return "pdf";
    if (extension === "docx") return "docx";
    if (extension === "jpg" || extension === "jpeg" || extension === "png") return "image";
    return null;
}

function sizeLabel(bytes: number): string {
    return bytes >= 1024 * 1024
        ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const schema = z.object({
    applicationId: z.string().min(1, "Select the application folder."),
    category: z.string().min(1, "Select a category."),
    accessLevel: z.string().min(1),
    expiry: z
        .string()
        .refine((value) => !value || parseISO(value) > parseISO(REFERENCE_DATE), "The expiry date must be in the future."),
});
type FormValues = z.infer<typeof schema>;

export type UploadApplicationOption = { id: string; label: string };

type UploadModalProps = {
    applicationOptions: UploadApplicationOption[];
    defaultApplicationId: string;
    /** When set, uploads a new version of this document instead of a new document. */
    replaceDoc?: VaultDocument;
    onClose: () => void;
    onUploaded: (doc: VaultDocument) => void;
};

export function UploadModal({
    applicationOptions,
    defaultApplicationId,
    replaceDoc,
    onClose,
    onUploaded,
}: UploadModalProps) {
    const addDocument = useDocumentsStore((state) => state.addDocument);
    const replaceVersion = useDocumentsStore((state) => state.replaceVersion);
    const inputRef = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
    const [dragging, setDragging] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            applicationId: replaceDoc?.applicationId ?? defaultApplicationId,
            category: replaceDoc?.category ?? "",
            accessLevel: replaceDoc?.accessLevel ?? "case_authorized",
            expiry: replaceDoc?.expiry ?? "",
        },
    });

    function chooseFile(next: File | undefined) {
        if (!next) return;
        if (!fileTypeFor(next.name)) {
            setFile(null);
            setFileError("Use a PDF, DOCX, JPG or PNG file.");
            return;
        }
        if (next.size > MAX_BYTES) {
            setFile(null);
            setFileError("The file is larger than 10 MB.");
            return;
        }
        setFile(next);
        setFileError(null);
    }

    function onDrop(event: DragEvent<HTMLLabelElement>) {
        event.preventDefault();
        setDragging(false);
        chooseFile(event.dataTransfer.files[0]);
    }

    function onSubmit(values: FormValues) {
        if (!file) {
            setFileError("Choose a file to upload.");
            return;
        }
        const type = fileTypeFor(file.name);
        if (!type) return;
        const expiry = values.expiry || null;

        if (replaceDoc) {
            replaceVersion(replaceDoc.id, { sizeLabel: sizeLabel(file.size), expiry });
            toast.success(`New version uploaded for ${replaceDoc.fileName}.`);
            onUploaded(replaceDoc);
            return;
        }
        const created = addDocument({
            applicationId: values.applicationId,
            fileName: file.name,
            fileType: type,
            sizeLabel: sizeLabel(file.size),
            category: values.category as DocumentCategory,
            accessLevel: values.accessLevel as AccessLevel,
            expiry,
        });
        toast.success(`${created.fileName} uploaded and sent for review.`);
        onUploaded(created);
    }

    return (
        <Modal
            open
            onClose={onClose}
            title={replaceDoc ? "Upload New Version" : "Upload Document"}
            description={
                replaceDoc
                    ? `${replaceDoc.fileName} will become ${replaceDoc.version} → next version`
                    : "Files are simulated. Nothing leaves your browser."
            }
            size="lg"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="upload-form">
                        {replaceDoc ? "Upload version" : "Upload document"}
                    </Button>
                </>
            }
        >
            <form id="upload-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label
                        htmlFor="upload-file"
                        onDragOver={(event) => {
                            event.preventDefault();
                            setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={onDrop}
                        className={cn(
                            "flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors",
                            dragging ? "border-brand bg-brand-tint" : "border-slate-300 bg-slate-50 hover:bg-slate-100",
                            fileError && "border-danger",
                        )}
                    >
                        <UploadCloud className="size-6 text-slate-500" aria-hidden="true" />
                        <span className="text-[13px] font-medium text-slate-900">
                            {file ? file.name : "Drag a file here, or click to browse"}
                        </span>
                        <span className="text-xs text-slate-500">
                            {file ? sizeLabel(file.size) : "PDF, DOCX, JPG or PNG up to 10 MB"}
                        </span>
                    </label>
                    <input
                        ref={inputRef}
                        id="upload-file"
                        type="file"
                        accept=".pdf,.docx,.jpg,.jpeg,.png"
                        className="sr-only"
                        onChange={(event) => chooseFile(event.target.files?.[0])}
                    />
                    {fileError && (
                        <p role="alert" className="mt-1.5 text-xs text-danger">
                            {fileError}
                        </p>
                    )}
                </div>

                {!replaceDoc && (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Application folder" htmlFor="upload-app" required error={errors.applicationId?.message} className="sm:col-span-2">
                            <Select id="upload-app" invalid={!!errors.applicationId} {...register("applicationId")}>
                                {applicationOptions.map((option) => (
                                    <option key={option.id} value={option.id}>
                                        {option.label}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <Field label="Category" htmlFor="upload-category" required error={errors.category?.message}>
                            <Select id="upload-category" invalid={!!errors.category} {...register("category")}>
                                <option value="">Select category</option>
                                {documentCategories.map((category: any) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <Field label="Access level" htmlFor="upload-access" required>
                            <Select id="upload-access" {...register("accessLevel")}>
                                {(Object.keys(accessLevelMeta) as AccessLevel[]).map((level) => (
                                    <option key={level} value={level}>
                                        {accessLevelMeta[level].label}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                    </div>
                )}
                <Field label="Expiry date" htmlFor="upload-expiry" hint="Optional" error={errors.expiry?.message}>
                    <Input id="upload-expiry" type="date" invalid={!!errors.expiry} {...register("expiry")} />
                </Field>
            </form>
        </Modal>
    );
}