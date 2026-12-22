import { Panel, PanelLink } from "@/components/shared/panel";
import { EmptyState } from "@/components/ui/state-message";
import { cn } from "@/lib/utils";
import type { ActivityItem, ActivityTone } from "@/types/dashboard";

const dotColors: Record<ActivityTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  brand: "bg-brand",
  slate: "bg-slate-500",
};

export function RecentActivitiesCard({
  items,
  className,
}: {
  items: ActivityItem[];
  className?: string;
}) {
  return (
    <Panel
      title="Recent Activities"
      description="Live agency audit stream"
      className={className}
      action={<PanelLink href="/audit-logs">Logs</PanelLink>}
    >
      {items.length === 0 ? (
        <EmptyState title="No recent activity" />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className={cn("mt-1.5 size-2 shrink-0 rounded-full", dotColors[item.tone])}
              />
              <div className="min-w-0 flex-1 pb-0.5">
                <p className="text-[13px] leading-4.5 text-slate-900">
                  {item.parts.map((part, index) =>
                    part.style === "mono" ? (
                      <span
                        key={index}
                        className="mt-0.5 block break-all font-mono text-xs leading-4"
                      >
                        {part.text}
                      </span>
                    ) : (
                      <span key={index} className={part.style === "medium" ? "font-medium" : undefined}>
                        {part.text}
                      </span>
                    ),
                  )}
                </p>
                <p className="mt-1.5 font-mono text-xs leading-4 text-slate-500">{item.time}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}