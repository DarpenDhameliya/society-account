import { z } from "zod";
import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { monthSchema, objectId, paymentSchema } from "@/lib/validation";
import { deletePayment, savePayment } from "@/services/payments";

export const POST = handler(async (request) => {
  const { societyId } = await authorizeManager();
  const input = parseWith(paymentSchema, await readBody(request));
  await savePayment(societyId, input);
  return success("Payment saved.");
});

const paymentKey = z.object({ userId: objectId, month: monthSchema });

export const DELETE = handler(async (request) => {
  const { societyId } = await authorizeManager();
  const { searchParams } = request.nextUrl;
  const { userId, month } = parseWith(paymentKey, {
    userId: searchParams.get("userId"),
    month: searchParams.get("month"),
  });
  await deletePayment(societyId, userId, month);
  return success("Payment removed.");
});
