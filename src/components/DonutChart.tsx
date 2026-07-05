"use client";

import { PieChart, Pie, Cell, Tooltip } from "recharts";

interface DonutChartProps {
  fraction: number;
  label: string;
  color: string;
  size?: number;
}

/**
 * Small donut chart showing a single used/free fraction.
 * @param props.fraction 0-1 usage fraction
 * @param props.label center label text
 * @param props.color fill color for the used segment
 * @param props.size diameter in px (default 80)
 * @returns a recharts donut chart
 */
export function DonutChart({
  fraction,
  label,
  color,
  size = 80,
}: DonutChartProps): React.JSX.Element {
  const pct = Math.min(Math.round(fraction * 100), 100);
  const data = [
    { name: "used", value: pct },
    { name: "free", value: 100 - pct },
  ];

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <PieChart width={size} height={size}>
        <Pie
          data={data}
          cx={size / 2 - 1}
          cy={size / 2 - 1}
          innerRadius={size * 0.32}
          outerRadius={size * 0.46}
          startAngle={90}
          endAngle={-270}
          dataKey="value"
          strokeWidth={0}
        >
          <Cell fill={color} />
          <Cell fill="#2e3a4e" />
        </Pie>
        <Tooltip
          formatter={(value): string => `${value}%`}
          contentStyle={{ background: "#1e2330", border: "1px solid #2e3a4e", borderRadius: 6, fontSize: 11 }}
          itemStyle={{ color: "#e2e8f0" }}
        />
      </PieChart>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-xs font-semibold tabular-nums" style={{ color }}>{pct}%</span>
        <span className="text-[9px] text-slate-500 leading-none mt-0.5">{label}</span>
      </div>
    </div>
  );
}
