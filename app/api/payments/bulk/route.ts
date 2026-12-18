import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { bulkPaymentSchema } from "@/lib/validation";
import { markPaidInCash } from "@/services/payments";

/** Marks many flats as paid in cash at once. */
export const POST = handler(async (request) => {
  const { societyId } = await authorizeManager();
  const { month, userIds } = parseWith(bulkPaymentSchema, await readBody(request));
  const count = await markPaidInCash(societyId, month, userIds);
  return success(
    `${count} ${count === 1 ? "flat" : "flats"} marked as paid in cash.`,
    { count },
  );
});
