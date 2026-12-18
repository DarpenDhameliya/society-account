import "server-only";
import { cache } from "react";
import { connectDB } from "@/lib/db";
import { FixedExpense } from "@/models/FixedExpense";
import { httpError } from "@/lib/http-error";
import { Society } from "@/models/Society";
import type { FixedExpenseView } from "@/types";

/** One read of the society per request, shared by everything that needs it. */
export const getSociety = cache(async (societyId: string) => {
  await connectDB();
  return Society.findById(societyId).lean();
});

export async function getSettings(societyId: string) {
  const society = await getSociety(societyId);
  if (!society) throw httpError(404, "Society not found.");
  return {
    societyName: society.name,
    monthlyAmount: society.monthlyAmount,
    openingBalance: society.openingBalance,
  };
}

export async function getFixedExpenses(
  societyId: string,
): Promise<FixedExpenseView[]> {
  await connectDB();
  const items = await FixedExpense.find({ society: societyId })
    .sort({ createdAt: 1 })
    .lean();
  return items.map(({ _id, title, amount }) => ({
    id: String(_id),
    title,
    amount,
  }));
}
