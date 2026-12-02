import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { db } from "@/server/db/client";
import { authenticate } from "@/server/modules/auth/service";
import {
  confirmPhone,
  requestPasswordReset,
  requestPhoneVerification,
  resetPasswordWithCode,
} from "@/server/modules/auth/phone";
import { createAuthSession, validateAuthSession } from "@/server/auth/sessions";
import { setSmsDriver, type SmsDriver } from "@/server/infra/sms";
import { createOwnerWithRestaurant, TEST_PASSWORD } from "../helpers/factories";

const sent: { to: string; code: string }[] = [];
const driver: SmsDriver = {
  name: "test",
  async send() {
    return { ref: null };
  },
  async sendCode(to, code) {
    sent.push({ to, code });
    return { ref: null };
  },
};
beforeEach(() => setSmsDriver(driver));
afterEach(() => {
  setSmsDriver(null);
  sent.length = 0;
});

let n = 0;
const phone = () => `0912${String(1000000 + Math.floor(Math.random() * 8000000) + n++).slice(0, 7)}`;

describe("pro account mobile + forgotten password by SMS", () => {
  it("confirms the number, then resets the password with a code", async () => {
    const { user } = await createOwnerWithRestaurant("Reset Café");
    const p = phone();
    await requestPhoneVerification(db, user.id, p);
    await expect(confirmPhone(db, user.id, p, "000000")).rejects.toThrow();
    await confirmPhone(db, user.id, p, sent.at(-1)!.code);

    const other = await createAuthSession(db, user.id);
    await requestPasswordReset(db, p);
    const code = sent.at(-1)!.code;
    expect(sent.at(-1)!.to).toBe(p);
    await resetPasswordWithCode(db, p, code, "NouveauMotDePasse!7");
    expect(await authenticate(db, { email: user.email, password: TEST_PASSWORD })).toBeNull();
    expect(await authenticate(db, { email: user.email, password: "NouveauMotDePasse!7" })).not.toBeNull();
    expect(await validateAuthSession(db, other.token)).toBeNull();
    // single use
    await expect(resetPasswordWithCode(db, p, code, "EncoreUnAutre!88")).rejects.toThrow();
  });

  it("never sends a code to an unconfirmed or unknown number, and answers alike", async () => {
    const p = phone();
    await expect(requestPasswordReset(db, p)).resolves.toEqual({ phone: p });
    expect(sent).toHaveLength(0);
    await expect(resetPasswordWithCode(db, p, "123456", "NouveauMotDePasse!7")).rejects.toThrow();
  });

  it("a confirmed number belongs to one account", async () => {
    const a = await createOwnerWithRestaurant("A");
    const b = await createOwnerWithRestaurant("B");
    const p = phone();
    await requestPhoneVerification(db, a.user.id, p);
    await confirmPhone(db, a.user.id, p, sent.at(-1)!.code);
    await expect(requestPhoneVerification(db, b.user.id, p)).rejects.toThrow("phone_taken");
  });
});
