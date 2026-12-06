"use client";

import { ArrowLeft, Home, RotateCcw } from "@/components/icons";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/cn";

/**
 * Full-page "page not found" / "something went wrong", in the brand's look: the logo, one of
 * Brielle's pizzas, what happened in one line, and the ways out (try again, back, home).
 */
export function ErrorScreen({
  kind,
  digest,
  onRetry,
}: {
  kind: "notFound" | "error";
  digest?: string;
  onRetry?: () => void;
}) {
  const t = useTranslations("errors");
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-bg px-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-accent-100 via-accent-50 to-transparent"
      />
      <header className="relative mx-auto w-full max-w-lg py-6">
        <Link href="/" aria-label="Spotifood" className="inline-block">
          <Logo />
        </Link>
      </header>
      <main className="relative mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center pb-24 text-center">
        <img
          src={
            kind === "notFound"
              ? "/landing/home/plate-margherita.webp"
              : "/landing/home/plate-chickenpizza.webp"
          }
          alt=""
          width={900}
          height={900}
          className="w-44 -rotate-12 drop-shadow-[0_25px_35px_rgba(80,30,0,0.28)] sm:w-52"
        />
        <p className="mt-8 text-sm font-bold tracking-widest text-accent-600 tabular-nums">
          {kind === "notFound" ? "404" : t("errorCode")}
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-balance text-accent-900 sm:text-4xl">
          {kind === "notFound" ? t("notFoundTitle") : t("errorTitle")}
        </h1>
        <p className="mt-3 max-w-sm text-pretty text-fg-muted">
          {kind === "notFound" ? t("notFoundBody") : t("errorBody")}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {onRetry ? (
            <button type="button" onClick={onRetry} className={buttonClasses("primary", "lg")}>
              <RotateCcw className="size-4" aria-hidden="true" />
              {t("retry")}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => history.back()}
            className={buttonClasses(onRetry ? "secondary" : "primary", "lg")}
          >
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
            {t("back")}
          </button>
          <Link href="/" className={cn(buttonClasses("ghost", "lg"))}>
            <Home className="size-4" aria-hidden="true" />
            {t("home")}
          </Link>
        </div>
        {digest ? (
          <p className="mt-8 text-xs text-fg-subtle" dir="ltr">
            {t("reference")}: {digest}
          </p>
        ) : null}
      </main>
    </div>
  );
}
