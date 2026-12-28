import { COMPANY } from "@/lib/company";
import { ArrowLeft, Check, ChevronDown, Play } from "@/components/icons";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/site/site-footer";
import { Tilt3D } from "@/components/site/tilt-3d";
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
 * Everything pictured here is real: screenshots taken from the app (public/landing/home) and
 * dishes from Brielle's menu on Spotifood, with their names and prices as listed there.
 */
const NIGHT = [
  { key: "seated", img: "/landing/home/menu-phone.webp", phone: true },
  { key: "kitchen", img: "/landing/home/orders.webp", phone: false },
  { key: "floor", img: "/landing/home/floor.webp", phone: false },
  { key: "close", img: "/landing/home/reports.webp", phone: false },
] as const;

/** Brielle's dishes (thousand toman, as on its menu). */
const DISHES = [
  { img: "rockshrimp", fa: "راک شریمپ", en: "Rock Shrimp", price: 1319 },
  { img: "kashk", fa: "کشک بادمجان", en: "Kashke Bademjan", price: 619 },
  { img: "pepperoni", fa: "پیتزا پپرونی", en: "Pepperoni Pizza", price: 1299 },
  { img: "mirza", fa: "میرزا قاسمی", en: "Mirza Ghasemi", price: 639 },
  { img: "baconavocado", fa: "سالاد بیکن و آووکادو", en: "Bacon Avocado Salad", price: 1200 },
  { img: "greek", fa: "سالاد یونانی", en: "Greek Salad", price: 1190 },
] as const;

const GROUPS = [
  { key: "room", items: ["waiter", "reservations", "club", "team"] },
  { key: "back", items: ["pos", "inventory", "offline", "branches"] },
  { key: "outside", items: ["online", "delivery", "apps", "bots"] },
] as const;

const FAQ = ["app", "pay", "cash", "hardware", "offline", "branches", "menu"] as const;

