import "server-only";
import { connectDB, isDuplicateKeyError } from "@/lib/db";
import { httpError } from "@/lib/http-error";
import { currentMonth } from "@/lib/month";
import { hashPassword } from "@/lib/password";
import type { z } from "zod";
import type { societySchema } from "@/lib/validation";
import { Society } from "@/models/Society";
import { User } from "@/models/User";
import { getMonthSheet } from "@/services/ledger";
import { checkSpecialPassword } from "@/services/members";
import type { SocietySummary } from "@/types";

/** Every society with its pramukh and this month's money, for the admin. */
export async function getSocietySummaries(): Promise<SocietySummary[]> {
  await connectDB();
  const societies = await Society.find().sort({ createdAt: -1 }).lean();
  const month = currentMonth();

  return Promise.all(
    societies.map(async ({ _id, name, monthlyAmount }) => {
      const [sheet, pramukh, flats] = await Promise.all([
        getMonthSheet(String(_id), month),
        User.findOne({ society: _id, role: "pramukh", active: true })
          .sort({ createdAt: 1 })
          .lean(),
        User.countDocuments({
          society: _id,
          active: true,
          flatNumber: { $type: "string" },
        }),
      ]);
      return {
        id: String(_id),
        name,
        pramukhName: pramukh?.name ?? "",
        pramukhMobile: pramukh?.mobile ?? "",
        flats,
        monthlyAmount,
        received: sheet.received + sheet.otherIncome,
        spent: sheet.spent,
        pending: sheet.pending,
        closing: sheet.closing,
      };
    }),
  );
}

/** Creates a society together with the pramukh who will run it. */
export async function createSociety(input: z.output<typeof societySchema>) {
  await connectDB();
  const password = checkSpecialPassword(input.password, input.mobile);
  const used = await User.exists({ mobile: input.mobile, active: true });
  if (used) {
    throw httpError(409, "This mobile number is already used by another account.");
  }

  const society = await Society.create({
    name: input.societyName,
    monthlyAmount: input.monthlyAmount,
    openingBalance: input.openingBalance,
  });
  try {
    await User.create({
      role: "pramukh",
      society: society._id,
      name: input.name,
      mobile: input.mobile,
      flatNumber: input.flatNumber || undefined,
      wing: input.wing,
      passwordHash: await hashPassword(password),
      startMonth: currentMonth(),
    });
  } catch (error) {
    await Society.deleteOne({ _id: society._id });
    if (isDuplicateKeyError(error)) {
      throw httpError(409, "This mobile number is already used by another account.");
    }
    throw error;
  }
  return String(society._id);
}

export async function societyExists(id: string) {
  await connectDB();
  return /^[a-f\d]{24}$/i.test(id) && Boolean(await Society.exists({ _id: id }));
}
