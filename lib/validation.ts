import { z } from "zod";
import { INCOME_TYPES, PAYMENT_METHODS } from "@/lib/constants";
import { isMonth } from "@/lib/month";

const MAX_AMOUNT = 100_000_000;

const amount = (label: string, min = 0) =>
  z.preprocess(
    (value) => (typeof value === "number" ? String(value) : value),
    z
      .string()
      .trim()
      .regex(/^-?\d+$/, `${label} must be a whole number of rupees.`)
      .transform(Number)
      .refine((value) => value >= min, `${label} must be at least ${min}.`)
      .refine((value) => value <= MAX_AMOUNT, `${label} is too large.`),
  );

const text = (label: string, max = 80) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} is too long.`);

export const monthSchema = z
  .string()
  .refine(isMonth, "Choose a valid month.");

export const objectId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "This record was not found.");

/** Accepts "+91 98765 43210" and similar, and keeps the 10 digits. */
export const mobile = z
  .string()
  .transform((value) =>
    value.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, ""),
  )
  .refine(
    (value) => /^[6-9]\d{9}$/.test(value),
    "Enter a valid 10 digit mobile number.",
  );

export const newPassword = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(100, "Password is too long.");

export const memberSchema = z.object({
  flatNumber: text("Flat number", 10).toUpperCase(),
  wing: z.string().trim().max(10, "Wing is too long.").toUpperCase(),
  name: text("Name"),
  mobile,
  startMonth: monthSchema,
  role: z.enum(["member", "pramukh"]).optional(),
  /** The special password, used only for a pramukh. */
  password: z.string().max(100, "Password is too long.").default(""),
  bikes: z
    .array(
      z.object({
        number: text("Bike number", 15).transform((value) =>
          value.toUpperCase().replace(/[\s-]+/g, ""),
        ),
        model: z.string().trim().max(40, "Bike model is too long."),
      }),
    )
    .max(20, "Too many bikes.")
    .refine(
      (bikes) => new Set(bikes.map((bike) => bike.number)).size === bikes.length,
      "The same bike number is entered twice.",
    ),
});

export const paymentSchema = z.object({
  userId: objectId,
  month: monthSchema,
  amount: amount("Amount", 1),
  method: z.enum(PAYMENT_METHODS, "Choose a payment method."),
  paidOn: z.iso.date("Choose a valid date."),
});

export const bulkPaymentSchema = z.object({
  month: monthSchema,
  userIds: z
    .array(objectId)
    .min(1, "Select at least one flat.")
    .max(500, "Too many flats selected."),
});

export const incomeSchema = z.object({
  month: monthSchema,
  type: z.enum(INCOME_TYPES, "Choose what the money is for."),
  amount: amount("Amount", 1),
  paidBy: z.string().trim().max(80, "Name is too long."),
  userId: objectId.optional(),
  method: z.enum(PAYMENT_METHODS, "Choose a payment method."),
  paidOn: z.iso.date("Choose a valid date."),
  note: z.string().trim().max(200, "Note is too long."),
});

export const expenseSchema = z.object({
  month: monthSchema,
  title: text("Expense name"),
  amount: amount("Amount"),
  note: z.string().trim().max(200, "Note is too long."),
});

export const fixedExpenseSchema = expenseSchema.pick({
  title: true,
  amount: true,
});

export const settingsSchema = z.object({
  societyName: text("Society name"),
  monthlyAmount: amount("Monthly amount"),
  openingBalance: amount("Opening balance", -MAX_AMOUNT),
  applyFrom: z.enum(["current", "next"]),
});

export const societySchema = z.object({
  societyName: text("Society name"),
  monthlyAmount: amount("Monthly amount"),
  openingBalance: amount("Opening balance", -MAX_AMOUNT),
  /** The pramukh who will run this society. */
  name: text("Pramukh name"),
  mobile,
  password: newPassword,
  flatNumber: z.string().trim().max(10, "Flat number is too long.").toUpperCase(),
  wing: z.string().trim().max(10, "Wing is too long.").toUpperCase(),
});

export const loginSchema = z.object({
  mobile,
  password: z.string().max(200),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().max(200),
  newPassword,
  confirmPassword: z.string().max(200),
});

export type MemberInput = z.output<typeof memberSchema>;

/** Forms send bikes as two lists, one for numbers and one for models. */
export function readMemberBody(body: Record<string, unknown>) {
  const list = (value: unknown) =>
    Array.isArray(value) ? value.map(String) : [];
  const models = list(body.bikeModel);
  const bikes = list(body.bikeNumber)
    .map((number, index) => ({ number, model: models[index] ?? "" }))
    .filter((bike) => bike.number.trim() || bike.model.trim());
  return { ...body, bikes };
}