export default async function LandingPage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const h = await getTranslations("landing.home");
  const persian = locale === "fa" || locale === "ar";
  const nf = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : locale === "ar" ? "ar" : "en-US");

  return (
    <div className="min-h-dvh bg-bg">
      <Suspense fallback={null}>
        <SiteJsonLd locale={locale} description={t("metaDescription")} />
      </Suspense>
      <SiteHeader home />

      <main>
        {/* ── Opening: warm, appetising, real (the guest menu and real dishes) ── */}
        <section className="relative isolate overflow-hidden bg-bg">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-12 lg:pt-20 lg:pb-24">
            <div className="lg:col-span-6">
              <h1 className="text-[2.5rem] leading-[1.15] font-bold tracking-tight text-balance text-fg sm:text-[3.5rem]">
                {h("hero.title")}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-9 text-pretty text-fg-muted sm:text-xl sm:leading-10">
                {h("hero.lead")}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="/signup" className={buttonClasses("accent", "lg", "px-7")}>
                  {t("ctaPrimary")}
                  <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
                </Link>
                <a href={getPathname({ href: "/demo", locale })} className={buttonClasses("secondary", "lg")}>
                  {h("hero.demo")}
                </a>
                <Link
                  href="/how-it-works"
                  className="inline-flex h-12 items-center gap-2.5 px-2 font-semibold text-fg-muted transition-colors hover:text-fg"
                >
                  <span className="grid size-9 place-items-center rounded-full border border-border-strong text-fg">
                    <Play className="size-3.5 translate-x-px fill-current" aria-hidden="true" />
                  </span>
                  {h("hero.video")}
                </Link>
              </div>
              <p className="mt-6 text-sm text-fg-muted">{h("hero.note")}</p>
            </div>
            <HeroScene alt={h("hero.phoneAlt")} />
          </div>
        </section>

        {/* ── Real restaurants on Spotifood (read at request time: no database at build) ── */}
        <Suspense fallback={null}>
          <RestaurantsStrip locale={locale} />
        </Suspense>

        {/* ── A working night, from the first table to closing time ── */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-[2.75rem] sm:leading-tight">
              {h("night.title")}
            </h2>
            <p className="mt-4 text-lg leading-8 text-fg-muted">{h("night.lead")}</p>
          </div>
          <ol className="mt-12 space-y-6 sm:mt-14">
            {NIGHT.map(({ key, img, phone }, i) => (
              <li
                key={key}
                className={cn(
                  "grid items-center gap-8 overflow-hidden rounded-3xl p-6 sm:p-10 lg:grid-cols-12 lg:gap-12",
                  i % 2 === 0 ? "bg-surface-2" : "border border-border bg-surface",
                )}
              >
                <div className={cn("lg:col-span-5", i % 2 === 1 && "lg:order-last")}>
                  <p className="inline-flex rounded-full bg-surface px-3 py-1 text-sm font-semibold text-fg-muted tabular-nums ring-1 ring-border">
                    <span dir="ltr">{h(`night.${key}.time`)}</span>
                  </p>
                  <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                    {h(`night.${key}.title`)}
                  </h3>
                  <p className="mt-4 text-base leading-8 text-fg-muted sm:text-lg sm:leading-9">
                    {h(`night.${key}.body`)}
                  </p>
                </div>
                <Tilt3D scroll={18} pointer={4} className="lg:col-span-7">
                  {phone ? (
                    <PhoneFrame
                      src={img}
                      alt={h(`night.${key}.alt`)}
                      width={585}
                      height={996}
                      className="mx-auto w-60 sm:w-72"
                    />
                  ) : (
                    <BrowserFrame src={img} alt={h(`night.${key}.alt`)} />
                  )}
                </Tilt3D>
              </li>
            ))}
          </ol>
        </section>

        {/* ── A real menu: Brielle's dishes, as its guests see them ── */}
        <section className="border-y border-border bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                  {h("food.title")}
                </h2>
                <p className="mt-4 text-lg leading-8 text-fg-muted">{h("food.body")}</p>
              </div>
              <Link
                href="/r/brielle"
                className="inline-flex items-center gap-1.5 font-semibold text-accent-text hover:underline"
              >
                {h("food.cta")}
                <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {DISHES.map((d) => (
                <li key={d.img}>
                  <img
                    src={`/landing/home/dish-${d.img}.webp`}
                    alt={persian ? d.fa : d.en}
                    width={640}
                    height={640}
                    loading="lazy"
                    className="aspect-square w-full rounded-2xl bg-[#f2f2f2] object-cover transition duration-500 hover:scale-[1.03]"
                  />
                  <p className="mt-3 text-sm font-semibold" dir="auto">
                    {persian ? d.fa : d.en}
                  </p>
                  <p className="text-sm text-fg-muted tabular-nums">
                    {nf.format(d.price * 1000)} {h("food.toman")}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Everything else in the same subscription, grouped by where it is used ── */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{h("more.title")}</h2>
            <p className="mt-4 text-lg leading-8 text-fg-muted">{h("more.lead")}</p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {GROUPS.map((g) => (
              <div key={g.key} className="rounded-3xl border border-border bg-surface p-6 sm:p-7">
                <h3 className="text-lg font-semibold">{h(`more.groups.${g.key}`)}</h3>
                <ul className="mt-5 space-y-4">
                  {g.items.map((k) => (
                    <li key={k} className="flex gap-3">
                      <Check
                        className="mt-1 size-4 shrink-0 text-fg-subtle"
                        weight="bold"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="block font-semibold">{h(`more.items.${k}.title`)}</span>
                        <span className="mt-0.5 block text-sm leading-6 text-fg-muted">
                          {h(`more.items.${k}.body`)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ── The full video ── */}
        <section className="px-4 sm:px-6">
          <Link
            href="/how-it-works"
            className="group relative mx-auto grid max-w-6xl items-center gap-8 overflow-hidden rounded-3xl bg-[#171412] p-6 text-white sm:p-10 lg:grid-cols-12"
          >
            <span className="relative lg:col-span-5">
              <span className="block text-3xl font-bold tracking-tight sm:text-4xl">{h("video.title")}</span>
              <span className="mt-4 block text-lg leading-8 text-white/70">{h("video.body")}</span>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold text-white underline-offset-4 group-hover:underline">
                {h("video.cta")}
                <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
              </span>
            </span>
            <span className="relative block overflow-hidden rounded-2xl ring-1 ring-white/10 lg:col-span-7">
              <img
                src="/videos/spotifood-how-it-works.jpg"
                alt=""
                width={1280}
                height={720}
                loading="lazy"
                className="aspect-video w-full object-cover transition duration-700 group-hover:scale-[1.02]"
              />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-16 place-items-center rounded-full bg-white text-[#171412] shadow-lg transition-transform group-hover:scale-105 sm:size-[4.5rem]">
                  <Play className="size-6 translate-x-0.5 fill-current" aria-hidden="true" />
                </span>
              </span>
            </span>
          </Link>
        </section>

        {/* ── Made for Iran ── */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {h("iran.title")}
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {(["p1", "p2", "p3"] as const).map((k) => (
              <div key={k} className="border-t border-border-strong pt-5">
                <h3 className="text-lg font-semibold">{h(`iran.${k}Title`)}</h3>
                <p className="mt-3 leading-8 text-fg-muted">{h(`iran.${k}`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── FAQ ─────────────────────────────────────────── */}
        <section id="faq" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="grid gap-8 lg:grid-cols-12">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:col-span-4">{t("faqTitle")}</h2>
            <div className="lg:col-span-8">
              {FAQ.map((k) => (
                <details
                  key={k}
                  className="group border-t border-border py-5 last:border-b [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                    {t(`faq.${k}.q`)}
                    <ChevronDown
                      className="size-5 shrink-0 text-fg-subtle transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-3 leading-8 text-fg-muted">{t(`faq.${k}.a`)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Last word + contact (phone and address appear once real ones are set) ── */}
        <section id="contact" className="scroll-mt-20 px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-accent px-6 py-12 text-accent-fg sm:px-12 sm:py-16">
            <img
              src="/landing/home/plate-margherita.webp"
              alt=""
              width={900}
              height={900}
              loading="lazy"
              className="pointer-events-none absolute -end-24 -bottom-28 hidden w-[26rem] rotate-12 drop-shadow-xl md:block"
            />
            <div className="relative max-w-xl">
              <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-[2.75rem] sm:leading-tight">
                {h("final.title")}
              </h2>
              <p className="mt-4 text-lg leading-8 text-white/85">{h("final.body")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center gap-2 rounded-[11px] bg-white px-7 font-semibold text-[#1b1714] transition-colors hover:bg-white/90"
                >
                  {t("ctaPrimary")}
                  <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
                </Link>
                <a
                  href={getPathname({ href: "/demo", locale })}
                  className="inline-flex h-12 items-center rounded-[11px] px-6 font-semibold text-white ring-1 ring-white/40 transition-colors hover:bg-white/10"
                >
                  {h("hero.demo")}
                </a>
              </div>
              <p className="mt-10 text-sm text-white/85">
                {h("contact.short")}{" "}
                <a
                  href={`mailto:${COMPANY.email}`}
                  dir="ltr"
                  className="font-bold text-white underline underline-offset-4"
                >
                  {COMPANY.email}
                </a>
                {COMPANY.phone && COMPANY.phoneE164 ? (
                  <>
                    {" • "}
                    <a href={`tel:${COMPANY.phoneE164}`} dir="ltr" className="font-bold text-white underline">
                      {COMPANY.phone}
                    </a>
                  </>
                ) : null}
                {COMPANY.address ? <> • {persian ? COMPANY.address.fa : COMPANY.address.en}</> : null}
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

/** Hero picture: the guest menu on a phone between real pizzas from the same menu. */
function HeroScene({ alt }: { alt: string }) {
  return (
    <Tilt3D
      pointer={9}
      enter={[12, -16]}
      className="mx-auto h-[26rem] w-full max-w-lg sm:h-[34rem] lg:col-span-6 lg:max-w-none"
      innerClassName="relative h-full w-full"
    >
      <img
        src="/landing/home/plate-pepperoni.webp"
        alt=""
        width={900}
        height={900}
        className="absolute end-[-4%] top-[2%] w-[58%] rotate-[14deg] [transform:translateZ(20px)] drop-shadow-[0_30px_40px_rgba(80,30,0,0.28)]"
      />
      <img
        src="/landing/home/plate-chickenpizza.webp"
        alt=""
        width={900}
        height={900}
        className="absolute start-[-6%] bottom-[2%] w-[46%] -rotate-12 [transform:translateZ(50px)] drop-shadow-[0_30px_40px_rgba(80,30,0,0.25)]"
      />
      <PhoneFrame
        src="/landing/home/hero-phone.webp"
        alt={alt}
        width={600}
        height={955}
        priority
        className="absolute top-1/2 left-1/2 w-52 -translate-x-1/2 -translate-y-1/2 -rotate-3 [transform:translateZ(110px)] sm:w-64"
      />
    </Tilt3D>
  );
}

/** A real phone screenshot in a plain device frame (no invented content around it). */
function PhoneFrame({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[2.4rem] border-[7px] border-[#1c1c1e] bg-white shadow-[0_40px_70px_-30px_rgba(60,25,0,0.55)]",
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className="w-full"
      />
    </div>
  );
}

/** A real dashboard screenshot in a light browser frame. */
function BrowserFrame({ src, alt }: { src: string; alt: string }): ReactNode {
  return (
    <div className="overflow-hidden rounded-2xl bg-surface shadow-[0_30px_60px_-30px_rgba(60,25,0,0.45)] ring-1 ring-black/5">
      <div className="flex h-9 items-center gap-1.5 border-b border-border bg-surface-2 px-4" dir="ltr">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ms-3 rounded-md bg-surface px-3 py-0.5 text-[11px] text-fg-subtle">
          spotifood.ir/dashboard
        </span>
      </div>
      <img src={src} alt={alt} width={1600} height={858} loading="lazy" className="w-full" />
    </div>
  );
}

/** The real restaurants of the public guide (left out while there are fewer than two). */
async function RestaurantsStrip({ locale }: { locale: string }) {
  await connection();
  const [t, all] = await Promise.all([getTranslations("landing"), getDirectory().catch(() => [])]);
  const places = all.slice(0, 14);
  if (places.length < 2) return null;
  return (
    <section className="border-y border-border bg-surface py-8">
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
