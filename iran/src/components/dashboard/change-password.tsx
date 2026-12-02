"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { KeyRound } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { changePasswordAction, type PasswordFormState } from "@/app/[locale]/(auth)/actions";

/** Account menu entry: change the pro account's password (other devices are signed out). */
export function ChangePassword({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("auth.changePassword");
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
            aria-label={t("title")}
            className="kashi-tile kashi-frame grid size-9 place-items-center text-fg-muted [--kashi-fill-hover:var(--surface-2)] hover:text-fg"
          >
            <KeyRound className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={open}
            className={cn(
              "kashi-btn kashi-frame inline-flex h-9 items-center gap-1.5 px-3 text-sm font-medium whitespace-nowrap text-fg-muted [--kashi-fill-hover:var(--surface-2)] hover:text-fg",
            )}
          >
            <KeyRound className="size-4" aria-hidden="true" />
            {t("title")}
          </button>
        )
      }
    >
      <PasswordForm />
    </Dialog>
  );
}

function PasswordForm() {
  const t = useTranslations("auth.changePassword");
  const te = useTranslations("auth.errors");
  const [state, action, pending] = useActionState<PasswordFormState, FormData>(changePasswordAction, {});
  if (state.ok)
    return (
      <p role="status" className="px-5 py-6 text-sm sm:px-6">
        {t("done")}
      </p>
    );
  return (
    <form action={action} className="space-y-4 px-5 py-5 text-start sm:px-6">
      {state.error ? (
        <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {te(state.error as "unknown")}
        </p>
      ) : null}
      <Field label={t("current")} name="current" type="password" autoComplete="current-password" required />
      <Field
        label={t("new")}
        name="next"
        type="password"
        autoComplete="new-password"
        minLength={10}
        required
        hint={t("rule")}
      />
      <Field label={t("confirm")} name="confirm" type="password" autoComplete="new-password" required />
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "…" : t("save")}
        </Button>
      </div>
    </form>
  );
}
