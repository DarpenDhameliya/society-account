import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { incomeSchema, objectId } from "@/lib/validation";
import { deleteIncome, updateIncome } from "@/services/incomes";

export const PUT = handler<{ id: string }>(async (request, params) => {
  const { societyId } = await authorizeManager();
  const id = parseWith(objectId, params.id);
  const { type, amount, paidBy, userId, method, paidOn, note } = parseWith(
    incomeSchema,
    await readBody(request),
  );
  await updateIncome(societyId, id, {
    type,
    amount,
    paidBy,
    userId,
    method,
    paidOn,
    note,
  });
  return success("Income updated.");
});

export const DELETE = handler<{ id: string }>(async (_request, params) => {
  const { societyId } = await authorizeManager();
  await deleteIncome(societyId, parseWith(objectId, params.id));
  return success("Income deleted.");
});
