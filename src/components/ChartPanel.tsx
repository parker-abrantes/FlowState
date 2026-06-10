"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { SimulationPoint } from "@/lib/physics/uroflow";

type ChartPanelProps = {
  title: string;
  subtitle: string;
  data: SimulationPoint[];
  dataKey: keyof SimulationPoint;
  unit: string;
  color: string;
  area?: boolean;
};

export function ChartPanel({ title, subtitle, data, dataKey, unit, color, area = false }: ChartPanelProps) {
  const chartData = data.filter((_, index) => index % 4 === 0 || index === data.length - 1);

  return (
    <section className="min-w-0 rounded-lg border border-line bg-white p-4 shadow-panel">
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
        <span className="rounded-md border border-line bg-lab px-2 py-1 font-mono text-xs text-muted">{unit}</span>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {area ? (
            <AreaChart data={chartData} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#d9e0e8" strokeDasharray="4 4" />
              <XAxis dataKey="timeS" tick={{ fontSize: 11 }} stroke="#657184" unit="s" />
              <YAxis tick={{ fontSize: 11 }} stroke="#657184" width={54} />
              <Tooltip content={<ChartTooltip unit={unit} dataKey={dataKey} />} />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                fill={color}
                fillOpacity={0.16}
                strokeWidth={2}
                isAnimationActive={false}
              />
            </AreaChart>
          ) : (
            <LineChart data={chartData} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#d9e0e8" strokeDasharray="4 4" />
              <XAxis dataKey="timeS" tick={{ fontSize: 11 }} stroke="#657184" unit="s" />
              <YAxis tick={{ fontSize: 11 }} stroke="#657184" width={54} />
              <Tooltip content={<ChartTooltip unit={unit} dataKey={dataKey} />} />
              <Line
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
  unit,
  dataKey
}: {
  active?: boolean;
  payload?: Array<{ payload: SimulationPoint }>;
  label?: number;
  unit: string;
  dataKey: keyof SimulationPoint;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0].payload;
  return (
    <div className="rounded-md border border-line bg-white px-3 py-2 text-sm shadow-panel">
      <p className="font-mono text-xs text-muted">t = {Number(label).toFixed(2)} s</p>
      <p className="mt-1 font-semibold text-ink">
        {String(point[dataKey])} {unit}
      </p>
    </div>
  );
}
