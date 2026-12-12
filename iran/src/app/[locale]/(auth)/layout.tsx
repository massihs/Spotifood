import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/ui/logo";
import { LanguageSwitcher } from "@/components/language-switcher";

/**
 * Sign in / sign up: the form on one side and, from laptops up, the home page's warm panel
 * (the same line, a real menu on a phone, two of Brielle's pizzas) on the other.
 */
export default async function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  const t = await getTranslations("landing");
  return (
    <div className="grid min-h-dvh bg-bg lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="relative flex min-h-dvh flex-col overflow-hidden px-5">
        <header className="relative mx-auto flex w-full max-w-md items-center justify-between py-6">
          <Link href="/" aria-label="Spotifood">
            <Logo />
          </Link>
          <LanguageSwitcher />
        </header>
        <main className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-center pt-2 pb-16">
          <div className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-float)] sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
            {children}
          </div>
        </main>
      </div>

      <aside className="relative hidden overflow-hidden border-s border-border bg-surface-2 lg:flex lg:flex-col lg:p-12 xl:p-16">
        <div className="relative max-w-lg">
          <h2 className="text-4xl leading-[1.2] font-bold tracking-tight text-balance text-fg xl:text-[2.75rem]">
            {t("home.hero.title")}
          </h2>
          <p className="mt-5 text-[15px] leading-8 text-pretty text-fg-muted">{t("home.hero.lead")}</p>
        </div>
        <div className="relative mt-auto flex min-h-0 flex-1 items-end justify-center pt-10">
          <img
            src="/landing/home/plate-pepperoni.webp"
            alt=""
            width={900}
            height={900}
            className="absolute start-0 bottom-6 w-56 -rotate-12 drop-shadow-[0_25px_35px_rgba(80,30,0,0.3)] xl:w-64"
          />
          <img
            src="/landing/home/plate-greek.webp"
            alt=""
            width={900}
            height={900}
            className="absolute end-0 top-14 w-44 rotate-6 drop-shadow-[0_25px_35px_rgba(80,30,0,0.3)] xl:w-52"
          />
          <div className="relative w-56 rounded-[2.4rem] bg-[#1b120c] p-2 shadow-[0_40px_80px_-20px_rgba(80,30,0,0.55)] xl:w-64">
            <img
              src="/landing/home/hero-phone.webp"
              alt={t("home.hero.phoneAlt")}
              width={600}
              height={955}
              className="block w-full rounded-[1.9rem]"
            />
          </div>
        </div>
        <p className="relative mt-8 text-sm leading-6 text-fg-muted">{t("home.hero.note")}</p>
      </aside>
    </div>
  );
}
