import "server-only";
import { connectDB } from "@/lib/db";
import { httpError } from "@/lib/http-error";
import { Expense } from "@/models/Expense";
import { Ledger } from "@/models/Ledger";

interface ExpenseInput {
  title: string;
  amount: number;
  note: string;
}

export async function addExpense(
  societyId: string,
  month: string,
  details: ExpenseInput,
) {
  await connectDB();
  if (!(await Ledger.exists({ society: societyId, month }))) {
    throw httpError(400, "This month is not open yet.");
  }
  await Expense.create({ society: societyId, month, ...details });
}

export async function updateExpense(
  societyId: string,
  id: string,
  details: ExpenseInput,
) {
  await connectDB();
  const result = await Expense.updateOne(
    { _id: id, society: societyId },
    { $set: details },
  );
  if (!result.matchedCount) {
    throw httpError(404, "This expense was already deleted.");
  }
}

export async function deleteExpense(societyId: string, id: string) {
  await connectDB();
  await Expense.deleteOne({ _id: id, society: societyId });
}
