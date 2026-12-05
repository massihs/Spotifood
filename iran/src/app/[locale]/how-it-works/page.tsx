import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { buttonClasses } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  Boxes,
  Calculator,
  ChartColumn,
  ChefHat,
  HeartHandshake,
  QrCode,
  Sparkles,
  Users,
} from "@/components/icons";
import { HowVideo } from "./how-video";

type Props = PageProps<"/[locale]/how-it-works">;

/** Chapters of the video: start (seconds) and translation key. */
const CHAPTERS = [
  [12, "setup", Sparkles],
  [55, "guests", QrCode],
  [91, "kitchen", ChefHat],
  [120, "pos", Calculator],
  [140, "growth", HeartHandshake],
  [171, "stock", Boxes],
  [197, "reports", ChartColumn],
  [217, "team", Users],
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing.howPage" });
  return {
    title: { absolute: t("metaTitle") },
    description: t("subtitle"),
    openGraph: { images: [{ url: "/videos/spotifood-how-it-works.jpg", width: 1280, height: 720 }] },
  };
}

/** "How Spotifood works": the full product video, by chapter. */
export default async function HowItWorksPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing.howPage");
  const chapters = CHAPTERS.map(([at, key]) => ({ at, label: t(`chapters.${key}`) }));
  return (
    <div className="min-h-dvh bg-bg">
      <SiteHeader active="how" />
      <main className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="girih girih-fade pointer-events-none absolute inset-x-0 top-0 h-96 text-accent opacity-20"
        />
        <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 sm:pt-20">
          <p className="kashi-btn kashi-frame mx-auto w-fit px-3.5 py-1 text-xs font-bold text-accent-text shadow-[var(--shadow-soft)] [--cut:5px] [--kashi-fill:var(--surface)]">
            {t("eyebrow")}
          </p>
          <h1 className="mt-4 text-center text-3xl font-black tracking-tight text-balance sm:text-5xl">
            {t("title")}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-center text-base text-pretty text-fg-muted sm:text-lg">
            {t("subtitle")}
          </p>
          <HowVideo
            src="/videos/spotifood-how-it-works.mp4"
            poster="/videos/spotifood-how-it-works.jpg"
            chapters={chapters}
            chaptersTitle={t("chaptersTitle")}
            note={locale === "fa" ? null : t("persianNote")}
          />
          {/* The same story in words: what each part does and how. */}
          <section className="mt-20">
            <h2 className="text-center text-2xl font-black tracking-tight sm:text-4xl">
              {t("explainTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-fg-muted sm:text-lg">
              {t("explainSubtitle")}
            </p>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CHAPTERS.map(([, key, Icon], i) => (
                <li key={key} className="rounded-3xl border border-border bg-surface p-5">
                  <div className="flex items-center gap-3">
                    <span className="kashi-tile grid size-11 shrink-0 place-items-center bg-accent-soft text-accent-text">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold text-fg-subtle">{t("step", { n: i + 1 })}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{t(`chapters.${key}`)}</h3>
                  <p className="mt-2 text-sm leading-7 text-fg-muted">{t(`details.${key}`)}</p>
                </li>
              ))}
            </ol>
          </section>
          <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
            <Link href="/signup" className={buttonClasses("accent", "lg")}>
              {t("ctaSignup")}
            </Link>
            <Link href="/demo" className={buttonClasses("secondary", "lg")}>
              {t("ctaDemo")}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
