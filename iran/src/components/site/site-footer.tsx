import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, CircleUser, Heart, Layers, Store } from "@/components/icons";
import { buttonClasses } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/ui/logo";
import { Shapes3D } from "@/components/site/shapes-3d";
import { Link } from "@/i18n/navigation";
import { edition } from "@/config/edition";

/** Enamad trust seal (Iran's e-commerce licence): its own link and image, sent with our origin. */
const ENAMAD = {
  href: "https://trustseal.enamad.ir/?id=9262516&Code=ibyri9cYnXggwdT5toqDJZXr3oQPYNWe",
  src: "https://trustseal.enamad.ir/logo.aspx?id=9262516&Code=ibyri9cYnXggwdT5toqDJZXr3oQPYNWe",
};

/** The public site's footer: the brand, three columns of links, then rights and language. */
export async function SiteFooter() {
  const t = await getTranslations("landing");
  const columns = [
    {
      title: t("footer.product"),
      Icon: Layers,
      tint: "var(--color-accent)",
      links: [
        { href: "/#features", label: t("nav.features") },
        { href: "/pricing", label: t("nav.pricing") },
        { href: "/how-it-works", label: t("nav.how") },
        { href: "/#faq", label: t("nav.faq") },
      ],
    },
    {
      title: t("footer.explore"),
      Icon: Store,
      tint: "var(--color-tone-teal)",
      links: [
        { href: "/restaurants", label: t("nav.restaurants") },
        { href: "/help", label: t("nav.help") },
        { href: "/demo", label: t("ctaDemo") },
        { href: "/radio", label: t("nav.radio") },
        { href: "/#contact", label: t("nav.contact") },
      ],
    },
    {
      title: t("footer.account"),
      Icon: CircleUser,
      tint: "var(--color-tone-violet)",
      links: [
        { href: "/login", label: t("footer.login") },
        { href: "/signup", label: t("footer.signup") },
        { href: "/account", label: t("nav.account") },
      ],
    },
  ];
  return (
    <footer className="site-footer relative isolate overflow-hidden font-display">
      <Shapes3D set="footer" />
      <div className="mx-auto grid max-w-6xl grid-cols-3 gap-x-4 gap-y-10 px-4 pt-14 pb-12 sm:gap-x-6 sm:px-6 md:grid-cols-[1.5fr_repeat(3,minmax(0,1fr))] md:gap-10">
        <div className="col-span-3 max-w-sm md:col-span-1">
          <Link href="/" aria-label="Spotifood" className="inline-flex rounded-lg">
            <Logo className="[&>span]:text-[22px] [&>svg]:size-9" />
          </Link>
          <p className="mt-4 text-base leading-8 text-fg-muted">{t("footer.tagline")}</p>
          <Link href="/signup" className={buttonClasses("accent", "md", "btn-3d mt-6 gap-2 px-5 font-bold")}>
            {t("ctaPrimary")}
            <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
          </Link>
        </div>
        {columns.map(({ title, Icon, tint, links }) => (
          <nav key={title} aria-label={title} style={{ "--tint": tint } as CSSProperties}>
            <p className="flex flex-col items-start gap-2 text-[15px] font-extrabold whitespace-nowrap sm:flex-row sm:items-center sm:gap-2.5 sm:text-[17px]">
              <span className="icon-3d grid size-8 shrink-0 place-items-center rounded-xl sm:size-9">
                <Icon className="size-[18px]" weight="fill" aria-hidden="true" />
              </span>
              {title}
            </p>
            <ul className="mt-5 space-y-3 text-[15px] text-fg-muted sm:text-base">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="ft-link group inline-flex items-center gap-2 sm:gap-2.5">
                    <span aria-hidden="true" className="ft-dot size-1.5 rounded-full" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="ft-bottom">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-[15px] sm:px-6">
          <p className="flex items-center gap-2">
            <Heart className="size-4 text-(--color-tone-rose)" weight="fill" aria-hidden="true" />
            {t("footer.rights")}
          </p>
          {edition.edition === "iran" ? (
            <a referrerPolicy="origin" target="_blank" href={ENAMAD.href} className="shrink-0">
              <img
                referrerPolicy="origin"
                src={ENAMAD.src}
                alt="Enamad"
                width={64}
                height={64}
                loading="lazy"
                className="size-16 cursor-pointer object-contain"
                // Enamad reads this attribute to check the seal belongs to the page.
                {...{ code: "ibyri9cYnXggwdT5toqDJZXr3oQPYNWe" }}
              />
            </a>
          ) : null}
          <LanguageSwitcher className="hdr-chip h-10 px-3 font-semibold [--tint:var(--color-tone-teal)]" />
        </div>
      </div>
    </footer>
  );
}
