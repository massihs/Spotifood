import { COMPANY } from "@/lib/company";
import {
  ArrowLeft,
  BellRing,
  ChefHat,
  Check,
  ChevronDown,
  CircleHelp,
  Flag,
  Layers,
  MoonStars,
  Play,
  QrCode,
  Rocket,
  UtensilsCrossed,
} from "@/components/icons";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Suspense, type ComponentType, type ReactNode } from "react";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/site/site-footer";
import { Tilt3D } from "@/components/site/tilt-3d";
import { Shapes3D } from "@/components/site/shapes-3d";
import { HomeEffects } from "@/components/site/home-effects";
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

const STEPS = [
  { key: "s1", Icon: UtensilsCrossed },
  { key: "s2", Icon: QrCode },
  { key: "s3", Icon: ChefHat },
] as const;

const H2 = "mt-4 text-3xl leading-tight font-bold tracking-tight text-balance sm:text-[2.75rem]";
const LEAD = "mt-4 text-lg leading-8 text-pretty text-fg-muted sm:text-xl sm:leading-9";

/** Section colours: one warm wash per card. */
const TINTS = [
  "var(--color-accent)",
  "var(--color-tone-teal)",
  "var(--color-tone-violet)",
  "var(--color-tone-rose)",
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
    <div className="site-page min-h-dvh bg-bg">
      <Suspense fallback={null}>
        <SiteJsonLd locale={locale} description={t("metaDescription")} />
      </Suspense>
      <SiteHeader home />
      <HomeEffects />

      <main>
        {/* ── Opening: warm, appetising, real (the guest menu and real dishes) ── */}
        <section className="relative isolate overflow-hidden bg-bg">
          <div aria-hidden="true" className="home-mesh pointer-events-none absolute inset-0 -z-10" />
          <Shapes3D set="hero" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-12 lg:pt-20 lg:pb-24">
            <div className="lg:col-span-6">
              <h1 className="home-rise home-gradient-text pb-1 text-[2.5rem] leading-[1.15] font-bold tracking-tight text-balance text-fg sm:text-[3.5rem]">
                {h("hero.title")}
              </h1>
              <p
                className="home-rise mt-6 max-w-xl text-lg leading-9 text-pretty text-fg-muted sm:text-xl sm:leading-10"
                style={{ "--i": 1 } as CSSProperties}
              >
                {h("hero.lead")}
              </p>
              <div
                className="home-rise mt-9 flex flex-wrap items-center gap-3"
                style={{ "--i": 2 } as CSSProperties}
              >
                <Link href="/signup" className={buttonClasses("accent", "lg", "home-ring btn-3d px-7")}>
                  {t("ctaPrimary")}
                  <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
                </Link>
                <a
                  href={getPathname({ href: "/demo", locale })}
                  className={buttonClasses("secondary", "lg", "lift-glow")}
                >
                  {h("hero.demo")}
                </a>
                <Link
                  href="/how-it-works"
                  className="group/play inline-flex h-12 items-center gap-2.5 px-2 font-semibold text-fg-muted transition-colors hover:text-fg"
                >
                  <span className="grid size-9 place-items-center rounded-full border border-border-strong text-fg transition-all duration-300 group-hover/play:scale-110 group-hover/play:border-accent group-hover/play:bg-accent group-hover/play:text-accent-fg">
                    <Play className="size-3.5 translate-x-px fill-current" aria-hidden="true" />
                  </span>
                  {h("hero.video")}
                </Link>
              </div>
              <p className="home-rise mt-6 text-sm text-fg-muted" style={{ "--i": 3 } as CSSProperties}>
                {h("hero.note")}
              </p>
            </div>
            <HeroScene
              alt={h("hero.phoneAlt")}
              notes={[
                { title: h("hero.notes.orderTitle"), body: h("hero.notes.orderBody"), icon: "order" },
                { title: h("hero.notes.paidTitle"), body: h("hero.notes.paidBody"), icon: "paid" },
              ]}
            />
          </div>
        </section>

        {/* ── Real restaurants on Spotifood (read at request time: no database at build) ── */}
        <Suspense fallback={null}>
          <RestaurantsStrip locale={locale} />
        </Suspense>

        {/* ── How to start, in three steps ── */}
        <section className="relative isolate mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
          <Shapes3D set="section" />
          <div className="home-reveal max-w-2xl">
            <Kicker icon={Rocket} tint={TINTS[0]}>
              {h("kicker.steps")}
            </Kicker>
            <h2 className={H2}>{h("steps.title")}</h2>
            <p className={LEAD}>{h("steps.lead")}</p>
          </div>
          <ol className="mt-10 grid gap-5 sm:mt-12 md:grid-cols-3">
            {STEPS.map(({ key, Icon }, i) => (
              <li
                key={key}
                data-tilt=""
                style={{ "--tint": TINTS[i] } as CSSProperties}
                className="home-reveal home-tint relative overflow-hidden rounded-3xl border border-border p-6 sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="home-num pointer-events-none absolute -end-1 top-1 text-[6.5rem] leading-none font-extrabold opacity-25 select-none"
                >
                  {nf.format(i + 1)}
                </span>
                <span className="icon-3d grid size-12 place-items-center rounded-2xl">
                  <Icon className="size-6" weight="fill" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-bold tracking-tight">
                  <span className="home-num me-1.5">{nf.format(i + 1)}.</span>
                  {h(`steps.${key}.title`)}
                </h3>
                <p className="mt-3 leading-8 text-fg-muted sm:text-[17px]">{h(`steps.${key}.body`)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ── A working night, from the first table to closing time ── */}
        <section
          id="how"
          className="relative isolate mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24"
        >
          <Shapes3D set="side" />
          <div className="home-reveal max-w-2xl">
            <Kicker icon={MoonStars} tint={TINTS[2]}>
              {h("kicker.night")}
            </Kicker>
            <h2 className={H2}>{h("night.title")}</h2>
            <p className={LEAD}>{h("night.lead")}</p>
          </div>
          <ol className="mt-12 space-y-6 sm:mt-14">
            {NIGHT.map(({ key, img, phone }, i) => (
              <li
                key={key}
                // Large screens: the cards stack on top of each other while scrolling.
                style={{ "--i": i, "--tint": TINTS[i % TINTS.length] } as CSSProperties}
                className={cn(
                  "home-reveal grid items-center gap-8 overflow-hidden rounded-3xl p-6 sm:p-10 lg:grid-cols-12 lg:gap-12",
                  "[@media(min-width:1024px)_and_(min-height:760px)]:sticky [@media(min-width:1024px)_and_(min-height:760px)]:top-[calc(5.5rem+var(--i)*1.5rem)] [@media(min-width:1024px)_and_(min-height:760px)]:min-h-[31rem] [@media(min-width:1024px)_and_(min-height:760px)]:shadow-[0_-24px_50px_-36px_rgb(40_20_0/0.35)]",
                  "home-tint border border-border transition-[border-color,box-shadow] duration-300 hover:border-(--tint)",
                )}
              >
                <div className={cn("lg:col-span-5", i % 2 === 1 && "lg:order-last")}>
                  <p className="home-chip inline-flex rounded-full px-3 py-1 text-sm font-semibold tabular-nums">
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
                      className="mx-auto w-60 sm:w-72 lg:w-56"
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
        <section className="home-warm border-y border-border">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="home-reveal flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <Kicker icon={UtensilsCrossed} tint={TINTS[3]}>
                  {h("kicker.food")}
                </Kicker>
                <h2 className={H2}>{h("food.title")}</h2>
                <p className={LEAD}>{h("food.body")}</p>
              </div>
              <Link
                href="/r/brielle"
                className="group/cta inline-flex items-center gap-1.5 font-semibold text-accent-text"
              >
                <span className="link-grow pb-0.5">{h("food.cta")}</span>
                <ArrowLeft
                  className="size-4 transition-transform group-hover/cta:-translate-x-1 ltr:rotate-180 ltr:group-hover/cta:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
            {/* Phones and tablets: a cover-flow row; large screens: one line of six. */}
            <ul className="home-flow -mx-4 mt-10 flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto px-[19%] pb-2 sm:-mx-6 sm:px-[31%] lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
              {DISHES.map((d) => (
                <li key={d.img} className="w-[62%] shrink-0 snap-center sm:w-[38%] lg:w-auto">
                  <div data-tilt="" className="group/dish relative overflow-hidden rounded-2xl bg-[#f2f2f2]">
                    <img
                      src={`/landing/home/dish-${d.img}.webp`}
                      alt={persian ? d.fa : d.en}
                      width={640}
                      height={640}
                      loading="lazy"
                      className="aspect-square w-full object-cover transition-transform duration-700 group-hover/dish:scale-110"
                    />
                  </div>
                  <p className="mt-3 font-semibold" dir="auto">
                    {persian ? d.fa : d.en}
                  </p>
                  <p className="text-sm font-medium text-accent-text tabular-nums">
                    {nf.format(d.price * 1000)} {h("food.toman")}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Everything else in the same subscription, grouped by where it is used ── */}
        <section
          id="features"
          className="relative isolate mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24"
        >
          <Shapes3D set="section" />
          <div className="home-reveal max-w-2xl">
            <Kicker icon={Layers} tint={TINTS[1]}>
              {h("kicker.more")}
            </Kicker>
            <h2 className={H2}>{h("more.title")}</h2>
            <p className={LEAD}>{h("more.lead")}</p>
          </div>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {GROUPS.map((g, gi) => (
              <div
                key={g.key}
                style={{ "--tint": TINTS[gi] } as CSSProperties}
                data-tilt=""
                className="home-reveal home-tint relative rounded-3xl border border-border p-6 sm:p-7"
              >
                <span aria-hidden="true" className="home-bar block h-1.5 w-14 rounded-full" />
                <h3 className="mt-5 text-xl font-bold tracking-tight">{h(`more.groups.${g.key}`)}</h3>
                <ul className="mt-5 space-y-4">
                  {g.items.map((k) => (
                    <li key={k} className="flex gap-3">
                      <Check
                        className="mt-1 size-4 shrink-0 text-(--tint)"
                        weight="bold"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="block font-semibold">{h(`more.items.${k}.title`)}</span>
                        <span className="mt-0.5 block text-[15px] leading-7 text-fg-muted">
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
            className="home-reveal group relative mx-auto grid max-w-6xl items-center gap-8 overflow-hidden rounded-3xl bg-[#171412] p-6 text-white sm:p-10 lg:grid-cols-12"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -end-1/4 -top-1/3 size-[70%] rounded-full bg-[radial-gradient(closest-side,rgb(255_120_40/0.35),transparent)] opacity-70 transition-opacity duration-700 group-hover:opacity-100"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -start-1/4 -bottom-1/3 size-[60%] rounded-full bg-[radial-gradient(closest-side,rgb(168_85_247/0.25),transparent)] opacity-70 transition-opacity duration-700 group-hover:opacity-100"
            />
            <span className="relative lg:col-span-5">
              <span className="block text-3xl font-bold tracking-tight sm:text-[2.75rem] sm:leading-tight">
                {h("video.title")}
              </span>
              <span className="mt-4 block text-lg leading-8 text-white/70">{h("video.body")}</span>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold text-white underline-offset-4 group-hover:underline">
                {h("video.cta")}
                <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
              </span>
            </span>
            <Tilt3D scroll={14} pointer={6} className="lg:col-span-7">
              <span className="relative block overflow-hidden rounded-2xl ring-1 ring-white/10">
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
            </Tilt3D>
          </Link>
        </section>

        {/* ── Made for Iran ── */}
        <section className="relative isolate mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <Shapes3D set="side" />
          <div className="home-reveal max-w-2xl">
            <Kicker icon={Flag} tint={TINTS[0]}>
              {h("kicker.iran")}
            </Kicker>
            <h2 className={H2}>{h("iran.title")}</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {(["p1", "p2", "p3"] as const).map((k, ki) => (
              <div
                key={k}
                data-tilt=""
                style={{ "--tint": TINTS[ki + 1] } as CSSProperties}
                className="home-reveal home-tint relative rounded-3xl border border-border p-6 sm:p-7"
              >
                <span aria-hidden="true" className="home-bar block h-1.5 w-14 rounded-full" />
                <h3 className="mt-5 text-xl font-bold tracking-tight">{h(`iran.${k}Title`)}</h3>
                <p className="mt-3 leading-8 text-fg-muted sm:text-[17px]">{h(`iran.${k}`)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── FAQ ─────────────────────────────────────────── */}
        <section
          id="faq"
          className="relative isolate mx-auto max-w-6xl scroll-mt-20 px-4 pb-16 sm:px-6 sm:pb-24"
        >
          <Shapes3D set="section" />
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Kicker icon={CircleHelp} tint={TINTS[2]}>
                {h("kicker.faq")}
              </Kicker>
              <h2 className={H2}>{t("faqTitle")}</h2>
            </div>
            <div className="space-y-2 lg:col-span-8">
              {FAQ.map((k) => (
                <details
                  key={k}
                  className="group rounded-2xl border border-border bg-surface px-5 py-4 transition-all duration-300 open:border-accent/40 open:bg-accent-soft/40 hover:border-border-strong hover:shadow-[0_16px_30px_-24px_rgb(40_18_0/0.4)] sm:px-6 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                    {t(`faq.${k}.q`)}
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-2 text-fg-muted transition-all duration-300 group-open:rotate-180 group-open:bg-accent group-open:text-accent-fg group-hover:bg-accent-soft group-hover:text-accent-text">
                      <ChevronDown className="size-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="mt-3 leading-8 text-fg-muted sm:text-[17px]">{t(`faq.${k}.a`)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Last word + contact (phone and address appear once real ones are set) ── */}
        <section id="contact" className="scroll-mt-20 px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="home-reveal home-cta-grad relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl px-6 pt-12 pb-48 text-accent-fg sm:px-12 md:py-16">
            <Shapes3D set="cta" className="z-0" />
            <div className="home-sway pointer-events-none absolute -end-16 -bottom-32 w-72 drop-shadow-xl md:-end-24 md:-bottom-28 md:w-[26rem]">
              <img
                src="/landing/home/plate-margherita.webp"
                alt=""
                width={900}
                height={900}
                loading="lazy"
                className="home-turn w-full"
              />
            </div>
            <div className="relative max-w-xl">
              <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-[2.75rem] sm:leading-tight">
                {h("final.title")}
              </h2>
              <p className="mt-4 text-lg leading-8 text-white/85">{h("final.body")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="btn-3d inline-flex h-12 items-center gap-2 rounded-[11px] bg-white px-7 font-semibold text-[#1b1714] [--depth:rgb(0_0_0/0.28)]"
                >
                  {t("ctaPrimary")}
                  <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
                </Link>
                <a
                  href={getPathname({ href: "/demo", locale })}
                  className="inline-flex h-12 items-center rounded-[11px] px-6 font-semibold text-white ring-1 ring-white/40 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/15 hover:ring-white/70"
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

/** A small coloured label with an icon, above a section title. */
function Kicker({
  icon: Icon,
  tint,
  children,
}: {
  icon: ComponentType<{ className?: string; weight?: "fill" | "bold" | "regular" }>;
  tint: string;
  children: ReactNode;
}) {
  return (
    <p
      style={{ "--tint": tint } as CSSProperties}
      className="home-kicker inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold"
    >
      <Icon className="size-4" weight="fill" />
      {children}
    </p>
  );
}

type HeroNote = { title: string; body: string; icon: "order" | "paid" };

/**
 * Hero picture, in 3D: the guest menu on a phone between real pizzas from the same menu, which
 * turn slowly, with two order notes floating in front. The stage leans with the mouse or the phone.
 */
function HeroScene({ alt, notes }: { alt: string; notes: HeroNote[] }) {
  return (
    <Tilt3D
      pointer={10}
      enter={[14, -18]}
      className="mx-auto h-[26rem] w-full max-w-lg sm:h-[34rem] lg:col-span-6 lg:max-w-none"
      innerClassName="relative h-full w-full"
    >
      <div
        aria-hidden="true"
        className="home-halo absolute top-[12%] left-[15%] size-[70%] [transform:translateZ(-80px)]"
      />
      <div className="absolute end-[-4%] top-[2%] w-[58%] [transform:translateZ(10px)] drop-shadow-[0_30px_40px_rgba(80,30,0,0.28)]">
        <img
          src="/landing/home/plate-pepperoni.webp"
          alt=""
          width={900}
          height={900}
          className="home-turn w-full"
        />
      </div>
      <div className="absolute start-[-6%] bottom-[2%] w-[46%] [transform:translateZ(50px)] drop-shadow-[0_30px_40px_rgba(80,30,0,0.25)]">
        <img
          src="/landing/home/plate-chickenpizza.webp"
          alt=""
          width={900}
          height={900}
          className="home-turn-rev w-full"
        />
      </div>
      <PhoneFrame
        src="/landing/home/hero-phone.webp"
        alt={alt}
        width={600}
        height={955}
        priority
        className="absolute top-1/2 left-1/2 w-52 -translate-x-1/2 -translate-y-1/2 -rotate-3 [transform:translateZ(110px)] sm:w-64"
      />
      {notes.map((n, i) => (
        <div
          key={n.title}
          aria-hidden="true"
          style={{ "--i": i } as CSSProperties}
          className={cn(
            "absolute [transform:translateZ(170px)]",
            i === 0
              ? "end-[3%] top-[6%] sm:start-[2%] sm:end-auto sm:top-[14%]"
              : "start-[3%] bottom-[10%] sm:start-auto sm:end-[4%] sm:bottom-[16%]",
          )}
        >
          <div className="home-bob flex items-center gap-2.5 rounded-2xl bg-surface/95 py-2.5 ps-2.5 pe-4 shadow-[0_24px_40px_-18px_rgba(40,20,0,0.45)] ring-1 ring-black/5 backdrop-blur">
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-xl",
                n.icon === "order" ? "bg-accent text-accent-fg" : "bg-success-soft text-success",
              )}
            >
              {n.icon === "order" ? (
                <BellRing className="size-[18px]" weight="fill" />
              ) : (
                <Check className="size-[18px]" weight="bold" />
              )}
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-bold whitespace-nowrap text-fg">{n.title}</span>
              <span className="mt-0.5 block text-xs whitespace-nowrap text-fg-muted">{n.body}</span>
            </span>
          </div>
        </div>
      ))}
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
                className="flex items-center gap-3 rounded-2xl bg-bg py-2 ps-2 pe-4 ring-1 ring-border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-18px_rgb(40_18_0/0.45)] hover:ring-accent/50"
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
