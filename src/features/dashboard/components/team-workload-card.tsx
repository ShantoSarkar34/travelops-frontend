import { Panel, PanelLink } from "@/components/shared/panel";
import { ProgressBar, type ProgressTone } from "@/components/ui/progress-bar";
import { cn } from "@/lib/utils";
import type { WorkloadMember } from "@/types/dashboard";

function workloadTone(ratio: number): {
  bar: ProgressTone;
  text: string;
} {
  if (ratio >= 0.9) return { bar: "danger", text: "text-danger" };
  if (ratio <= 0.5) return { bar: "success", text: "text-success" };
  return { bar: "brand", text: "text-slate-600" };
}

export function TeamWorkloadCard({
  members,
  className,
}: {
  members: WorkloadMember[];
  className?: string;
}) {
  return (
    <Panel
      title="Team Workload"
      description="Active cases per specialist"
      className={className}
      action={<PanelLink href="/team">Team</PanelLink>}
    >
      <ul className="flex flex-col gap-3.5">
        {members.map((member) => {
          const tone = workloadTone(member.active / member.capacity);
          return (
            <li key={member.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium leading-4.5 text-slate-900">
                  {member.name}
                </span>
                <span className={cn("font-mono text-xs leading-4", tone.text)}>
                  {member.active} / {member.capacity}
                </span>
              </div>
              <ProgressBar
                label={`${member.name}: ${member.active} of ${member.capacity} active cases`}
                value={member.active}
                max={member.capacity}
                tone={tone.bar}
              />
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}