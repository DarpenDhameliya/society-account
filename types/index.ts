import type { IncomeType, PaymentMethod } from "@/lib/constants";
import type { Role } from "@/models/User";

export interface ApiResponse<T = null> {
  success: boolean;
  message: string;
  data?: T;
}

export interface MemberView {
  id: string;
  name: string;
  mobile: string;
  role: Role;
  flat: string;
  flatNumber: string;
  wing: string;
  startMonth: string;
  usesDefaultPassword: boolean;
  bikes: { number: string; model: string }[];
}

export type PaymentStatus = "paid" | "partial" | "pending";

export interface DueRow {
  userId: string;
  name: string;
  flat: string;
  due: number;
  paid: number;
  remaining: number;
  status: PaymentStatus;
  method?: PaymentMethod;
  paidOn?: string;
  /** Other money this flat paid, such as parking. */
  extras: IncomeView[];
}

export interface ExpenseView {
  id: string;
  title: string;
  amount: number;
  note: string;
  fixed: boolean;
}

export interface IncomeView {
  id: string;
  type: IncomeType;
  userId?: string;
  paidBy: string;
  method: PaymentMethod;
  paidOn: string;
  amount: number;
  note: string;
}

export interface FixedExpenseView {
  id: string;
  title: string;
  amount: number;
}

export interface MonthSheet {
  month: string;
  monthlyAmount: number;
  opening: number;
  /** Maintenance received from the flats. */
  received: number;
  /** Other income: flat transfer fees, parking and so on. */
  otherIncome: number;
  spent: number;
  closing: number;
  /** Maintenance for this month that has not been received yet. */
  pending: number;
  dues: DueRow[];
  incomes: IncomeView[];
  expenses: ExpenseView[];
}

export interface MonthDue {
  month: string;
  due: number;
  paid: number;
  remaining: number;
  status: PaymentStatus;
  paidOn?: string;
}

/** One society as the admin sees it in the overview. */
export interface SocietySummary {
  id: string;
  name: string;
  pramukhName: string;
  pramukhMobile: string;
  flats: number;
  monthlyAmount: number;
  /** For the current month. */
  received: number;
  spent: number;
  pending: number;
  /** Money in hand now, carried over from all months. */
  closing: number;
}
