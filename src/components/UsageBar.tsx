/**
 * Horizontal bar showing a used/total fraction with a label and percentage.
 * @param props.label the metric name
 * @param props.fraction 0-1 usage fraction
 * @param props.detail optional right-side detail string (e.g. "4.2 GB / 14 GB")
 * @returns a labeled usage bar
 */
export function UsageBar({
  label,
  fraction,
  detail,
}: {
  label: string;
  fraction: number;
  detail?: string;
}): React.JSX.Element {
  const pct = Math.min(Math.round(fraction * 100), 100);
  const color =
    pct >= 90 ? "bg-bad" : pct >= 70 ? "bg-warn" : "bg-accent";

  return (
    <div>
      <div className="flex items-baseline justify-between text-xs mb-1">
        <span className="text-slate-400">{label}</span>
        <span className="text-slate-300 tabular-nums">
          {detail ?? `${pct}%`}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-border overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
