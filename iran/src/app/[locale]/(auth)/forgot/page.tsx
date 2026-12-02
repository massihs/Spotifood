import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { robots: { index: false } };

export default async function ForgotPage({ params }: PageProps<"/[locale]/forgot">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth.forgot");
  return (
    <div>
      <h1 className="text-[1.75rem] leading-tight font-black">{t("title")}</h1>
      <p className="mt-1.5 text-fg-muted">{t("subtitle")}</p>
      <div className="mt-8">
        <ForgotForm />
      </div>
      <p className="mt-6 text-center text-sm text-fg-muted">
        <Link href="/login" className="font-medium text-accent-text hover:underline">
          {t("back")}
        </Link>
      </p>
    </div>
  );
}
