import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { and, desc, eq, gt, isNotNull, isNull, sql } from "drizzle-orm";
import { edition } from "@/config/edition";
import { normalizeIranMobile } from "@/lib/phone";
import { hashPassword } from "@/server/auth/password";
import { revokeAllUserSessions } from "@/server/auth/sessions";
import type { DbOrTx } from "@/server/db/client";
import { userOtps, users } from "@/server/db/schema";
import { AppError } from "@/server/errors";
import { enforceRateLimit } from "@/server/infra/rate-limit";
import { sendCode } from "@/server/infra/sms";

/**
 * Pro accounts and their mobile number: confirm it with an SMS code, then use it to reset a
 * forgotten password. Codes are 6 digits, hashed with the server secret, 5 minutes, 5 tries.
 */
const CODE_TTL_MS = 5 * 60_000;
const CODE_TRIES = 5;
type Purpose = "verify" | "reset";

const codeHash = (purpose: Purpose, phone: string, code: string) =>
  createHmac("sha256", process.env.APP_SECRET ?? "dev")
    .update(`user-otp:${purpose}:${phone}:${code}`)
    .digest("hex");

export function parseProPhone(raw: unknown): string {
  const n = normalizeIranMobile(String(raw ?? ""));
  if (!n) throw new AppError("VALIDATION", "invalid_phone", { field: "phone" });
  return n;
}

async function issueCode(db: DbOrTx, userId: string, purpose: Purpose, phone: string, ip: string | null) {
  await enforceRateLimit("proCodeIp", ip ?? "unknown");
  await enforceRateLimit("proCode", phone);
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  // A new code replaces the previous ones of the same kind.
  await db
    .update(userOtps)
    .set({ consumedAt: new Date() })
    .where(and(eq(userOtps.userId, userId), eq(userOtps.purpose, purpose), isNull(userOtps.consumedAt)));
  await db.insert(userOtps).values({
    userId,
    purpose,
    phone,
    codeHash: codeHash(purpose, phone, code),
    expiresAt: new Date(Date.now() + CODE_TTL_MS),
  });
  const text =
    edition.defaultLocale === "fa"
      ? purpose === "reset"
        ? `کد بازیابی رمز عبور اسپاتیفود: ${code}\nاین کد را به کسی ندهید.`
        : `کد تأیید شماره در اسپاتیفود: ${code}`
      : `Spotifood code: ${code}`;
  await sendCode(phone, code, text);
}

/** Checks and consumes the latest code; throws code_invalid / code_expired. */
async function consumeCode(db: DbOrTx, userId: string, purpose: Purpose, phone: string, rawCode: string) {
  await enforceRateLimit("proVerify", phone);
  const code = String(rawCode).replace(/\D/g, "");
  const [otp] = await db
    .select()
    .from(userOtps)
    .where(
      and(
        eq(userOtps.userId, userId),
        eq(userOtps.purpose, purpose),
        eq(userOtps.phone, phone),
        isNull(userOtps.consumedAt),
        gt(userOtps.expiresAt, new Date()),
      ),
    )
    .orderBy(desc(userOtps.createdAt))
    .limit(1);
  if (!otp || otp.attempts >= CODE_TRIES) throw new AppError("VALIDATION", "code_expired");
  const ok =
    code.length === 6 &&
    timingSafeEqual(Buffer.from(codeHash(purpose, phone, code)), Buffer.from(otp.codeHash));
  if (!ok) {
    await db
      .update(userOtps)
      .set({ attempts: sql`${userOtps.attempts} + 1` })
      .where(eq(userOtps.id, otp.id));
    throw new AppError("VALIDATION", otp.attempts + 1 >= CODE_TRIES ? "code_expired" : "code_invalid");
  }
  // Single use, even under a double submit.
  const [used] = await db
    .update(userOtps)
    .set({ consumedAt: new Date() })
    .where(and(eq(userOtps.id, otp.id), isNull(userOtps.consumedAt)))
    .returning({ id: userOtps.id });
  if (!used) throw new AppError("VALIDATION", "code_expired");
}

async function verifiedOwner(db: DbOrTx, phone: string) {
  const [u] = await db
    .select({ id: users.id, status: users.status })
    .from(users)
    .where(and(eq(users.phone, phone), isNotNull(users.phoneVerifiedAt), isNull(users.deletedAt)));
  return u ?? null;
}

/** Signed-in account: sends a code to confirm this number (taken by another account → phone_taken). */
export async function requestPhoneVerification(
  db: DbOrTx,
  userId: string,
  rawPhone: string,
  meta: { ip?: string | null } = {},
) {
  const phone = parseProPhone(rawPhone);
  const owner = await verifiedOwner(db, phone);
  if (owner && owner.id !== userId) throw new AppError("CONFLICT", "phone_taken");
  await issueCode(db, userId, "verify", phone, meta.ip ?? null);
  return { phone };
}

/** Signed-in account: the code is right, the number is now this account's (verified). */
export async function confirmPhone(db: DbOrTx, userId: string, rawPhone: string, code: string) {
  const phone = parseProPhone(rawPhone);
  await consumeCode(db, userId, "verify", phone, code);
  const owner = await verifiedOwner(db, phone);
  if (owner && owner.id !== userId) throw new AppError("CONFLICT", "phone_taken");
  await db.update(users).set({ phone, phoneVerifiedAt: new Date() }).where(eq(users.id, userId));
  return { phone };
}

/**
 * Forgotten password, step 1: a code to the verified number. Same answer whether or not an
 * account uses this number (no way to probe who is a customer).
 */
export async function requestPasswordReset(db: DbOrTx, rawPhone: string, meta: { ip?: string | null } = {}) {
  const phone = parseProPhone(rawPhone);
  const owner = await verifiedOwner(db, phone);
  if (owner && owner.status === "active") await issueCode(db, owner.id, "reset", phone, meta.ip ?? null);
  else {
    // Same rate limits as a real send, so the timing and the limits answer alike.
    await enforceRateLimit("proCodeIp", meta.ip ?? "unknown");
    await enforceRateLimit("proCode", phone);
  }
  return { phone };
}

/** Step 2: right code → new password, every session signed out. Returns the account. */
export async function resetPasswordWithCode(db: DbOrTx, rawPhone: string, code: string, newPassword: string) {
  const phone = parseProPhone(rawPhone);
  const owner = await verifiedOwner(db, phone);
  if (!owner || owner.status !== "active") {
    await enforceRateLimit("proVerify", phone);
    throw new AppError("VALIDATION", "code_invalid");
  }
  await consumeCode(db, owner.id, "reset", phone, code);
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(newPassword) })
    .where(eq(users.id, owner.id));
  await revokeAllUserSessions(db, owner.id);
  return { userId: owner.id };
}

/** The account's number and whether it is verified. */
export async function phoneOf(db: DbOrTx, userId: string) {
  const [u] = await db
    .select({ phone: users.phone, verifiedAt: users.phoneVerifiedAt })
    .from(users)
    .where(eq(users.id, userId));
  return u ?? null;
}
