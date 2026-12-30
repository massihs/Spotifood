import { cn } from "@/lib/cn";
import { Amount } from "./amount";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "ui-card relative rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]",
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
    <div className="card-head flex flex-wrap items-start justify-between gap-4 rounded-t-2xl border-b border-border px-5 py-4">
      <div className="min-w-0">
        <h2 className="text-[15px] font-bold text-fg">{title}</h2>
        {description ? <p className="mt-0.5 text-sm text-fg-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** The tile palette's names, accepted by StatCard's `tone`: they colour the card's icon tile. */
export type Tone =
  "violet" | "sky" | "amber" | "rose" | "teal" | "orange" | "emerald" | "fuchsia" | "indigo" | "lime";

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
  /** "ink" / "accent" / "gradient": a solid card for the one figure that leads a row. Other
      tones are accepted for older call sites and look like the default card. */
  tone?: "default" | "ink" | "accent" | "gradient" | Tone;
}) {
  const solid = tone === "ink" || tone === "accent" || tone === "gradient";
  // Palette tones colour the icon tile; the default card uses the brand colour.
  const tint = solid || tone === "default" ? "var(--accent)" : `var(--color-tone-${tone})`;
  return (
    <Card
      style={{ "--tint": tint } as CSSProperties}
      className={cn(
        "p-5",
        tone === "ink" && "border-transparent bg-ink text-ink-fg shadow-none",
        tone === "accent" && "border-transparent bg-accent text-accent-fg shadow-none",
        tone === "gradient" &&
          "border-transparent bg-[linear-gradient(135deg,var(--accent),color-mix(in_oklab,var(--accent)_55%,var(--color-tone-rose)))] text-accent-fg shadow-[0_18px_36px_-22px_var(--accent)]",
      )}
    >
      <div className="flex items-center gap-2.5">
        {icon ? (
          <span
            className={cn(
              "stat-tile grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-[18px]",
              solid ? "bg-white/15" : "bg-[color-mix(in_oklab,var(--tint)_13%,transparent)] text-(--tint)",
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        <p className={cn("min-w-0 text-sm", solid ? "opacity-85" : "text-fg-muted")}>{label}</p>
      </div>
      <p className="mt-3 text-2xl leading-tight font-bold tabular-nums sm:text-[27px]">
        {typeof value === "string" ? <Amount text={value} /> : value}
      </p>
      {hint ? <p className={cn("mt-1 text-xs", solid ? "opacity-75" : "text-fg-subtle")}>{hint}</p> : null}
    </Card>
  );
}
