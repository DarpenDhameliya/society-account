import "server-only";
import { connectDB } from "@/lib/db";
import { httpError } from "@/lib/http-error";
import { currentMonth } from "@/lib/month";
import { Expense } from "@/models/Expense";
import { FixedExpense } from "@/models/FixedExpense";
import { Ledger } from "@/models/Ledger";
import { Society } from "@/models/Society";
import { openMonths } from "@/services/ledger";

interface SettingsInput {
  societyName: string;
  monthlyAmount: number;
  openingBalance: number;
  applyFrom: "current" | "next";
}

interface FixedExpenseInput {
  title: string;
  amount: number;
}

export async function updateSettings(
  societyId: string,
  { applyFrom, societyName, ...settings }: SettingsInput,
) {
  await connectDB();
  // Open the current month with the old amount first, so "next" is respected.
  await openMonths(societyId);
  await Society.updateOne(
    { _id: societyId },
    { $set: { name: societyName, ...settings } },
  );
  if (applyFrom === "current") {
    await Ledger.updateOne(
      { society: societyId, month: currentMonth() },
      { $set: { monthlyAmount: settings.monthlyAmount } },
    );
  }
}

/** Adds the fixed expense, and its entry in the current month. */
export async function addFixedExpense(
  societyId: string,
  details: FixedExpenseInput,
) {
  await openMonths(societyId);
  const created = await FixedExpense.create({ society: societyId, ...details });
  await Expense.create({
    society: societyId,
    month: currentMonth(),
    fixedExpense: created._id,
    ...details,
  });
}

export async function updateFixedExpense(
  societyId: string,
  id: string,
  details: FixedExpenseInput,
) {
  await openMonths(societyId);
  const updated = await FixedExpense.findOneAndUpdate(
    { _id: id, society: societyId },
    { $set: details },
  );
  if (!updated) throw httpError(404, "This fixed expense was already deleted.");
  await Expense.updateOne(
    { society: societyId, month: currentMonth(), fixedExpense: updated._id },
    { $set: details },
  );
}

/** Entries already written into a month stay there. */
export async function stopFixedExpense(societyId: string, id: string) {
  await openMonths(societyId);
  await FixedExpense.deleteOne({ _id: id, society: societyId });
}
