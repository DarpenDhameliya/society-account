import "server-only";
import { PAYMENT_METHODS, type IncomeType } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { httpError } from "@/lib/http-error";
import { today } from "@/lib/month";
import { Income } from "@/models/Income";
import { Ledger } from "@/models/Ledger";
import { User } from "@/models/User";
import { flatLabel } from "@/lib/format";

interface IncomeInput {
  type: IncomeType;
  amount: number;
  paidBy: string;
  /** Set when a member paid; the name and flat then fill "paid by". */
  userId?: string;
  method: (typeof PAYMENT_METHODS)[number];
  paidOn: string;
  note: string;
}

function checkDate(paidOn: string) {
  if (paidOn > today()) {
    throw httpError(400, "Payment date cannot be in the future.");
  }
}

async function resolvePayer(societyId: string, details: IncomeInput) {
  const { userId, ...rest } = details;
  if (!userId) return rest;
  const user = await User.findOne({
    _id: userId,
    society: societyId,
    flatNumber: { $type: "string" },
  }).lean();
  if (!user) throw httpError(404, "This flat was not found.");
  return { ...rest, user: user._id, paidBy: `${flatLabel(user)} ${user.name}` };
}

export async function addIncome(
  societyId: string,
  month: string,
  details: IncomeInput,
) {
  await connectDB();
  checkDate(details.paidOn);
  if (!(await Ledger.exists({ society: societyId, month }))) {
    throw httpError(400, "This month is not open yet.");
  }
  await Income.create({
    society: societyId,
    month,
    ...(await resolvePayer(societyId, details)),
  });
}

export async function updateIncome(
  societyId: string,
  id: string,
  details: IncomeInput,
) {
  await connectDB();
  checkDate(details.paidOn);
  const result = await Income.updateOne(
    { _id: id, society: societyId },
    { $set: await resolvePayer(societyId, details) },
  );
  if (!result.matchedCount) {
    throw httpError(404, "This income was already deleted.");
  }
}

export async function deleteIncome(societyId: string, id: string) {
  await connectDB();
  await Income.deleteOne({ _id: id, society: societyId });
}
