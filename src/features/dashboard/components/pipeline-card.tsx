import { Panel } from "@/components/shared/panel";
import { Pill } from "@/components/ui/pill";
import { formatNumber } from "@/lib/format";
import type { PipelineStage } from "@/types/dashboard";

export function PipelineCard({
    stages,
    className,
}: {
    stages: PipelineStage[];
    className?: string;
}) {
    return (
        <Panel
            title="Pipeline by Stage"
            description="Current workflow distribution"
            className={`gap-7.5 ${className ?? ""}`}
        >
            <ul>
                {stages.map((stage) => (
                    <li
                        key={stage.id}
                        className="flex items-center justify-between gap-3 border-b border-slate-200 pb-1.25 pt-1 last:border-b-0 last:pb-1"
                    >
                        <span className="text-[13px] leading-4.5 text-slate-900">{stage.label}</span>
                        <Pill variant="count" tone={stage.tone}>
                            {formatNumber(stage.count)}
                        </Pill>
                    </li>
                ))}
            </ul>
        </Panel>
    );
}