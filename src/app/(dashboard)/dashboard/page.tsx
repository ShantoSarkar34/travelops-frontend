import {
  applicationTrend,
  countryDistribution,
  currentTrendMonth,
  kpis,
  pipelineStages,
  recentActivities,
  teamWorkload,
  totalActiveApplications,
  upcomingDeadlines,
} from "@/data/dashboard";
import { ApplicationTrendCard } from "@/features/dashboard/components/application-trend-card";
import { CountryDistributionCard } from "@/features/dashboard/components/country-distribution-card";
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header";
import { DeadlinesCard } from "@/features/dashboard/components/deadlines-card";
import { KpiGrid } from "@/features/dashboard/components/kpi-grid";
import { PipelineCard } from "@/features/dashboard/components/pipeline-card";
import { RecentActivitiesCard } from "@/features/dashboard/components/recent-activities-card";
import { TeamWorkloadCard } from "@/features/dashboard/components/team-workload-card";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-[1680px] space-y-5 px-4 py-5 md:space-y-6 md:px-6 md:py-6">
      <DashboardHeader />
      <KpiGrid items={kpis} />

      <div className="grid gap-4 md:grid-cols-2 md:gap-5 min-[1360px]:grid-cols-12">
        <ApplicationTrendCard
          data={applicationTrend}
          activeMonth={currentTrendMonth}
          className="md:col-span-2 min-[1360px]:col-span-5"
        />
        <CountryDistributionCard
          countries={countryDistribution}
          total={totalActiveApplications}
          className="min-[1360px]:col-span-4"
        />
        <PipelineCard stages={pipelineStages} className="min-[1360px]:col-span-3" />
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2 md:gap-5 min-[1360px]:grid-cols-12">
        <DeadlinesCard
          rows={upcomingDeadlines}
          className="md:col-span-2 min-[1360px]:col-span-6"
        />
        <TeamWorkloadCard members={teamWorkload} className="min-[1360px]:col-span-3" />
        <RecentActivitiesCard items={recentActivities} className="min-[1360px]:col-span-3" />
      </div>
    </div>
  );
}