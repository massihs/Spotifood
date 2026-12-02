"use server";

import { adminHome, isAnyAdmin } from "@/lib/admin-sections";
import { redirect as nextRedirect } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { z } from "zod";
import { db } from "@/server/db/client";
import { endSession, getCurrentSession, requestMeta, startSession } from "@/server/auth/current";
import { revokeOtherUserSessions } from "@/server/auth/sessions";
import {
  confirmPhone,
  requestPasswordReset,
  requestPhoneVerification,
  resetPasswordWithCode,
} from "@/server/modules/auth/phone";
import { recordAudit } from "@/server/audit";
import { isAppError } from "@/server/errors";
import { enforceRateLimit } from "@/server/infra/rate-limit";
import { loginSchema, passwordSchema, signupSchema } from "@/server/modules/auth/schemas";
import { authenticate, changePassword, registerOwner } from "@/server/modules/auth/service";

/** Actions return error *codes*; the client translates them. */
export type AuthFormState = {
  error?: "invalid_credentials" | "email_taken" | "rate_limited" | "validation" | "unknown";
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= ["password_too_short", "invalid_phone"].includes(issue.message)
      ? issue.message
      : "validation";
  }
  return out;
}

/** Only allow same-origin relative redirects. */
function safeNext(value: FormDataEntryValue | null): string | null {
  // "/\\host" is read as "//host" by browsers: only plain same-site paths.
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value)) return null;
  return value;
}

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success)
    return { error: "validation", fieldErrors: fieldErrors(parsed.error), values: { email: raw.email } };

  const { ip } = await requestMeta();
  try {
    await enforceRateLimit("login", `${ip ?? "unknown"}:${parsed.data.email}`);
  } catch (e) {
    if (isAppError(e) && e.code === "RATE_LIMITED")
      return { error: "rate_limited", values: { email: raw.email } };
    throw e;
  }

  const user = await authenticate(db, parsed.data);
  if (!user) {
    await recordAudit(db, { action: "auth.login_failed", metadata: { email: parsed.data.email }, ip });
    return { error: "invalid_credentials", values: { email: raw.email } };
  }

  await startSession(user.id);
  await recordAudit(db, { action: "auth.login", actorUserId: user.id, ip });
  const locale = await getLocale();
  nextRedirect(
    safeNext(formData.get("next")) ??
      getPathname({ href: isAnyAdmin(user) ? adminHome(user) : "/dashboard", locale }),
  );
}

export async function signupAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    restaurantName: String(formData.get("restaurantName") ?? ""),
    kind: String(formData.get("kind") ?? "restaurant"),
    phone: String(formData.get("phone") ?? ""),
  };
  const { password: _pw, ...safeValues } = raw;
  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success)
    return { error: "validation", fieldErrors: fieldErrors(parsed.error), values: safeValues };

  const { ip } = await requestMeta();
  let restaurantId: string;
  try {
    await enforceRateLimit("signup", ip ?? "unknown");
    const result = await registerOwner(db, parsed.data, { ip });
    await startSession(result.user.id);
    restaurantId = result.restaurant.id;
  } catch (e) {
    if (isAppError(e) && e.code === "RATE_LIMITED") return { error: "rate_limited", values: safeValues };
    if (isAppError(e) && e.code === "CONFLICT")
      return { error: "email_taken", fieldErrors: { email: "email_taken" }, values: safeValues };
    console.error("[signup] failed", e);
    return { error: "unknown", values: safeValues };
  }
  nextRedirect(getPathname({ href: `/dashboard/${restaurantId}`, locale: await getLocale() }));
}

export type PasswordFormState = { ok?: boolean; error?: string };

/** Pro account: new password (current one required). Other devices are signed out. */
export async function changePasswordAction(
  _prev: PasswordFormState,
  formData: FormData,
): Promise<PasswordFormState> {
  const session = await getCurrentSession();
  if (!session) return { error: "unknown" };
  const current = String(formData.get("current") ?? "");
  const next = passwordSchema.safeParse(String(formData.get("next") ?? ""));
  if (!next.success) return { error: "password_too_short" };
  if (next.data !== String(formData.get("confirm") ?? "")) return { error: "password_mismatch" };
  const { ip } = await requestMeta();
  try {
    await enforceRateLimit("login", `password:${session.user.id}`);
  } catch (e) {
    if (isAppError(e) && e.code === "RATE_LIMITED") return { error: "rate_limited" };
    throw e;
  }
  if (!(await changePassword(db, session.user.id, current, next.data))) return { error: "wrong_password" };
  await revokeOtherUserSessions(db, session.user.id, session.sessionId);
  await recordAudit(db, { action: "auth.password_changed", actorUserId: session.user.id, ip });
  return { ok: true };
}

export async function logoutAction() {
  await endSession();
  redirect({ href: "/login", locale: await getLocale() });
}

/** Sign out from the team space: back to its sign-in (a shared till stays on /pro). */
export async function proLogoutAction() {
  await endSession();
  redirect({ href: "/pro", locale: await getLocale() });
}

/** SMS flows answer with an error code (translated by the client) or ok. */
export type CodeResult = { ok: true; phone?: string } | { ok: false; error: string };

async function codeStep(run: () => Promise<{ phone?: string } | void>): Promise<CodeResult> {
  try {
    const r = await run();
    return { ok: true, ...(r ?? {}) };
  } catch (e) {
    if (isAppError(e)) {
      if (e.code === "RATE_LIMITED") return { ok: false, error: "rate_limited" };
      if (["invalid_phone", "code_invalid", "code_expired", "phone_taken"].includes(e.message))
        return { ok: false, error: e.message };
    }
    console.error("[sms-code]", e);
    return { ok: false, error: "unknown" };
  }
}

/** Pro account: send a code to confirm this mobile number. */
export async function sendPhoneCodeAction(phone: string): Promise<CodeResult> {
  const session = await getCurrentSession();
  if (!session) return { ok: false, error: "unknown" };
  const { ip } = await requestMeta();
  return codeStep(() => requestPhoneVerification(db, session.user.id, phone, { ip }));
}

export async function confirmPhoneAction(phone: string, code: string): Promise<CodeResult> {
  const session = await getCurrentSession();
  if (!session) return { ok: false, error: "unknown" };
  const { ip } = await requestMeta();
  const res = await codeStep(() => confirmPhone(db, session.user.id, phone, code));
  if (res.ok) await recordAudit(db, { action: "auth.phone_verified", actorUserId: session.user.id, ip });
  return res;
}

/** Forgotten password: a code by SMS to the account's verified number. */
export async function forgotPasswordAction(phone: string): Promise<CodeResult> {
  const { ip } = await requestMeta();
  return codeStep(() => requestPasswordReset(db, phone, { ip }));
}

/** Forgotten password: right code → new password, signed in on this device. */
export async function resetPasswordAction(
  phone: string,
  code: string,
  password: string,
): Promise<CodeResult> {
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) return { ok: false, error: "password_too_short" };
  const { ip } = await requestMeta();
  let userId: string | null = null;
  const res = await codeStep(async () => {
    userId = (await resetPasswordWithCode(db, phone, code, parsed.data)).userId;
  });
  if (res.ok && userId) {
    await startSession(userId);
    await recordAudit(db, { action: "auth.password_reset_sms", actorUserId: userId, ip });
  }
  return res;
}
