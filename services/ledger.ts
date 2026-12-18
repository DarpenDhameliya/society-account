import "server-only";
import { cache } from "react";
import { Types } from "mongoose";
import { connectDB, isDuplicateKeyError } from "@/lib/db";
import { compareFlats, flatLabel } from "@/lib/format";
import { currentMonth, nextMonth } from "@/lib/month";
import { Expense } from "@/models/Expense";
import { FixedExpense } from "@/models/FixedExpense";
import { Income } from "@/models/Income";
import { Ledger } from "@/models/Ledger";
import { Payment } from "@/models/Payment";
import { User } from "@/models/User";
import { getSettings } from "@/services/settings";
import type { DueRow, IncomeView, MonthDue, MonthSheet, PaymentStatus } from "@/types";

/**
 * Opens every month up to today that has no ledger yet, copying in the monthly
 * amount and the fixed expenses. Nothing has to be started by hand each month.
 */
export const openMonths = cache(async (societyId: string) => {
  await connectDB();
  const current = currentMonth();
  const last = await Ledger.findOne({ society: societyId })
    .sort({ month: -1 })
    .lean();
  if (last && last.month >= current) return;

  const [settings, fixedExpenses] = await Promise.all([
    getSettings(societyId),
    FixedExpense.find({ society: societyId }).lean(),
  ]);

  let month = last ? nextMonth(last.month) : current;
  for (; month <= current; month = nextMonth(month)) {
    await openMonth(societyId, month, settings.monthlyAmount, fixedExpenses);
  }
});

async function openMonth(
  society: string,
  month: string,
  monthlyAmount: number,
  fixedExpenses: { _id: Types.ObjectId; title: string; amount: number }[],
) {
  try {
    // Expenses go first: the ledger marks the month as completely opened.
    for (const { _id, title, amount } of fixedExpenses) {
      await Expense.updateOne(
        { society, month, fixedExpense: _id },
        { $setOnInsert: { title, amount } },
        { upsert: true },
      );
    }
    await Ledger.updateOne(
      { society, month },
      { $setOnInsert: { monthlyAmount } },
      { upsert: true },
    );
  } catch (error) {
    // Someone else opened the app at the same moment and is opening the month.
    if (!isDuplicateKeyError(error)) throw error;
  }
}

/** All opened months, newest first. */
export const getMonths = cache(async (societyId: string) => {
  const find = () =>
    Ledger.find({ society: societyId }).sort({ month: -1 }).lean();
  await connectDB();
  let ledgers = await find();
  // Only when a new month has begun does anything need to be opened.
  if (!ledgers[0] || ledgers[0].month < currentMonth()) {
    await openMonths(societyId);
    ledgers = await find();
  }
  return ledgers.map(({ month, monthlyAmount }) => ({ month, monthlyAmount }));
});

/** Uses the month from the URL when it exists, otherwise the current month. */
export async function resolveMonth(
  societyId: string,
  requested: string | string[] | undefined,
) {
  const months = (await getMonths(societyId)).map(({ month }) => month);
  return {
    month: months.find((month) => month === requested) ?? currentMonth(),
    months,
  };
}

function describeDue(
  due: number,
  paid: number,
): { due: number; paid: number; remaining: number; status: PaymentStatus } {
  const status = paid >= due ? "paid" : paid > 0 ? "partial" : "pending";
  return { due, paid, remaining: Math.max(0, due - paid), status };
}

const sum = (items: { amount: number }[]) =>
  items.reduce((total, item) => total + item.amount, 0);

/** Money received minus money spent over all months before the given one. */
async function getNetBefore(societyId: string, month: string) {
  // Aggregations do not convert ids by themselves.
  const match = {
    $match: { society: new Types.ObjectId(societyId), month: { $lt: month } },
  };
  const group = { $group: { _id: null, amount: { $sum: "$amount" } } };
  const [received, otherIncome, spent] = await Promise.all([
    Payment.aggregate<{ amount: number }>([match, group]),
    Income.aggregate<{ amount: number }>([match, group]),
    Expense.aggregate<{ amount: number }>([match, group]),
  ]);
  return sum(received) + sum(otherIncome) - sum(spent);
}

