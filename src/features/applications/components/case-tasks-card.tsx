"use client";

import { ChevronDown, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DropdownItem, DropdownMenu } from "@/components/ui/dropdown-menu";
import { Pill, type PillTone } from "@/components/ui/pill";
import { formatDate } from "@/lib/format";
import { useApplicationsStore } from "@/stores/applications-store";
import { toast } from "@/stores/toast-store";
import type { Application, TaskStatus } from "@/types/application";

const taskStatusMeta: Record<TaskStatus, { label: string; tone: PillTone }> = {
    todo: { label: "To Do", tone: "neutral" },
    in_progress: { label: "In Progress", tone: "amber" },
    blocked: { label: "Blocked", tone: "red" },
    completed: { label: "Completed", tone: "green" },
};

const taskStatuses = Object.keys(taskStatusMeta) as TaskStatus[];

type CaseTasksCardProps = {
    app: Application;
    readOnly: boolean;
    onAddTask: () => void;
};

export function CaseTasksCard({ app, readOnly, onAddTask }: CaseTasksCardProps) {
    const setTaskStatus = useApplicationsStore((state) => state.setTaskStatus);

    return (
        <Card role="region" aria-label="Related case tasks" className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 p-4">
                <h3 className="text-[15px] font-semibold leading-5.5 text-slate-900">
                    Related Case Tasks ({app.tasks.length})
                </h3>
                {!readOnly && (
                    <button
                        type="button"
                        onClick={onAddTask}
                        className="inline-flex items-center gap-1 text-xs font-medium tracking-[0.1px] text-brand hover:underline"
                    >
                        <Plus className="size-3.5" aria-hidden="true" />
                        Add Task
                    </button>
                )}
            </div>
            {app.tasks.length === 0 ? (
                <p className="p-4 text-[13px] text-slate-600">No tasks linked to this case yet.</p>
            ) : (
                <ul className="divide-y divide-slate-200">
                    {app.tasks.map((task) => {
                        const meta = taskStatusMeta[task.status];
                        const detail =
                            task.status === "blocked" && task.blockedBy
                                ? `Blocked by ${task.blockedBy} · ${task.assignee}`
                                : `Assigned: ${task.assignee}${task.due ? ` · Due ${formatDate(task.due)}` : ""}`;
                        return (
                            <li key={task.id} className="flex items-start justify-between gap-3 p-4">
                                <div className="min-w-0">
                                    <p className="text-[13px] font-medium leading-4.5 text-slate-900">{task.title}</p>
                                    <p className="mt-0.5 font-mono text-xs leading-4 text-slate-500">{detail}</p>
                                </div>
                                <DropdownMenu
                                    portal
                                    align="end"
                                    panelClassName="w-44"
                                    triggerLabel={`Task status: ${meta.label}. Change status`}
                                    triggerClassName="inline-flex shrink-0 items-center gap-0.5 rounded-full hover:opacity-80"
                                    trigger={
                                        <>
                                            <Pill tone={meta.tone}>{meta.label}</Pill>
                                            <ChevronDown className="size-3.5 text-slate-500" aria-hidden="true" />
                                        </>
                                    }
                                >
                                    {taskStatuses.map((status) => (
                                        <DropdownItem
                                            key={status}
                                            disabled={status === task.status}
                                            onSelect={() => {
                                                setTaskStatus(app.id, task.id, status);
                                                toast.success(`Task marked ${taskStatusMeta[status].label}.`);
                                            }}
                                        >
                                            {taskStatusMeta[status].label}
                                        </DropdownItem>
                                    ))}
                                </DropdownMenu>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}