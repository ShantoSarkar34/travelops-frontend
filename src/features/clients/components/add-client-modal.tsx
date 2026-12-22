"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { parseISO } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { nationalities } from "@/data/clients";
import { REFERENCE_DATE } from "@/data/dashboard";
import { staffMembers } from "@/data/people";
import { useClientsStore } from "@/stores/clients-store";
import { toast } from "@/stores/toast-store";
import type { Client } from "@/types/client";

const schema = z.object({
    name: z.string().trim().min(2, "Enter the client's full name."),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z.string().trim().min(7, "Enter a valid phone number."),
    nationality: z.string().min(1, "Select a nationality."),
    passportNo: z
        .string()
        .trim()
        .regex(/^[A-Za-z0-9-]{6,14}$/, "Use 6 to 14 letters, numbers or dashes."),
    passportExpiry: z
        .string()
        .min(1, "Select the passport expiry date.")
        .refine((value) => parseISO(value) > parseISO(REFERENCE_DATE), "The passport must not be expired."),
    staffId: z.string().min(1, "Assign a staff member."),
});

type FormValues = z.infer<typeof schema>;

const defaultValues: FormValues = {
    name: "",
    email: "",
    phone: "",
    nationality: "",
    passportNo: "",
    passportExpiry: "",
    staffId: staffMembers[0].id,
};

type AddClientModalProps = {
    open: boolean;
    onClose: () => void;
    onCreated: (client: Client) => void;
};

export function AddClientModal({ open, onClose, onCreated }: AddClientModalProps) {
    const addClient = useClientsStore((state) => state.addClient);
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues });

    function close() {
        reset(defaultValues);
        onClose();
    }

    function onSubmit(values: FormValues) {
        const client = addClient(values);
        toast.success(`Client ${client.id} added.`);
        reset(defaultValues);
        onCreated(client);
    }

    return (
        <Modal
            open={open}
            onClose={close}
            title="Add New Client"
            description="Creates a mock client record. Nothing is saved outside this browser session."
            size="lg"
            footer={
                <>
                    <Button variant="secondary" onClick={close}>
                        Cancel
                    </Button>
                    <Button type="submit" form="add-client-form">
                        Add client
                    </Button>
                </>
            }
        >
            <form
                id="add-client-form"
                noValidate
                onSubmit={handleSubmit(onSubmit)}
                className="grid gap-4 sm:grid-cols-2"
            >
                <Field label="Full name" htmlFor="client-name" required error={errors.name?.message} className="sm:col-span-2">
                    <Input id="client-name" invalid={!!errors.name} placeholder="Tariq Al-Mansoor" {...register("name")} />
                </Field>
                <Field label="Email" htmlFor="client-email" required error={errors.email?.message}>
                    <Input id="client-email" type="email" invalid={!!errors.email} placeholder="name@company.com" {...register("email")} />
                </Field>
                <Field label="Phone" htmlFor="client-phone" required error={errors.phone?.message}>
                    <Input id="client-phone" type="tel" invalid={!!errors.phone} placeholder="+971 50 482 9104" {...register("phone")} />
                </Field>
                <Field label="Nationality" htmlFor="client-nationality" required error={errors.nationality?.message}>
                    <Select id="client-nationality" invalid={!!errors.nationality} {...register("nationality")}>
                        <option value="">Select nationality</option>
                        {nationalities.map((nationality) => (
                            <option key={nationality} value={nationality}>
                                {nationality}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="Assigned staff" htmlFor="client-staff" required error={errors.staffId?.message}>
                    <Select id="client-staff" invalid={!!errors.staffId} {...register("staffId")}>
                        {staffMembers.map((member) => (
                            <option key={member.id} value={member.id}>
                                {member.name}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label="Passport number" htmlFor="client-passport" required error={errors.passportNo?.message}>
                    <Input id="client-passport" invalid={!!errors.passportNo} placeholder="P-88492014" {...register("passportNo")} />
                </Field>
                <Field label="Passport expiry" htmlFor="client-expiry" required error={errors.passportExpiry?.message}>
                    <Input id="client-expiry" type="date" invalid={!!errors.passportExpiry} {...register("passportExpiry")} />
                </Field>
            </form>
        </Modal>
    );
}