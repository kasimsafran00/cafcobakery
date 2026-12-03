import { z } from "zod";
import { BUSINESS_TYPES, ROLES, TEAM_SIZES } from "./types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Indian mobile: optional +91 / 0 prefix, then 10 digits starting 6–9. Spaces and dashes allowed.
const PHONE = /^(?:\+?91|0)?[6-9]\d{9}$/;

/** Emails → lower-case; Indian mobiles → bare 10 digits, so "+91 98765 43210" and "9876543210" match. */
export function normaliseContact(value: string) {
  const v = value.trim();
  if (v.includes("@")) return v.toLowerCase();
  const digits = v.replace(/[\s()-]/g, "");
  return PHONE.test(digits) ? digits.slice(-10) : digits;
}

export function isEmailOrPhone(value: string) {
  const v = normaliseContact(value);
  return EMAIL.test(v) || PHONE.test(v);
}

const contact = z
  .string()
  .trim()
  .min(1, "Enter an email address or mobile number")
  .refine(isEmailOrPhone, "Enter a valid email or 10-digit mobile number");

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name"),
    contact,
    password: z.string().min(8, "Use at least 8 characters"),
    confirm: z.string().min(1, "Re-enter your password"),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords don't match" });

export const signInSchema = z.object({
  contact,
  password: z.string().min(1, "Enter your password"),
});

export const businessSchema = z.object({
  name: z.string().trim().min(2, "Enter your business name"),
  type: z.enum(BUSINESS_TYPES, { errorMap: () => ({ message: "Choose a business type" }) }),
  teamSize: z.enum(TEAM_SIZES, { errorMap: () => ({ message: "Choose a range" }) }),
  address: z.string().trim().min(5, "Enter the building, street and area"),
  city: z.string().trim().min(2, "Enter the city or district"),
  pin: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
});

export const employeeSchema = z.object({
  name: z.string().trim().min(2, "Enter the employee's full name"),
  contact,
  role: z.enum(ROLES, { errorMap: () => ({ message: "Select a role" }) }),
});

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Runs a zod schema and returns either the parsed data or a flat map of first errors per field. */
export function validate<T extends z.ZodTypeAny>(
  schema: T,
  values: unknown,
): { ok: true; data: z.infer<T> } | { ok: false; errors: FieldErrors<z.infer<T>> } {
  const result = schema.safeParse(values);
  if (result.success) return { ok: true, data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0]);
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors: errors as FieldErrors<z.infer<T>> };
}
