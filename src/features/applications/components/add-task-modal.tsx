"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { countryOfficers, getStaff, staffMembers } from "@/data/people";
import { useApplicationsStore } from "@/stores/applications-store";
import { toast } from "@/stores/toast-store";
import type { Application } from "@/types/application";

const schema = z.object({
    title: z.string().trim().min(3, "Enter a task title (at least 3 characters)."),
    assignee: z.string().min(1, "Select an assignee."),
    due: z.string(),
});
type FormValues = z.infer<typeof schema>;

type AddTaskModalProps = { application: Application; onClose: () => void };

export function AddTaskModal({ application, onClose }: AddTaskModalProps) {
    const addTask = useApplicationsStore((state) => state.addTask);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { title: "", assignee: getStaff(application.staffId).name, due: "" },
    });

    function onSubmit(values: FormValues) {
        addTask(application.id, {
            title: values.title.trim(),
            assignee: values.assignee,
            due: values.due || undefined,
        });
        toast.success("Task added to this case.");
        onClose();
    }

    return (
        <Modal
            open
            onClose={onClose}
            title="Add Case Task"
            description={`${application.id} · ${application.clientName}`}
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" form="add-task-form">
                        Add task
                    </Button>
                </>
            }
        >
            <form id="add-task-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Field label="Task title" htmlFor="task-title" required error={errors.title?.message}>
                    <Input id="task-title" invalid={!!errors.title} placeholder="Book VFS biometrics appointment" {...register("title")} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Assignee" htmlFor="task-assignee" required error={errors.assignee?.message}>
                        <Select id="task-assignee" invalid={!!errors.assignee} {...register("assignee")}>
                            {staffMembers.map((member) => (
                                <option key={member.id} value={member.name}>
                                    {member.name}
                                </option>
                            ))}
                            {countryOfficers.map((officer) => (
                                <option key={officer.id} value={officer.name}>
                                    {officer.name} (Officer)
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label="Due date" htmlFor="task-due" hint="Optional">
                        <Input id="task-due" type="date" {...register("due")} />
                    </Field>
                </div>
            </form>
        </Modal>
    );
}