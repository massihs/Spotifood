import { CircleUser, Play, Store } from "@/components/icons";
import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { Beacon } from "./beacon";
import { Hover3D } from "./hover-3d";

const NAV = "hdr-link";
const NAV_ON = "hdr-on";

/** The public site's top bar (landing, restaurant guide). `home`: anchors scroll in place. */
export async function SiteHeader({
  home = false,
  active,
}: {
  home?: boolean;
  active?: "restaurants" | "pricing" | "how";
}) {
  const t = await getTranslations("landing");
  const anchor = (id: string) => (home ? `#${id}` : `/#${id}`);
  return (
    <header className="site-header hdr-bar sticky top-0 z-40 backdrop-blur-xl">
      <Beacon />
      <Hover3D />
      <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center gap-2 px-4 sm:h-[4.5rem] sm:gap-3 sm:px-6">
        {/* Very small phones (under 360px, under 400px in Arabic, whose labels run longer): the mark
            alone, so the bar fits. */}
        <Link href="/" aria-label="Spotifood" className="shrink-0 rounded-lg">
          <Logo className="hdr-logo max-[359px]:[&>span]:hidden sm:[&>span]:text-[22px] sm:[&>svg]:size-9 max-[399px]:[:lang(ar)_&>span]:hidden" />
        </Link>
        {/* Larger screens: the bigger labels leave room for the last three links from 1280px on. */}
        <nav className="ms-4 hidden items-center gap-1 text-[15px] font-semibold whitespace-nowrap text-fg-muted lg:flex xl:ms-6 xl:text-base">
          <Link href="/restaurants" className={cn(NAV, active === "restaurants" && NAV_ON)}>
            {t("nav.restaurants")}
          </Link>
          <Link href="/pricing" className={cn(NAV, active === "pricing" && NAV_ON)}>
            {t("nav.pricing")}
          </Link>
          <Link href="/how-it-works" className={cn(NAV, active === "how" && NAV_ON)}>
            {t("nav.how")}
          </Link>
          <a href={anchor("features")} className={NAV}>
            {t("nav.features")}
          </a>
          <a href={anchor("faq")} className={cn(NAV, "max-xl:hidden")}>
            {t("nav.faq")}
          </a>
          <Link href="/radio" className={cn(NAV, "max-xl:hidden")}>
            {t("nav.radio")}
          </Link>
          <a href={anchor("contact")} className={cn(NAV, "max-xl:hidden [:lang(en)_&]:hidden")}>
            {t("nav.contact")}
          </a>
        </nav>
        {/* Phones: only what fits in 360px (video, sign-in, sign-up); the guide and the guest
            account stay in the footer. min-w-0 so the bar can never widen the page. */}
        <div className="ms-auto flex min-w-0 items-center gap-1 min-[400px]:gap-1.5 sm:gap-2">
          {/* Phones and tablets: the product video stays one tap away. */}
          <Link
            href="/how-it-works"
            aria-label={t("nav.how")}
            className={cn(
              "hdr-chip inline-flex h-10 items-center gap-1.5 px-3 text-sm font-semibold whitespace-nowrap max-[520px]:px-2.5 sm:text-[15px] lg:hidden",
              active === "how" && "hdr-on",
            )}
          >
            <Play className="size-4 fill-current" aria-hidden="true" />
            <span className="max-[520px]:sr-only sm:max-md:sr-only">{t("nav.how")}</span>
          </Link>
          <Link
            href="/restaurants"
            aria-label={t("nav.restaurants")}
            className={cn(
              "hdr-chip hidden h-10 items-center gap-1.5 px-3 text-[15px] font-semibold whitespace-nowrap [--tint:var(--color-tone-violet)] sm:inline-flex lg:hidden",
              active === "restaurants" && "hdr-on",
            )}
          >
            <Store className="size-4" aria-hidden="true" />
            <span className="max-md:sr-only">{t("nav.restaurants")}</span>
          </Link>
          <LanguageSwitcher className="hdr-chip hidden h-10 text-[15px] font-semibold [--tint:var(--color-tone-teal)] sm:inline-flex" />
          {/* Phones: room for the restaurateurs' sign-in instead of the theme switch. */}
          <ThemeToggle className="hdr-chip hdr-theme size-10 max-md:hidden [&>svg]:size-5" />
          <Link
            href="/account"
            aria-label={t("nav.account")}
            className="hdr-chip hidden h-10 items-center gap-1.5 px-2.5 text-[15px] font-semibold whitespace-nowrap [--tint:var(--color-tone-sky)] sm:inline-flex"
          >
            <CircleUser className="size-5" aria-hidden="true" />
            <span className="hidden 2xl:inline">{t("nav.account")}</span>
          </Link>
          <Link
            href="/login"
            className="hdr-link inline-flex h-10 items-center px-1.5 text-sm font-semibold whitespace-nowrap text-fg-muted min-[400px]:px-2 sm:px-3 sm:text-[15px]"
          >
            {t("ctaSecondary")}
          </Link>
          <Link
            href="/signup"
            className={buttonClasses(
              "accent",
              "sm",
              "btn-3d hdr-cta h-10 px-3 font-bold sm:px-5 sm:text-[15px]",
            )}
          >
            {/* Phones and tablets, and English everywhere (its long label would not fit): the short one. */}
            <span className="md:hidden [:lang(en)_&]:inline">{t("footer.signup")}</span>
            <span className="hidden md:inline [:lang(en)_&]:hidden">{t("ctaPrimary")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
