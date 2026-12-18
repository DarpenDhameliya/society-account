import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { fixedExpenseSchema } from "@/lib/validation";
import { addFixedExpense } from "@/services/society";

export const POST = handler(async (request) => {
  const { societyId } = await authorizeManager();
  const input = parseWith(fixedExpenseSchema, await readBody(request));
  await addFixedExpense(societyId, input);
  return success("Fixed expense added.", null, 201);
});
