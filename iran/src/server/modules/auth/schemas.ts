import { z } from "zod";
import { normalizeIranMobile } from "@/lib/phone";
import { OFFERED_KINDS } from "@/lib/restaurant-kind";
import { PASSWORD_MIN_LENGTH } from "@/server/auth/password";

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(320));

export const passwordSchema = z.string().min(PASSWORD_MIN_LENGTH, { message: "password_too_short" }).max(200);

export const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: emailSchema,
  password: passwordSchema,
  restaurantName: z.string().trim().min(2).max(160),
  kind: z.enum(OFFERED_KINDS).default("restaurant"),
  /** Mobile (09…), confirmed later by SMS: it is how a forgotten password is recovered. */
  phone: z
    .string()
    .trim()
    .optional()
    .transform((v, ctx) => {
      if (!v) return undefined;
      const n = normalizeIranMobile(v);
      if (!n) ctx.addIssue({ code: "custom", message: "invalid_phone" });
      return n ?? undefined;
    }),
});
export type SignupInput = z.input<typeof signupSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;
