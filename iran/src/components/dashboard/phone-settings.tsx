"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Smartphone } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/input";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { confirmPhoneAction, sendPhoneCodeAction } from "@/app/[locale]/(auth)/actions";

/**
 * Account menu entry: the pro account's mobile number, confirmed by an SMS code. Needed to
 * recover a forgotten password. An unconfirmed number shows a dot on the button.
 */
export function PhoneSettings({
  phone,
  verified,
  compact = false,
}: {
  phone: string | null;
  verified: boolean;
  compact?: boolean;
}) {
  const t = useTranslations("auth.phoneSettings");
  const dot = !verified ? (
    <span className="absolute -end-0.5 -top-0.5 size-2.5 rounded-full bg-danger ring-2 ring-surface" />
  ) : null;
  return (
    <Dialog
      title={t("title")}
      description={t("hint")}
      trigger={(open) =>
        compact ? (
          <button
            type="button"
            onClick={open}
            title={t("title")}
            aria-label={verified ? t("title") : `${t("title")} — ${t("unverified")}`}
            className="kashi-tile kashi-frame relative grid size-9 place-items-center text-fg-muted [--kashi-fill-hover:var(--surface-2)] hover:text-fg"
          >
            <Smartphone className="size-4" aria-hidden="true" />
            {dot}
          </button>
        ) : (
          <button
            type="button"
            onClick={open}
            className={cn(
              "kashi-btn kashi-frame relative inline-flex h-9 items-center gap-1.5 px-3 text-sm font-medium whitespace-nowrap text-fg-muted [--kashi-fill-hover:var(--surface-2)] hover:text-fg",
            )}
          >
            <Smartphone className="size-4" aria-hidden="true" />
            {t("title")}
            {dot}
          </button>
        )
      }
    >
      <PhoneForm phone={phone} verified={verified} />
    </Dialog>
  );
}

function PhoneForm({ phone: initial, verified }: { phone: string | null; verified: boolean }) {
  const t = useTranslations("auth.phoneSettings");
  const te = useTranslations("auth.errors");
  const router = useRouter();
  const [phone, setPhone] = useState(initial ?? "");
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (done)
    return (
      <p role="status" className="px-5 py-6 text-sm sm:px-6">
        {t("done", { phone })}
      </p>
    );

  return (
    <form
      className="space-y-4 px-5 py-5 text-start sm:px-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setError(null);
        start(async () => {
          if (!sent) {
            const res = await sendPhoneCodeAction(phone);
            if (res.ok) {
              setPhone(res.phone ?? phone);
              setSent(true);
            } else setError(res.error);
          } else {
            const res = await confirmPhoneAction(phone, String(fd.get("code") ?? ""));
            if (res.ok) {
              setDone(true);
              router.refresh();
            } else setError(res.error);
          }
        });
      }}
    >
      <p className={cn("rounded-xl px-3.5 py-2.5 text-sm", verified ? "bg-success-soft" : "bg-warning-soft")}>
        {verified && initial ? t("verified", { phone: initial }) : t("unverifiedLong")}
      </p>
      {error ? (
        <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {te(error as "unknown")}
        </p>
      ) : null}
      <Field
        label={t("phone")}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        dir="ltr"
        placeholder="09xx xxx xxxx"
        value={phone}
        readOnly={sent}
        onChange={(e) => setPhone(e.target.value)}
      />
      {sent ? (
        <Field
          label={t("code", { phone })}
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          dir="ltr"
          maxLength={6}
          required
        />
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending || phone.trim().length < 10}>
          {pending ? "…" : sent ? t("confirm") : t("send")}
        </Button>
      </div>
    </form>
  );
}
