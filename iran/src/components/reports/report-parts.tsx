import type { CSSProperties } from "react";
import { TrendingDown, TrendingUp } from "@/components/icons";
import { cn } from "@/lib/cn";
import { Amount } from "@/components/ui/amount";
import { ChartTip, tipEdge } from "@/components/ui/chart-tip";

/** Building blocks of the report pages (server-rendered, no state). */

export function Kpi({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "good" | "bad";
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-surface px-4 py-3 shadow-[var(--shadow-soft)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]">
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-[3px]",
          tone === "good" ? "bg-success" : tone === "bad" ? "bg-danger" : "chart-bar",
        )}
      />
      <p className="flex items-center gap-1 text-xs font-medium text-fg-muted">
        {tone === "good" ? <TrendingUp className="size-3.5 text-success" /> : null}
        {tone === "bad" ? <TrendingDown className="size-3.5 text-danger" /> : null}
        {label}
      </p>
      <p
        className={cn(
          "mt-0.5 text-base font-extrabold tracking-tight sm:text-lg",
          tone === "good" && "text-success",
          tone === "bad" && "text-danger",
        )}
      >
        <Amount text={value} />
      </p>
      {hint ? <p className="text-xs text-fg-subtle">{hint}</p> : null}
    </div>
  );
}

export function Row({
  k,
  v,
  bold,
  muted,
  hint,
  tone,
}: {
  k: string;
  v: string;
  bold?: boolean;
  muted?: boolean;
  hint?: string;
  tone?: "good" | "bad";
}) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-3 px-4 py-2",
        bold && "bg-surface-2/50 font-semibold",
      )}
    >
      <dt className={cn(muted && "text-fg-muted")}>
        {k}
        {hint ? <span className="ms-1 text-xs text-fg-subtle">({hint})</span> : null}
      </dt>
      <dd
        className={cn(
          "tabular-nums",
          muted && "text-fg-muted",
          tone === "good" && "text-success",
          tone === "bad" && "text-danger",
        )}
      >
        {v}
      </dd>
    </div>
  );
}

/** One colour per row of a horizontal bar list, in this order. */
const ROW_TINTS = [
  "var(--accent)",
  "var(--color-tone-teal)",
  "var(--color-tone-violet)",
  "var(--color-tone-amber)",
  "var(--color-tone-sky)",
  "var(--color-tone-rose)",
  "var(--color-tone-emerald)",
] as const;

