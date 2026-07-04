/**
 * Small colored dot indicating an online/ready (green) or offline/not-ready (red) state.
 * @param props.ok whether the state is healthy
 * @returns a status dot span
 */
export function StatusDot({ ok }: { ok: boolean }): React.JSX.Element {
  return (
    <span
      className={`inline-block h-2.5 w-2.5 rounded-full ${ok ? "bg-ok" : "bg-bad"}`}
      aria-label={ok ? "online" : "offline"}
    />
  );
}
