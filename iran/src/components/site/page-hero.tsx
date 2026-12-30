import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Shapes3D } from "@/components/site/shapes-3d";

/**
 * The public pages' header: a band in a slow warm gradient, the title in a gradient, a plain
 * sentence under it and, on wide screens, a real dish from Brielle's menu swaying at the edge.
 */
export function PageHero({
  title,
  subtitle,
  plate,
  children,
  className,
  compact = false,
  width = "max-w-6xl",
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  /** A cut-out plate from public/landing/home (plate-<name>.webp). */
  plate?: "pepperoni" | "margherita" | "chickenpizza" | "baconavocado";
  children?: ReactNode;
  className?: string;
  /** Tighter on phones, subtitle hidden there (the directory, where the results matter first). */
  compact?: boolean;
  /** Width of the content column, to line up with the page below. */
  width?: string;
}) {
  return (
    <section
      className={cn("relative isolate overflow-hidden border-b border-border bg-surface-2", className)}
    >
      <div aria-hidden="true" className="home-mesh pointer-events-none absolute inset-0 -z-10" />
      <Shapes3D set="page" />
      {plate ? (
        <img
          src={`/landing/home/plate-${plate}.webp`}
          alt=""
          width={900}
          height={900}
          className="home-sway pointer-events-none absolute -end-20 -top-16 -z-10 hidden w-80 drop-shadow-[0_30px_40px_rgba(80,30,0,0.25)] lg:block xl:-end-10 xl:w-96"
        />
      ) : null}
      <div
        className={cn("mx-auto px-4 sm:px-6 sm:pt-16 sm:pb-14", width, compact ? "pt-5 pb-3" : "pt-10 pb-10")}
      >
        <h1
          className={cn(
            "home-gradient-text max-w-3xl pb-1 font-bold",
            compact ? "text-2xl" : "text-3xl",
            "leading-tight tracking-tight text-balance text-fg sm:text-[2.75rem]",
          )}
        >
          {title}
        </h1>
        {subtitle ? (
          <p
            className={cn(
              "mt-4 max-w-2xl text-base",
              compact && "max-sm:hidden",
              "leading-8 text-pretty text-fg-muted sm:text-lg",
            )}
          >
            {subtitle}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