export function Bars({
  rows,
  format,
}: {
  rows: { label: string; value: number; hint?: string }[];
  format: (v: number) => string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const total = rows.reduce((s, r) => s + r.value, 0);
  if (!rows.length) return <p className="py-6 text-center text-sm text-fg-muted">—</p>;
  return (
    <ul className="space-y-1">
      {rows.map((r, i) => (
        <li
          key={r.label}
          style={{ "--bar": ROW_TINTS[i % ROW_TINTS.length] } as CSSProperties}
          className="-mx-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-surface-2/70"
        >
          <div className="mb-1.5 flex justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full bg-(--bar)" aria-hidden="true" />
              <span className="truncate">{r.label}</span>
              {r.hint ? <span className="shrink-0 text-xs text-fg-subtle">×{r.hint}</span> : null}
            </span>
            <span className="shrink-0 font-semibold tabular-nums">
              {format(r.value)}
              <span className="ms-1.5 inline-block min-w-9 rounded-full bg-surface-2 px-1.5 text-center text-xs font-medium text-fg-muted">
                {total ? Math.round((r.value / total) * 100) : 0}%
              </span>
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
            <div
              className="chart-hbar h-full rounded-full"
              style={{ width: `${(r.value / max) * 100}%`, animationDelay: `${i * 60}ms` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Every day from `first` for `days` days (YYYY-MM-DD), the missing ones at zero. */
export function fillDays<T extends { day: string }>(
  rows: T[],
  first: string,
  days: number,
  zero: (day: string) => T,
) {
  const by = new Map(rows.map((r) => [r.day, r]));
  const start = Date.parse(`${first}T00:00:00Z`);
  return Array.from({ length: days }, (_, i) => {
    const day = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    return by.get(day) ?? zero(day);
  });
}

/**
 * Sales per day: warm columns over faint guide lines, the best day a shade deeper, a dashed line at
 * the daily average and a bubble with the day, the amount and the orders under the mouse.
 */
export function DailyChart({
  rows,
  money,
  day,
  orders,
  average,
}: {
  rows: { day: string; orders: number; totalCents: number }[];
  money: (c: number) => string;
  day: (d: string) => string;
  /** "12 orders" */
  orders?: (n: number) => string;
  /** Label of the average line, e.g. "Daily average". */
  average?: string;
}) {
  if (!rows.length || rows.every((r) => !r.totalCents)) {
    return <p className="py-16 text-center text-sm text-fg-muted">—</p>;
  }
  const max = Math.max(1, ...rows.map((r) => r.totalCents));
  const avg = rows.reduce((s, r) => s + r.totalCents, 0) / rows.length;
  const best = rows.reduce((b, r) => (r.totalCents > b.totalCents ? r : b), rows[0]!);
  // At most ~10 date labels under the chart.
  const every = Math.max(1, Math.ceil(rows.length / 10));
  return (
    <div>
      <div className="chart-grid relative flex h-52 items-end gap-[3px] sm:gap-1" dir="ltr">
        {average ? (
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-fg/25"
            style={{ bottom: `${(avg / max) * 100}%` }}
          >
            <span className="absolute -top-5 right-0 rounded bg-surface/90 px-1 text-[10px] font-semibold text-fg-muted">
              {average}: {money(Math.round(avg))}
            </span>
          </div>
        ) : null}
        {rows.map((r, i) => (
          <div
            key={r.day}
            tabIndex={0}
            className="group relative flex h-full min-w-0 flex-1 flex-col justify-end outline-none"
          >
            <div
              className={cn(
                "origin-bottom animate-[bar-grow_0.6s_cubic-bezier(0.2,0.7,0.2,1)_both] rounded-t-[5px]",
                !r.totalCents ? "bg-fg/10" : r === best ? "chart-bar chart-bar-hot" : "chart-bar",
              )}
              style={{
                height: r.totalCents ? `${Math.max(2, (r.totalCents / max) * 100)}%` : "2px",
                animationDelay: `${Math.min(i * 18, 500)}ms`,
              }}
            />
            <ChartTip edge={tipEdge(i, rows.length)}>
              <span dir="auto" className="block text-bg/70">
                {day(r.day)}
              </span>
              <span className="block text-sm font-bold tabular-nums">{money(r.totalCents)}</span>
              {orders ? <span className="block text-bg/70">{orders(r.orders)}</span> : null}
            </ChartTip>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[3px] sm:gap-1" dir="ltr" aria-hidden="true">
        {rows.map((r, i) => (
          // Labels take no width of their own: a long date never widens the chart.
          <span key={r.day} className="relative h-4 min-w-0 flex-1">
            {i % every === 0 ? (
              <span
                className={cn(
                  "absolute top-0 text-[10px] whitespace-nowrap text-fg-subtle",
                  i === 0 ? "left-0" : "left-1/2 -translate-x-1/2",
                )}
              >
                {day(r.day)}
              </span>
            ) : null}
          </span>
        ))}
      </div>
    </div>
  );
}

export function HourChart({ rows }: { rows: { hour: number; orders: number }[] }) {
  const by = new Map(rows.map((r) => [r.hour, r.orders]));
  const max = Math.max(1, ...rows.map((r) => r.orders));
  const peak = rows.reduce((b, r) => (r.orders > (by.get(b) ?? 0) ? r.hour : b), -1);
  return (
    <div>
      <div className="chart-grid flex h-36 items-end gap-0.5" dir="ltr">
        {Array.from({ length: 24 }, (_, h) => {
          const n = by.get(h) ?? 0;
          return (
            <div
              key={h}
              tabIndex={0}
              className="group relative flex h-full flex-1 flex-col justify-end outline-none"
            >
              <div
                className={cn(
                  "origin-bottom animate-[bar-grow_0.6s_cubic-bezier(0.2,0.7,0.2,1)_both] rounded-t-sm",
                  !n ? "bg-fg/8" : h === peak ? "chart-bar chart-bar-hot" : "chart-bar",
                )}
                style={{
                  height: n ? `${Math.max(3, (n / max) * 100)}%` : "2px",
                  animationDelay: `${h * 20}ms`,
                }}
              />
              <ChartTip edge={tipEdge(h, 24)}>
                <span className="block text-bg/70 tabular-nums">
                  {h}:00–{h + 1}:00
                </span>
                <span className="block text-sm font-bold tabular-nums">{n}</span>
              </ChartTip>
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex gap-0.5" dir="ltr" aria-hidden="true">
        {Array.from({ length: 24 }, (_, h) => (
          <span
            key={h}
            className={cn("flex-1 text-center text-[9px] text-fg-subtle", h === peak && "font-bold text-fg")}
          >
            {h % 3 === 0 || h === peak ? h : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
