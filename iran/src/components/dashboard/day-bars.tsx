import { cn } from "@/lib/cn";
import { ChartTip, tipEdge } from "@/components/ui/chart-tip";

/** A small column chart of daily values (last N days), labels every few days. */
export function DayBars({
  data,
  label,
  locale,
}: {
  data: { day: string; value: number }[];
  label: (v: number) => string;
  locale: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <div>
      <div
        className="chart-grid flex h-40 items-end gap-1"
        role="img"
        aria-label={data.map((d) => `${d.day}: ${label(d.value)}`).join(", ")}
      >
        {data.map((d, i) => (
          <div key={d.day} tabIndex={0} className="group relative flex h-full flex-1 items-end outline-none">
            <div
              className={cn("w-full rounded-t-md", d.value ? "chart-bar" : "bg-fg/10")}
              style={{ height: d.value ? `${Math.max(2, (d.value / max) * 100)}%` : "2px" }}
            />
            <ChartTip edge={tipEdge(i, data.length)}>
              <span className="block text-bg/70">{fmt.format(new Date(d.day))}</span>
              <span className="block font-bold tabular-nums">{label(d.value)}</span>
            </ChartTip>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-fg-subtle">
        <span>{data[0] ? fmt.format(new Date(data[0].day)) : ""}</span>
        <span>{data.at(-1) ? fmt.format(new Date(data.at(-1)!.day)) : ""}</span>
      </div>
    </div>
  );
}

/** Zero-filled last `days` days ending today (YYYY-MM-DD, Tehran). */
export function lastDays<T extends { day: string }>(
  rows: T[],
  days: number,
  pick: (r: T) => number,
  now = new Date(),
) {
  const key = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(d);
  const by = new Map(rows.map((r) => [r.day, pick(r)]));
  return Array.from({ length: days }, (_, i) => {
    const day = key(new Date(now.getTime() - (days - 1 - i) * 86_400_000));
    return { day, value: by.get(day) ?? 0 };
  });
}
