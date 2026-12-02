"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { KeyRound, Plus } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Dialog, useDialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/input";
import {
  createTeamMemberAction,
  setTeamPasswordAction,
  setTeamStatusAction,
  testSmsAction,
} from "../actions";
import { AccessFields } from "../users/admin-access";

/** "New account" button + form: name, sign-in email, password, and the access. */
export function NewTeamMember() {
  const t = useTranslations("admin.team");
  return (
    <Dialog
      title={t("newTitle")}
      description={t("newHint")}
      size="lg"
      trigger={(open) => (
        <Button type="button" onClick={open}>
          <Plus className="size-4" aria-hidden="true" />
          {t("new")}
        </Button>
      )}
    >
      <NewForm />
    </Dialog>
  );
}

function NewForm() {
  const t = useTranslations("admin.team");
  const dialog = useDialog();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-4 px-5 py-5 text-start sm:px-6"
      action={(fd) => {
        if (fd.get("mode") === "full" && !window.confirm(t("fullConfirm"))) return;
        setError(null);
        start(async () => {
          const res = await createTeamMemberAction(fd);
          if (res.ok) dialog?.close();
          else setError(t(`errors.${res.error}`));
        });
      }}
    >
      {error ? (
        <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Field label={t("name")} name="fullName" autoComplete="off" required />
      <Field label={t("email")} name="email" type="email" autoComplete="off" required hint={t("emailHint")} />
      <Field
        label={t("password")}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={10}
        required
        hint={t("passwordHint")}
      />
      <AccessFields initialMode="limited" initialGrants={[]} allowNone={false} />
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "…" : t("create")}
        </Button>
      </div>
    </form>
  );
}

/** Per-account actions: set a new password, disable / re-enable the account. */
export function TeamMemberActions({
  userId,
  name,
  status,
}: {
  userId: string;
  name: string;
  status: "active" | "disabled";
}) {
  const t = useTranslations("admin.team");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <Dialog
        title={t("passwordTitle", { name })}
        description={t("passwordSetHint")}
        trigger={(open) => (
          <Button type="button" size="sm" variant="ghost" onClick={open} title={t("passwordTitle", { name })}>
            <KeyRound className="size-4" aria-hidden="true" />
            <span className="sr-only">{t("passwordTitle", { name })}</span>
          </Button>
        )}
      >
        <PasswordForm userId={userId} />
      </Dialog>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() => {
          const next = status === "active" ? "disabled" : "active";
          if (next === "disabled" && !window.confirm(t("disableConfirm", { name }))) return;
          setError(null);
          start(async () => {
            const res = await setTeamStatusAction(userId, next);
            if (!res.ok) setError(t(`errors.${res.error}`));
          });
        }}
      >
        {status === "active" ? t("disable") : t("enable")}
      </Button>
      {error ? (
        <span role="alert" className="w-full text-xs text-danger">
          {error}
        </span>
      ) : null}
    </>
  );
}

function PasswordForm({ userId }: { userId: string }) {
  const t = useTranslations("admin.team");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (done)
    return (
      <p role="status" className="px-5 py-6 text-start text-sm sm:px-6">
        {t("passwordDone")}
      </p>
    );
  return (
    <form
      className="space-y-4 px-5 py-5 text-start sm:px-6"
      action={(fd) => {
        setError(null);
        start(async () => {
          const res = await setTeamPasswordAction(userId, String(fd.get("password") ?? ""));
          if (res.ok) setDone(true);
          else setError(t(`errors.${res.error}`));
        });
      }}
    >
      {error ? (
        <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Field
        label={t("password")}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={10}
        required
        hint={t("passwordHint")}
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "…" : t("save")}
        </Button>
      </div>
    </form>
  );
}

/** SMS status (Kavenegar or not) and a test message: SMS codes depend on it. */
export function SmsStatus({ provider }: { provider: string }) {
  const t = useTranslations("admin.team.sms");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const live = provider === "kavenegar";
  return (
    <div className="mb-4 rounded-2xl border border-border bg-surface p-4">
      <p className="text-sm">
        <span className={live ? "font-semibold text-success" : "font-semibold text-warning"}>
          {live ? t("live") : t("off")}
        </span>{" "}
        <span className="text-fg-muted">{live ? t("liveHint") : t("offHint")}</span>
      </p>
      <form
        className="mt-3 flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setResult(null);
          start(async () => {
            const res = await testSmsAction(phone);
            setResult(
              res.ok
                ? { ok: true, text: res.provider === "kavenegar" ? t("sent") : t("logged") }
                : {
                    ok: false,
                    text: res.error === "invalid_phone" ? t("invalid") : t("failed", { error: res.error }),
                  },
            );
          });
        }}
      >
        <input
          type="tel"
          inputMode="tel"
          dir="ltr"
          placeholder="09xx xxx xxxx"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-label={t("phone")}
          className="h-9 w-44 rounded-lg border border-border bg-surface px-3 text-sm"
        />
        <Button type="submit" size="sm" variant="secondary" disabled={pending || phone.trim().length < 10}>
          {pending ? "…" : t("test")}
        </Button>
        {result ? (
          <span role="status" className={result.ok ? "text-sm text-success" : "text-sm text-danger"}>
            {result.text}
          </span>
        ) : null}
      </form>
    </div>
  );
}
