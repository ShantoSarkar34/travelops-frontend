import { Panel } from "@/components/shared/panel";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { CountryShare } from "@/types/dashboard";

type CountryDistributionCardProps = {
  countries: CountryShare[];
  total: number;
  className?: string;
};

export function CountryDistributionCard({
  countries,
  total,
  className,
}: CountryDistributionCardProps) {
  return (
    <Panel
      title="Country-wise Distribution"
      description="Active cases by destination"
      className={className}
      action={
        <span className="font-mono text-[13px] font-medium leading-4.5 text-slate-900">
          {total} total
        </span>
      }
    >
      <ul className="flex flex-col gap-3">
        {countries.map((country) => {
          const percent = total > 0 ? Math.round((country.cases / total) * 100) : 0;
          return (
            <li key={country.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium leading-4.5 text-slate-900">
                  {country.name}
                </span>
                <span className="font-mono text-xs leading-4 text-slate-600">
                  {country.cases} ({percent}%)
                </span>
              </div>
              <ProgressBar
                label={`${country.name}: ${percent}% of active cases`}
                value={country.cases}
                max={total}
                tone={country.tone}
              />
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}