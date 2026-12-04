import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { buttonClasses } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { HowVideo } from "./how-video";

type Props = PageProps<"/[locale]/how-it-works">;

/** Chapters of the video: start (seconds) and translation key. */
const CHAPTERS = [
  [12, "setup"],
  [55, "guests"],
  [91, "kitchen"],
  [120, "pos"],
  [140, "growth"],
  [171, "stock"],
  [197, "reports"],
  [217, "team"],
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
