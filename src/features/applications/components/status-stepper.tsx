import { CheckCircle2, Circle, CircleEllipsis, XCircle } from "lucide-react";
import {
    decisionStatuses,
    pipelineSteps,
    statusMeta,
    stepIndex,
    type ApplicationStatus,
} from "@/lib/application-status";
import { cn } from "@/lib/utils";

type StepState = "complete" | "current" | "upcoming" | "failed";

const stateClasses: Record<StepState, string> = {
    complete: "bg-chip-green text-chip-green-ink",
    current: "bg-brand text-white",
    upcoming: "bg-slate-100 text-slate-600",
    failed: "bg-danger-tint text-danger",
};

const stateText: Record<StepState, string> = {
    complete: "completed",
    current: "current step",
    upcoming: "upcoming",
    failed: "closed without approval",
};

export function StatusStepper({ status }: { status: ApplicationStatus }) {
    const current = stepIndex(status);
    const decided = decisionStatuses.includes(status);

    return (
        <ol
            aria-label="Application progress"
            className="grid gap-2 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7"
        >
            {pipelineSteps.map((label, index) => {
                let state: StepState =
                    index < current ? "complete" : index === current ? "current" : "upcoming";
                if (index === 6 && decided) state = status === "approved" ? "complete" : "failed";
                const text = index === 6 && decided ? statusMeta[status].label : label;

                return (
                    <li
                        key={label}
                        aria-current={state === "current" ? "step" : undefined}
                        className={cn(
                            "flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium leading-4 tracking-[0.1px]",
                            stateClasses[state],
                        )}
                    >
                        {state === "complete" && <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />}
                        {state === "current" && <CircleEllipsis className="size-4 shrink-0" aria-hidden="true" />}
                        {state === "upcoming" && <Circle className="size-4 shrink-0 text-slate-500" aria-hidden="true" />}
                        {state === "failed" && <XCircle className="size-4 shrink-0" aria-hidden="true" />}
                        <span>
                            {index + 1}. {text}
                            <span className="sr-only"> ({stateText[state]})</span>
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}