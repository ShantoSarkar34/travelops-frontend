"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { parseISO } from "date-fns";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { visaCategories } from "@/data/applications";
import { REFERENCE_DATE } from "@/data/dashboard";
import { jurisdictions, staffMembers, type Jurisdiction } from "@/data/people";
import { useApplicationsStore } from "@/stores/applications-store";
import { useClientsStore } from "@/stores/clients-store";
import { toast } from "@/stores/toast-store";
import type { Application } from "@/types/application";
import type { Client } from "@/types/client";

const schema = z.object({
    clientId: z.string().min(1, "Search for and select a client."),
    country: z.string().min(1, "Select a destination."),
    visaCategory: z.string().min(1, "Select a visa category."),
    staffId: z.string().min(1, "Assign a staff member."),
    priority: z.enum(["urgent", "high", "normal"]),
    deadline: z
        .string()
        .min(1, "Select a deadline.")
        .refine((value) => parseISO(value) > parseISO(REFERENCE_DATE), "The deadline must be in the future."),
    sponsor: z.string().trim().optional(),
});
type FormValues = z.infer<typeof schema>;

type CreateApplicationModalProps = {
    initialClientId?: string | null;
    onClose: () => void;
    onCreated: (application: Application) => void;
};

export function CreateApplicationModal({
    initialClientId,
    onClose,
    onCreated,
}: CreateApplicationModalProps) {
    const clients = useClientsStore((state) => state.clients);
    const addApplication = useApplicationsStore((state) => state.addApplication);

    const [initialClient] = useState(() =>
        initialClientId
            ? useClientsStore.getState().clients.find((client) => client.id === initialClientId)
            : undefined,
    );
    const [picked, setPicked] = useState<Client | null>(initialClient ?? null);
    const [search, setSearch] = useState(
        initialClient ? `${initialClient.name} (${initialClient.id})` : "",
    );

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            clientId: initialClient?.id ?? "",
            country: "United Kingdom",
            visaCategory: "",
            staffId: initialClient?.staffId ?? staffMembers[0].id,
            priority: "normal",
            deadline: "",
            sponsor: "",
        },
    });

    const country = watch("country") as Jurisdiction;

    const matches = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (picked || q.length < 2) return [];
        return clients
            .filter((client) => client.name.toLowerCase().includes(q) || client.id.toLowerCase().includes(q))
            .slice(0, 6);
    }, [clients, search, picked]);

    function pickClient(client: Client) {
        setPicked(client);
        setSearch(`${client.name} (${client.id})`);
        setValue("clientId", client.id, { shouldValidate: true });
        setValue("staffId", client.staffId);
    }

    function onSearchChange(value: string) {
        setSearch(value);
        if (picked) {
            setPicked(null);
            setValue("clientId", "");
        }
    }

    function onSubmit(values: FormValues) {
        if (!picked) return;
        const application = addApplication({
            clientId: picked.id,
            clientName: picked.name,
            country: values.country as Jurisdiction,
            visaCategory: values.visaCategory,
            staffId: values.staffId,
            priority: values.priority,
            deadline: values.deadline,
            sponsor: values.sponsor?.trim() || undefined,
        });
        toast.success(`Application ${application.id} created.`);
        onCreated(application);
    }

    return (
        <Modal
            open
            onClose={onClose}
            title="Create Visa Application"
            description="Creates a mock application with a standard document checklist."
            size="lg"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="create-application-form">
                        Create application
                    </Button>
                </>
            }
        >
            <form
                id="create-application-form"
                noValidate
                onSubmit={handleSubmit(onSubmit)}
                className="grid gap-4 sm:grid-cols-2"
            >
                <div className="sm:col-span-2">
                    <Field label="Client" htmlFor="app-client" required error={errors.clientId?.message}>
                        <Input
                            id="app-client"
                            autoComplete="off"
                            invalid={!!errors.clientId}
                            placeholder="Type a client name or ID (e.g. CL-1049)"
                            value={search}
                            onChange={(event) => onSearchChange(event.target.value)}
                        />
                    </Field>
                    {matches.length > 0 && (
                        <ul
                            aria-label="Matching clients"
                            className="mt-1 max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-sm"
                        >
                            {matches.map((client) => (
                                <li key={client.id}>
                                    <button
                                        type="button"
                                        onClick={() => pickClient(client)}
                                        className="flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-slate-100"
                                    >
                                        <span className="font-medium text-slate-900">{client.name}</span>
                                        <span className="font-mono text-xs text-slate-500">{client.id}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <Field label="Destination country" htmlFor="app-country" required error={errors.country?.message}>
                    <Select
                        id="app-country"
                        invalid={!!errors.country}
                        {...register("country", { onChange: () => setValue("visaCategory", "") })}
                    >
                        {jurisdictions.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="Visa category" htmlFor="app-category" required error={errors.visaCategory?.message}>
                    <Select id="app-category" invalid={!!errors.visaCategory} {...register("visaCategory")}>
                        <option value="">Select category</option>
                        {(visaCategories[country] ?? []).map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="Assigned staff" htmlFor="app-staff" required error={errors.staffId?.message}>
                    <Select id="app-staff" invalid={!!errors.staffId} {...register("staffId")}>
                        {staffMembers.map((member) => (
                            <option key={member.id} value={member.id}>
                                {member.name}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="Priority" htmlFor="app-priority" required>
                    <Select id="app-priority" {...register("priority")}>
                        <option value="normal">Normal</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                    </Select>
                </Field>
                <Field label="Deadline" htmlFor="app-deadline" required error={errors.deadline?.message}>
                    <Input id="app-deadline" type="date" invalid={!!errors.deadline} {...register("deadline")} />
                </Field>
                <Field label="Sponsor" htmlFor="app-sponsor" hint="Optional">
                    <Input id="app-sponsor" placeholder="GulfMed UK Ltd" {...register("sponsor")} />
                </Field>
            </form>
        </Modal>
    );
}