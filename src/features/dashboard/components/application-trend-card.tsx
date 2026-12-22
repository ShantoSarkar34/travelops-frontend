"use client";

import {
    Bar,
    BarChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { Panel } from "@/components/shared/panel";
import type { TrendPoint } from "@/types/dashboard";

// Colors from Figma (brand and success).
const SUBMITTED_COLOR = "#0037b0";
const APPROVED_COLOR = "#15803d";

type TickProps = {
    x?: number | string;
    y?: number | string;
    payload?: { value?: string | number };
};

function MonthTick({
    x = 0,
    y = 0,
    payload,
    activeMonth,
}: TickProps & { activeMonth: string }) {
    const label = String(payload?.value ?? "");
    return (
        <text
            x={x}
            y={y}
            dy={16}
            textAnchor="middle"
            className={
                label === activeMonth
                    ? "fill-slate-900 font-mono text-xs font-medium"
                    : "fill-slate-600 font-mono text-xs"
            }
        >
            {label}
        </text>
    );
}

type TooltipEntry = { name?: string | number; value?: string | number; color?: string };

function TrendTooltip({
    active,
    payload,
    label,
}: {
    active?: boolean;
    payload?: readonly TooltipEntry[];
    label?: string | number;
}) {
    if (!active || !payload || payload.length === 0) return null;
    return (
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
            <p className="font-semibold text-slate-900">{label}</p>
            {payload.map((entry) => (
                <p key={String(entry.name)} className="mt-1 flex items-center gap-1.5 text-slate-600">
                    <span
                        className="size-2 rounded-sm"
                        style={{ backgroundColor: entry.color }}
                        aria-hidden="true"
                    />
                    {entry.name}: <span className="font-mono text-slate-900">{entry.value}</span>
                </p>
            ))}
        </div>
    );
}

type ApplicationTrendCardProps = {
    data: TrendPoint[];
    activeMonth: string;
    className?: string;
};

export function ApplicationTrendCard({
    data,
    activeMonth,
    className,
}: ApplicationTrendCardProps) {
    return (
        <Panel
            title="Monthly Application Trend"
            description="Submitted vs. Approved cases (Jul – Dec 2026)"
            className={className}
        >
            <ul className="flex items-center gap-3" aria-label="Chart legend">
                {[
                    { label: "Submitted", color: "bg-brand" },
                    { label: "Approved", color: "bg-success" },
                ].map((item) => (
                    <li key={item.label} className="flex items-center gap-1.5">
                        <span className={`size-2.5 rounded ${item.color}`} aria-hidden="true" />
                        <span className="text-[11px] font-semibold leading-3.5 tracking-[0.4px] text-slate-600">
                            {item.label}
                        </span>
                    </li>
                ))}
            </ul>

            <div className="h-44 border-b border-slate-200 md:h-55" aria-hidden="true">
                <ResponsiveContainer
                    width="100%"
                    height="100%"
                    initialDimension={{ width: 320, height: 176 }}
                >
                    <BarChart
                        data={data}
                        margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
                        barGap={4}
                        accessibilityLayer={false}
                    >
                        <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            interval={0}
                            height={28}
                            tick={(props: TickProps) => <MonthTick {...props} activeMonth={activeMonth} />}
                        />
                        <YAxis hide domain={[0, 128]} />
                        <Tooltip
                            cursor={{ fill: "rgba(148, 163, 184, 0.12)" }}
                            content={<TrendTooltip />}
                        />
                        <Bar
                            dataKey="submitted"
                            name="Submitted"
                            fill={SUBMITTED_COLOR}
                            barSize={14}
                            radius={[4, 4, 0, 0]}
                        />
                        <Bar
                            dataKey="approved"
                            name="Approved"
                            fill={APPROVED_COLOR}
                            barSize={14}
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <table className="sr-only">
                <caption>Submitted and approved applications per month</caption>
                <thead>
                    <tr>
                        <th scope="col">Month</th>
                        <th scope="col">Submitted</th>
                        <th scope="col">Approved</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((point) => (
                        <tr key={point.month}>
                            <th scope="row">{point.month}</th>
                            <td>{point.submitted}</td>
                            <td>{point.approved}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Panel>
    );
}