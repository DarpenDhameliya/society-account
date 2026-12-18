import "server-only";
import { PAYMENT_METHODS } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { httpError } from "@/lib/http-error";
import { today } from "@/lib/month";
import { Ledger } from "@/models/Ledger";
import { Payment } from "@/models/Payment";
import { User } from "@/models/User";

interface PaymentInput {
  userId: string;
  month: string;
  amount: number;
  method: (typeof PAYMENT_METHODS)[number];
  paidOn: string;
}

/** One payment per flat per month. Saving again replaces the amount. */
export async function savePayment(
  societyId: string,
  { userId, month, ...details }: PaymentInput,
) {
  await connectDB();
  if (details.paidOn > today()) {
    throw httpError(400, "Payment date cannot be in the future.");
  }
  const [user, ledger] = await Promise.all([
    User.exists({
      _id: userId,
      society: societyId,
      flatNumber: { $type: "string" },
    }),
    Ledger.exists({ society: societyId, month }),
  ]);
  if (!user) throw httpError(404, "This flat was not found.");
  if (!ledger) throw httpError(400, "This month is not open yet.");

  await Payment.updateOne(
    { user: userId, month },
    { $set: { society: societyId, ...details } },
    { upsert: true },
  );
}

export async function deletePayment(
  societyId: string,
  userId: string,
  month: string,
) {
  await connectDB();
  await Payment.deleteOne({ society: societyId, user: userId, month });
}

/**
 * Marks flats as fully paid in cash for today. A flat that paid part of the
 * month gets its total raised to the full amount. Flats already paid are left.
 * Returns how many flats were changed.
 */
export async function markPaidInCash(
  societyId: string,
  month: string,
  userIds: string[],
) {
  await connectDB();
  const ledger = await Ledger.findOne({ society: societyId, month }).lean();
  if (!ledger) throw httpError(400, "This month is not open yet.");
  if (ledger.monthlyAmount < 1) {
    throw httpError(400, "The monthly amount for this month is zero.");
  }

  const [users, payments] = await Promise.all([
    User.find({
      _id: { $in: userIds },
      society: societyId,
      flatNumber: { $type: "string" },
    })
      .select("_id")
      .lean(),
    Payment.find({ society: societyId, month, user: { $in: userIds } }).lean(),
  ]);
  if (users.length === 0) throw httpError(404, "These flats were not found.");

  const paid = new Map(payments.map((item) => [String(item.user), item.amount]));
  const unpaid = users.filter(
    (user) => (paid.get(String(user._id)) ?? 0) < ledger.monthlyAmount,
  );
  if (unpaid.length === 0) {
    throw httpError(400, "The selected flats have already paid.");
  }

  await Payment.bulkWrite(
    unpaid.map((user) => ({
      updateOne: {
        filter: { user: user._id, month },
        update: {
          $set: {
            society: societyId,
            amount: ledger.monthlyAmount,
            method: "Cash",
            paidOn: today(),
          },
        },
        upsert: true,
      },
    })),
  );
  return unpaid.length;
}
