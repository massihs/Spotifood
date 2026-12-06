import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The public pages' header, in the home page's style: a warm peach band, a brown-orange title,
 * a plain sentence under it and, on wide screens, a real dish from Brielle's menu at the edge.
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
      className={cn(
        "relative isolate overflow-hidden bg-gradient-to-b from-accent-100 via-accent-50 to-bg",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="girih girih-fade pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 text-accent-700 opacity-[0.08]"
      />
      {plate ? (
        <img
          src={`/landing/home/plate-${plate}.webp`}
          alt=""
          width={900}
          height={900}
          className="pointer-events-none absolute -end-20 -top-16 -z-10 hidden w-80 rotate-12 drop-shadow-[0_30px_40px_rgba(80,30,0,0.25)] lg:block xl:-end-10 xl:w-96"
        />
      ) : null}
      <div
        className={cn("mx-auto px-4 sm:px-6 sm:pt-16 sm:pb-14", width, compact ? "pt-5 pb-3" : "pt-10 pb-10")}
      >
        <h1
          className={cn(
            "max-w-3xl font-black",
            compact ? "text-2xl" : "text-3xl",
            "leading-tight tracking-tight text-balance text-accent-900 sm:text-5xl",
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
