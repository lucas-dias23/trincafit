"use client";

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ProgressMeasurement } from "@prisma/client";
import { formatDateBR } from "@/lib/date";

export function ProgressCharts({
  measurements,
  targetWeightKg,
}: {
  measurements: ProgressMeasurement[];
  targetWeightKg: number | null;
}) {
  const data = measurements
    .filter((m) => m.weightKg != null)
    .map((m) => ({ date: formatDateBR(m.date), weight: m.weightKg }));

  if (data.length < 2) return null;

  return (
    <div className="h-64 -ml-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--color-hairline)" strokeDasharray="3 5" vertical={false} />
          <XAxis
            dataKey="date"
            stroke="var(--color-bone-faint)"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "var(--color-hairline)" }}
          />
          <YAxis
            stroke="var(--color-bone-faint)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            width={38}
            domain={["dataMin - 2", "dataMax + 2"]}
          />
          {targetWeightKg && (
            <ReferenceLine y={targetWeightKg} stroke="var(--color-sage)" strokeDasharray="4 4" label={{ value: "Meta", fill: "var(--color-sage)", fontSize: 11, position: "insideTopLeft" }} />
          )}
          <Tooltip
            contentStyle={{
              background: "var(--color-surface-raised)",
              border: "1px solid var(--color-hairline)",
              borderRadius: 10,
              fontSize: 12,
              color: "var(--color-bone)",
            }}
            labelStyle={{ color: "var(--color-bone-muted)" }}
          />
          <Line type="monotone" dataKey="weight" name="Peso (kg)" stroke="var(--color-brass)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--color-brass)" }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
