import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The bubble shown above a chart bar under the mouse (or keyboard focus): CSS only, so it works in
 * server-rendered charts. Put it inside the bar's `group` column. Bars at the edges anchor it to
 * their own side so it stays inside the chart.
 */
export function ChartTip({
  children,
  edge,
  className,
}: {
  children: ReactNode;
  /** First bar: "start", last bar: "end"; centred otherwise. */
  edge?: "start" | "end";
  className?: string;
}) {
  return (
    <span
      role="tooltip"
      className={cn(
        "pointer-events-none absolute bottom-full z-20 mb-2 hidden w-max max-w-52 rounded-lg bg-fg px-2.5 py-1.5 text-start text-xs leading-5 font-medium whitespace-nowrap text-bg shadow-[0_10px_24px_-10px_rgb(0_0_0/0.5)] group-hover:block group-focus-visible:block",
        !edge && "left-1/2 -translate-x-1/2",
        edge === "start" && "start-0",
        edge === "end" && "end-0",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** "start" for the first of `n` bars, "end" for the last, nothing in between. */
export function tipEdge(i: number, n: number): "start" | "end" | undefined {
  if (n < 3) return undefined;
  return i === 0 ? "start" : i === n - 1 ? "end" : undefined;
}
