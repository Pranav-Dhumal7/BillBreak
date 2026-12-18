"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LeverBreakdown } from "@/lib/engine";
import { formatUsd, formatSignedUsd } from "@/lib/format";
import { LEVER_COLORS } from "./leverColors";

interface LeverChartProps {
  levers: LeverBreakdown[];
}

export function LeverChart({ levers }: LeverChartProps) {
  const data = levers.map((lever) => ({
    key: lever.key,
    name: lever.shortLabel,
    value: lever.saving,
    fullLabel: lever.label,
  }));

  const description = levers
    .map((lever) => `${lever.label}: ${formatSignedUsd(lever.saving)} a month`)
    .join("; ");

  return (
    <div
      className="h-[300px] w-full sm:h-[320px]"
      role="img"
      aria-label={`Monthly savings by lever. ${description}.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 18, bottom: 4, left: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 4"
            horizontal={false}
            stroke="#d6cdb9"
          />
          <XAxis
            type="number"
            tickFormatter={(value: number) => formatUsd(Number(value))}
            tick={{ fill: "#3d5850", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={72}
            tick={{ fill: "#122b26", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(18, 43, 38, 0.05)" }}
            formatter={(value) => [
              formatSignedUsd(Number(value), { cents: true }),
              "Monthly impact",
            ]}
            labelFormatter={(label) => {
              const item = data.find((entry) => entry.name === label);
              return item?.fullLabel ?? String(label);
            }}
            contentStyle={{
              borderRadius: 14,
              borderColor: "#d6cdb9",
              backgroundColor: "#fbf8f1",
              color: "#122b26",
              fontSize: 12,
              boxShadow: "0 8px 24px rgba(18, 43, 38, 0.12)",
            }}
          />
          <Bar
            dataKey="value"
            radius={[0, 7, 7, 0]}
            barSize={22}
            isAnimationActive={false}
          >
            {data.map((entry) => (
              <Cell key={entry.key} fill={LEVER_COLORS[entry.key]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
