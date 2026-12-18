export const SESSION_COOKIE = "society_session";
/** The society the admin is currently looking at. */
export const SOCIETY_COOKIE = "society_selected";

export const PAYMENT_METHODS = ["Cash", "UPI", "Bank", "Cheque"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Money the society earns besides monthly maintenance. */
export const INCOME_TYPES = [
  "Flat transfer fee",
  "Parking",
  "Hall rent",
  "Other",
] as const;
export type IncomeType = (typeof INCOME_TYPES)[number];
