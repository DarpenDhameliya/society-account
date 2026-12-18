import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { expenseSchema, objectId } from "@/lib/validation";
import { deleteExpense, updateExpense } from "@/services/expenses";

export const PUT = handler<{ id: string }>(async (request, params) => {
  const { societyId } = await authorizeManager();
  const id = parseWith(objectId, params.id);
  const { title, amount, note } = parseWith(expenseSchema, await readBody(request));
  await updateExpense(societyId, id, { title, amount, note });
  return success("Expense updated.");
});

export const DELETE = handler<{ id: string }>(async (_request, params) => {
  const { societyId } = await authorizeManager();
  await deleteExpense(societyId, parseWith(objectId, params.id));
  return success("Expense deleted.");
});
