import { COMPANY } from "@/lib/company";
import { ArrowLeft, ChevronDown, Play } from "@/components/icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { buttonClasses } from "@/components/ui/button";
import { getPathname, Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { getDirectory } from "@/server/modules/directory/cache";
import { PlaceInitials } from "@/components/ui/place-initials";
import { JsonLd } from "@/components/site/json-ld";
import { pageUrl } from "@/lib/site-url";
import { env } from "@/server/env";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return { title: { absolute: t("metaTitle") }, description: t("metaDescription") };
}

/**
 * A working night, told in four moments, each with a real screenshot of the product
 * (public/landing/home, taken from the app itself: no mock-ups, no invented numbers).
 */
const NIGHT = [
  { key: "seated", img: "/landing/home/menu-phone.webp", phone: true },
  { key: "kitchen", img: "/landing/home/orders.webp", phone: false },
  { key: "floor", img: "/landing/home/floor.webp", phone: false },
  { key: "close", img: "/landing/home/reports.webp", phone: false },
] as const;

const MORE = [
  "pos",
  "waiter",
  "online",
  "delivery",
  "reservations",
  "club",
  "inventory",
  "branches",
  "apps",
  "bots",
  "offline",
  "team",
] as const;

const FAQ = ["app", "pay", "cash", "hardware", "offline", "branches", "menu"] as const;

