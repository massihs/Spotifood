"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/input";
import { useRouter } from "@/i18n/navigation";
import { forgotPasswordAction, resetPasswordAction } from "../actions";

/** Forgotten password: mobile number → SMS code + new password → signed in. */
export function ForgotForm() {
  const t = useTranslations("auth.forgot");
  const te = useTranslations("auth.errors");
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const alert = error ? (
    <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
      {te(error as "unknown")}
    </p>
  ) : null;

  if (!sent)
    return (
      <form
        className="space-y-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          start(async () => {
            const res = await forgotPasswordAction(phone);
            if (res.ok) {
              setPhone(res.phone ?? phone);
              setSent(true);
            } else setError(res.error);
          });
        }}
      >
        {alert}
        <Field
          label={t("phone")}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder="09xx xxx xxxx"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          hint={t("phoneHint")}
        />
        <Button type="submit" size="lg" className="w-full" disabled={pending || phone.trim().length < 10}>
          {pending ? "…" : t("send")}
        </Button>
      </form>
    );

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setError(null);
        start(async () => {
          const res = await resetPasswordAction(
            phone,
            String(fd.get("code") ?? ""),
            String(fd.get("password") ?? ""),
          );
          if (res.ok) {
            router.replace("/dashboard");
            router.refresh();
          } else setError(res.error);
        });
      }}
    >
      <p role="status" className="rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm">
        {t("sent", { phone })}
      </p>
      {alert}
      <Field
        label={t("code")}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        dir="ltr"
        maxLength={6}
        required
      />
      <Field
        label={t("newPassword")}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={10}
        required
        hint={t("rule")}
      />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "…" : t("reset")}
      </Button>
      <button
        type="button"
        className="w-full text-center text-sm font-medium text-fg-muted hover:text-fg hover:underline"
        onClick={() => {
          setSent(false);
          setError(null);
        }}
      >
        {t("again")}
      </button>
    </form>
  );
}
