import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { incomeSchema } from "@/lib/validation";
import { addIncome } from "@/services/incomes";

export const POST = handler(async (request) => {
  const { societyId } = await authorizeManager();
  const { month, ...details } = parseWith(incomeSchema, await readBody(request));
  await addIncome(societyId, month, details);
  return success("Income added.", null, 201);
});
