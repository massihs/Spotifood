import { cn } from "@/lib/cn";
import { Amount } from "./amount";
import type { HTMLAttributes, ReactNode } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-4">
      <div className="min-w-0">
        <h2 className="text-[15px] font-bold text-fg">{title}</h2>
        {description ? <p className="mt-0.5 text-sm text-fg-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Colored icon tile classes (static for Tailwind). */
export const TONE_TILE = {
  violet: "bg-tone-violet/12 text-tone-violet",
  sky: "bg-tone-sky/12 text-tone-sky",
  amber: "bg-tone-amber/18 text-tone-amber",
  rose: "bg-tone-rose/12 text-tone-rose",
  teal: "bg-tone-teal/12 text-tone-teal",
  orange: "bg-tone-orange/12 text-tone-orange",
  emerald: "bg-tone-emerald/12 text-tone-emerald",
  fuchsia: "bg-tone-fuchsia/12 text-tone-fuchsia",
  indigo: "bg-tone-indigo/14 text-tone-indigo",
  lime: "bg-tone-lime/15 text-tone-lime",
} as const;
export type Tone = keyof typeof TONE_TILE;
/** The same tones as plain icon colour, without a tile behind. */
export const TONE_TEXT: Record<Tone, string> = {
  violet: "text-tone-violet",
  sky: "text-tone-sky",
  amber: "text-tone-amber",
  rose: "text-tone-rose",
  teal: "text-tone-teal",
  orange: "text-tone-orange",
  emerald: "text-tone-emerald",
  fuchsia: "text-tone-fuchsia",
  indigo: "text-tone-indigo",
  lime: "text-tone-lime",
};
const TONE_GLOW: Record<Tone, string> = {
  violet: "bg-tone-violet",
  sky: "bg-tone-sky",
  amber: "bg-tone-amber",
  rose: "bg-tone-rose",
  teal: "bg-tone-teal",
  orange: "bg-tone-orange",
  emerald: "bg-tone-emerald",
  fuchsia: "bg-tone-fuchsia",
  indigo: "bg-tone-indigo",
  lime: "bg-tone-lime",
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "ink" | "accent" | "gradient" | Tone;
}) {
  const solid = tone === "ink" || tone === "accent" || tone === "gradient";
  const colored = !solid && tone !== "default" ? (tone as Tone) : null;
  return (
    <Card
      className={cn(
        "overflow-hidden p-5",
        !solid && "border-accent-100 bg-gradient-to-b from-accent-50 to-surface",
        tone === "ink" && "border-transparent bg-ink text-ink-fg shadow-none",
        tone === "accent" && "border-transparent bg-accent text-accent-fg shadow-none",
        tone === "gradient" && "border-transparent text-white shadow-accent",
      )}
      style={tone === "gradient" ? { background: "var(--brand-gradient)" } : undefined}
    >
      {colored ? (
        // A thin tone line on top: the card keeps its color cue without a blob in the corner.
        <span
          className={cn(
            "pointer-events-none absolute inset-x-5 top-0 h-0.5 rounded-b-full opacity-70",
            TONE_GLOW[colored],
          )}
          aria-hidden="true"
        />
      ) : null}
      <div className="relative flex items-start justify-between gap-3">
        <p className={cn("text-sm font-medium", solid ? "opacity-80" : "text-fg-muted")}>{label}</p>
        {icon ? (
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-5",
              solid
                ? "bg-white/18"
                : colored
                  ? TONE_TILE[colored]
                  : "bg-gradient-to-br from-accent-100 to-accent-200 text-accent-700",
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="relative mt-2 text-2xl leading-tight font-extrabold tracking-tight tabular-nums sm:text-[28px]">
        {typeof value === "string" ? <Amount text={value} /> : value}
      </p>
      {hint ? (
        <p className={cn("relative mt-1 text-xs", solid ? "opacity-75" : "text-fg-subtle")}>{hint}</p>
      ) : null}
    </Card>
  );
}