export async function getMonthSheet(
  societyId: string,
  month: string,
): Promise<MonthSheet> {
  const [settings, months] = await Promise.all([
    getSettings(societyId),
    getMonths(societyId),
  ]);
  const monthlyAmount =
    months.find((item) => item.month === month)?.monthlyAmount ??
    settings.monthlyAmount;

  const [payments, incomes, expenses, netBefore] = await Promise.all([
    Payment.find({ society: societyId, month }).lean(),
    Income.find({ society: societyId, month }).sort({ paidOn: 1 }).lean(),
    Expense.find({ society: societyId, month }).sort({ createdAt: 1 }).lean(),
    getNetBefore(societyId, month),
  ]);

  // Everyone who owed this month, plus anyone who paid and was removed later.
  const users = await User.find({
    society: societyId,
    flatNumber: { $type: "string" },
    startMonth: { $lte: month },
    $or: [{ active: true }, { leftMonth: { $gt: month } }],
  }).lean();
  const known = new Set(users.map((user) => String(user._id)));
  const missing = payments.filter((item) => !known.has(String(item.user)));
  if (missing.length > 0) {
    users.push(
      ...(await User.find({ _id: { $in: missing.map((item) => item.user) } }).lean()),
    );
  }

  const paymentByUser = new Map(
    payments.map((item) => [String(item.user), item]),
  );
  const incomeViews: IncomeView[] = incomes.map((item) => ({
    id: String(item._id),
    type: item.type,
    userId: item.user ? String(item.user) : undefined,
    paidBy: item.paidBy ?? "",
    method: item.method,
    paidOn: item.paidOn,
    amount: item.amount,
    note: item.note ?? "",
  }));
  const dues: DueRow[] = users
    .map((user) => {
      const payment = paymentByUser.get(String(user._id));
      return {
        userId: String(user._id),
        name: user.name,
        flat: flatLabel(user),
        ...describeDue(monthlyAmount, payment?.amount ?? 0),
        method: payment?.method,
        paidOn: payment?.paidOn,
        extras: incomeViews.filter((item) => item.userId === String(user._id)),
      };
    })
    .sort((a, b) => compareFlats(a.flat, b.flat));

  const opening = settings.openingBalance + netBefore;
  const received = sum(payments);
  const otherIncome = sum(incomes);
  const spent = sum(expenses);

  return {
    month,
    monthlyAmount,
    opening,
    received,
    otherIncome,
    spent,
    closing: opening + received + otherIncome - spent,
    pending: dues.reduce((total, row) => total + row.remaining, 0),
    dues,
    incomes: incomeViews,
    expenses: expenses.map((item) => ({
      id: String(item._id),
      title: item.title,
      amount: item.amount,
      note: item.note ?? "",
      fixed: Boolean(item.fixedExpense),
    })),
  };
}

/** One flat's dues for every month since it started paying, newest first. */
export async function getMemberDues(
  societyId: string,
  userId: string,
  startMonth: string,
): Promise<MonthDue[]> {
  const [months, payments] = await Promise.all([
    getMonths(societyId),
    Payment.find({ society: societyId, user: userId }).lean(),
  ]);
  const paymentByMonth = new Map(payments.map((item) => [item.month, item]));

  return months
    .filter(({ month }) => month >= startMonth || paymentByMonth.has(month))
    .map(({ month, monthlyAmount }) => {
      const payment = paymentByMonth.get(month);
      return {
        month,
        ...describeDue(monthlyAmount, payment?.amount ?? 0),
        paidOn: payment?.paidOn,
      };
    });
}

/** Unpaid maintenance from months before the given one, by user id. */
export async function getOldDues(
  societyId: string,
  month: string,
): Promise<Record<string, number>> {
  const earlier = (await getMonths(societyId)).filter(
    (item) => item.month < month,
  );
  if (earlier.length === 0) return {};

  const [users, payments] = await Promise.all([
    User.find({
      society: societyId,
      active: true,
      flatNumber: { $type: "string" },
    }).lean(),
    Payment.find({ society: societyId, month: { $lt: month } }).lean(),
  ]);
  const paid = new Map(
    payments.map((item) => [`${item.user}:${item.month}`, item.amount]),
  );

  return Object.fromEntries(
    users.map((user) => {
      const total = earlier
        .filter((item) => item.month >= user.startMonth)
        .map((item) =>
          Math.max(
            0,
            item.monthlyAmount - (paid.get(`${user._id}:${item.month}`) ?? 0),
          ),
        )
        .reduce((a, b) => a + b, 0);
      return [String(user._id), total];
    }),
  );
}