export default async function LandingPage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const h = await getTranslations("landing.home");

  return (
    <div className="min-h-dvh bg-bg">
      <Suspense fallback={null}>
        <SiteJsonLd locale={locale} description={t("metaDescription")} />
      </Suspense>
      <SiteHeader home />

      <main>
        {/* ── Opening: what it is, in plain words, then the real kitchen screen ── */}
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-20">
          <h1 className="max-w-4xl text-[2.6rem] leading-[1.12] font-black tracking-tight text-balance sm:text-6xl lg:text-7xl">
            {h("hero.title")}
          </h1>
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <p className="text-lg leading-9 text-pretty text-fg-muted lg:col-span-7">{h("hero.lead")}</p>
            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:justify-end">
              <Link href="/signup" className={buttonClasses("accent", "lg", "px-7")}>
                {t("ctaPrimary")}
                <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
              </Link>
              <p className="text-sm text-fg-muted">
                <a
                  href={getPathname({ href: "/demo", locale })}
                  className="font-semibold text-fg underline decoration-border-strong underline-offset-4 hover:decoration-fg"
                >
                  {h("hero.demo")}
                </a>
                <span className="mx-2 text-fg-subtle">/</span>
                <Link
                  href="/how-it-works"
                  className="font-semibold text-fg underline decoration-border-strong underline-offset-4 hover:decoration-fg"
                >
                  {h("hero.video")}
                </Link>
              </p>
            </div>
          </div>
          <Figure
            src="/landing/home/kitchen.webp"
            width={1600}
            height={858}
            caption={h("hero.caption")}
            className="mt-12 sm:mt-16"
            priority
          />
        </section>

        {/* ── Real restaurants on Spotifood (read at request time: no database at build) ── */}
        <Suspense fallback={null}>
          <RestaurantsStrip locale={locale} />
        </Suspense>

        {/* ── A working night, from the first table to closing time ── */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-28">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-black tracking-tight text-balance sm:text-5xl">
              {h("night.title")}
            </h2>
            <p className="mt-4 text-lg leading-8 text-fg-muted">{h("night.lead")}</p>
          </div>
          <ol className="mt-12 sm:mt-16">
            {NIGHT.map(({ key, img, phone }, i) => (
              <li
                key={key}
                className="grid items-center gap-8 border-t border-border py-10 sm:py-14 lg:grid-cols-12 lg:gap-12"
              >
                <div className={cn("lg:col-span-5", i % 2 === 1 && "lg:order-last")}>
                  <p className="text-sm font-bold text-accent-text tabular-nums">
                    <span dir="ltr">{h(`night.${key}.time`)}</span>
                  </p>
                  <h3 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                    {h(`night.${key}.title`)}
                  </h3>
                  <p className="mt-4 text-base leading-8 text-fg-muted sm:text-lg sm:leading-9">
                    {h(`night.${key}.body`)}
                  </p>
                </div>
                <div className="lg:col-span-7">
                  {phone ? (
                    <div className="mx-auto w-64 overflow-hidden rounded-[2.4rem] border-[7px] border-[#1c1c1e] bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] sm:w-72">
                      <img
                        src={img}
                        alt={h(`night.${key}.alt`)}
                        width={585}
                        height={1170}
                        loading="lazy"
                        className="w-full"
                      />
                    </div>
                  ) : (
                    <Figure src={img} width={1600} height={858} alt={h(`night.${key}.alt`)} />
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ── Everything else in the same subscription: a plain list, no icon tiles ── */}
        <section id="features" className="scroll-mt-20 border-y border-border bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-3xl font-black tracking-tight text-balance sm:text-4xl">
                {h("more.title")}
              </h2>
              <p className="mt-4 leading-8 text-fg-muted">{h("more.lead")}</p>
            </div>
            <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
              {MORE.map((k) => (
                <div key={k} className="border-t border-border py-4">
                  <dt className="font-bold">{h(`more.items.${k}.title`)}</dt>
                  <dd className="mt-1 text-sm leading-7 text-fg-muted">{h(`more.items.${k}.body`)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── The full video, for those who have four minutes ── */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <Link
            href="/how-it-works"
            className="group grid items-center gap-6 overflow-hidden rounded-2xl border border-border bg-surface p-3 transition hover:border-border-strong sm:grid-cols-2 sm:gap-10 sm:p-4"
          >
            <span className="relative block overflow-hidden rounded-xl bg-ink">
              <img
                src="/videos/spotifood-how-it-works.jpg"
                alt=""
                width={1280}
                height={720}
                loading="lazy"
                className="aspect-video w-full object-cover opacity-90 transition duration-500 group-hover:opacity-100"
              />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-14 place-items-center rounded-full bg-white/90 text-[#141414] transition group-hover:scale-105">
                  <Play className="size-6 translate-x-0.5 fill-current" aria-hidden="true" />
                </span>
              </span>
            </span>
            <span className="block px-2 pb-3 sm:px-0 sm:pb-0">
              <span className="block text-2xl font-black tracking-tight sm:text-3xl">{h("video.title")}</span>
              <span className="mt-3 block leading-8 text-fg-muted">{h("video.body")}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-accent-text">
                {h("video.cta")}
                <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
              </span>
            </span>
          </Link>
        </section>

        {/* ── Made for Iran, said in sentences ── */}
        <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 sm:px-6 sm:pb-24 lg:grid-cols-12">
          <h2 className="text-3xl font-black tracking-tight text-balance sm:text-4xl lg:col-span-4">
            {h("iran.title")}
          </h2>
          <div className="space-y-5 text-lg leading-9 text-fg-muted lg:col-span-8">
            <p>{h("iran.p1")}</p>
            <p>{h("iran.p2")}</p>
            <p>{h("iran.p3")}</p>
          </div>
        </section>

        {/* ── FAQ ─────────────────────────────────────────── */}
        <section id="faq" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="grid gap-8 lg:grid-cols-12">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl lg:col-span-4">{t("faqTitle")}</h2>
            <div className="lg:col-span-8">
              {FAQ.map((k) => (
                <details
                  key={k}
                  className="group border-t border-border py-5 last:border-b [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
                    {t(`faq.${k}.q`)}
                    <ChevronDown
                      className="size-5 shrink-0 text-fg-subtle transition group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-3 leading-8 text-fg-muted">{t(`faq.${k}.a`)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Contact: only what is real (phone and address appear once they are set) ── */}
        <section id="contact" className="scroll-mt-20 border-t border-border">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl lg:col-span-4">
              {h("contact.title")}
            </h2>
            <div className="lg:col-span-8">
              <p className="text-lg leading-9 text-fg-muted">{h("contact.body")}</p>
              <ul className="mt-6 space-y-2 text-lg">
                <li>
                  <a
                    href={`mailto:${COMPANY.email}`}
                    dir="ltr"
                    className="font-bold underline decoration-border-strong underline-offset-4 hover:decoration-fg"
                  >
                    {COMPANY.email}
                  </a>
                </li>
                {COMPANY.phone && COMPANY.phoneE164 ? (
                  <li>
                    <a
                      href={`tel:${COMPANY.phoneE164}`}
                      dir="ltr"
                      className="font-bold underline decoration-border-strong underline-offset-4 hover:decoration-fg"
                    >
                      {COMPANY.phone}
                    </a>
                  </li>
                ) : null}
                {COMPANY.address ? (
                  <li className="text-fg-muted">
                    {locale === "fa" || locale === "ar" ? COMPANY.address.fa : COMPANY.address.en}
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Last word ───────────────────────────────────── */}
        <section className="border-t border-border bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-black tracking-tight text-balance sm:text-4xl">
                {h("final.title")}
              </h2>
              <p className="mt-4 text-lg leading-8 text-fg-muted">{h("final.body")}</p>
            </div>
            <Link href="/signup" className={buttonClasses("accent", "lg", "px-8")}>
              {t("ctaPrimary")}
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

/** A real screenshot of the product with a short caption under it, like a figure in an article. */
function Figure({
  src,
  width,
  height,
  caption,
  alt = "",
  className,
  priority = false,
}: {
  src: string;
  width: number;
  height: number;
  caption?: string;
  alt?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-[0_24px_60px_-34px_rgba(0,0,0,0.35)]">
        <img
          src={src}
          alt={alt || caption || ""}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className="w-full"
        />
      </div>
      {caption ? <figcaption className="mt-3 text-sm text-fg-muted">{caption}</figcaption> : null}
    </figure>
  );
}

/** The real restaurants of the public guide (left out while there are fewer than two). */
async function RestaurantsStrip({ locale }: { locale: string }) {
  await connection();
  const [t, all] = await Promise.all([getTranslations("landing"), getDirectory().catch(() => [])]);
  const places = all.slice(0, 14);
  if (places.length < 2) return null;
  return (
    <section className="mt-16 border-y border-border py-8 sm:mt-24">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        <p className="text-sm font-semibold text-fg-muted">{t("onSpotifood.title")}</p>
        <Link href="/restaurants" className="text-sm font-semibold text-accent-text hover:underline">
          {t("onSpotifood.all")}
        </Link>
      </div>
      <div className="landing-marquee-mask mt-5 overflow-hidden" dir="ltr">
        <ul className="landing-marquee flex w-max gap-3">
          {[...places, ...places].map((r, i) => (
            <li
              key={`${r.id}-${i}`}
              aria-hidden={i >= places.length ? true : undefined}
              className={i >= places.length ? "landing-dup" : undefined}
            >
              <Link
                href={`/r/${r.slug}`}
                tabIndex={i >= places.length ? -1 : undefined}
                className="flex items-center gap-3 rounded-2xl bg-bg py-2 ps-2 pe-4 ring-1 ring-border transition hover:ring-border-strong"
              >
                <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white ring-1 ring-black/5">
                  {r.logo ? (
                    <img src={r.logo} alt="" loading="lazy" className="size-full object-contain p-0.5" />
                  ) : (
                    <PlaceInitials name={r.name} />
                  )}
                </span>
                <span dir="auto" className="text-sm font-semibold whitespace-nowrap">
                  {r.name}
                  {r.city ? (
                    <span className="block text-xs font-normal text-fg-muted">
                      {locale === "fa" || locale === "ar" ? r.city.fa : r.city.en}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Structured data with the real site address, read per request (never the build machine's). */
async function SiteJsonLd({ locale, description }: { locale: string; description: string }) {
  await connection();
  const base = env().APP_URL.replace(/\/$/, "");
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Spotifood",
        url: pageUrl(base, locale),
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, Windows, macOS, Android, iOS",
        description,
        inLanguage: locale,
        publisher: {
          "@type": "Organization",
          name: "Spotifood",
          url: base,
          logo: `${base}/icons/icon-512.png`,
        },
      }}
    />
  );
}
