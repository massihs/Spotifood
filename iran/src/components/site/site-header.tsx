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

const NAV = "rounded-lg px-2.5 py-2 transition-colors hover:bg-surface-2 hover:text-fg";
const NAV_ON = "bg-surface-2 font-semibold text-fg";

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
    <header className="site-header sticky top-0 z-40 border-b border-border/70 bg-bg/85 backdrop-blur-xl">
      <Beacon />
      <Hover3D />
      <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center gap-2 px-4 sm:h-[4.5rem] sm:gap-3 sm:px-6">
        {/* Very small phones (under 360px, under 400px in Arabic, whose labels run longer): the mark
            alone, so the bar fits. */}
        <Logo className="max-[359px]:[&>span]:hidden sm:[&>span]:text-[22px] sm:[&>svg]:size-9 max-[399px]:[:lang(ar)_&>span]:hidden" />
        {/* Larger screens: the bigger labels leave room for the last three links from 1280px on. */}
        <nav className="ms-4 hidden items-center gap-0.5 text-[15px] font-medium whitespace-nowrap text-fg-muted lg:flex xl:ms-6">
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
              "inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg max-[520px]:px-2.5 sm:text-[15px] lg:hidden",
              active === "how" && "bg-surface-2 text-fg",
            )}
          >
            <Play className="size-4 fill-current" aria-hidden="true" />
            <span className="max-[520px]:sr-only sm:max-md:sr-only">{t("nav.how")}</span>
          </Link>
          <Link
            href="/restaurants"
            aria-label={t("nav.restaurants")}
            className={cn(
              "hidden h-10 items-center gap-1.5 rounded-lg px-3 text-[15px] font-medium whitespace-nowrap text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg sm:inline-flex lg:hidden",
              active === "restaurants" && "bg-surface-2 text-fg",
            )}
          >
            <Store className="size-4" aria-hidden="true" />
            <span className="max-md:sr-only">{t("nav.restaurants")}</span>
          </Link>
          <LanguageSwitcher className="hidden h-10 text-[15px] sm:inline-flex" />
          {/* Phones: room for the restaurateurs' sign-in instead of the theme switch. */}
          <ThemeToggle className="size-10 max-md:hidden [&>svg]:size-[18px]" />
          <Link
            href="/account"
            aria-label={t("nav.account")}
            className="hidden h-10 items-center gap-1.5 rounded-lg px-2.5 text-[15px] font-medium whitespace-nowrap text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg sm:inline-flex"
          >
            <CircleUser className="size-[18px]" aria-hidden="true" />
            <span className="hidden 2xl:inline">{t("nav.account")}</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center rounded-lg px-1.5 text-sm font-medium whitespace-nowrap text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg min-[400px]:px-2 sm:px-3 sm:text-[15px]"
          >
            {t("ctaSecondary")}
          </Link>
          <Link
            href="/signup"
            className={buttonClasses(
              "accent",
              "sm",
              "lift-glow h-10 px-3 font-semibold sm:px-5 sm:text-[15px]",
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
