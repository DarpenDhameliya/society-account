import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { expenseSchema } from "@/lib/validation";
import { addExpense } from "@/services/expenses";

export const POST = handler(async (request) => {
  const { societyId } = await authorizeManager();
  const { month, ...details } = parseWith(expenseSchema, await readBody(request));
  await addExpense(societyId, month, details);
  return success("Expense added.", null, 201);
});
