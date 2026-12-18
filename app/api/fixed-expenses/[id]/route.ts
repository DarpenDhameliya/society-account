import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { fixedExpenseSchema, objectId } from "@/lib/validation";
import { stopFixedExpense, updateFixedExpense } from "@/services/society";

export const PUT = handler<{ id: string }>(async (request, params) => {
  const { societyId } = await authorizeManager();
  const id = parseWith(objectId, params.id);
  await updateFixedExpense(
    societyId,
    id,
    parseWith(fixedExpenseSchema, await readBody(request)),
  );
  return success("Fixed expense updated.");
});

export const DELETE = handler<{ id: string }>(async (_request, params) => {
  const { societyId } = await authorizeManager();
  await stopFixedExpense(societyId, parseWith(objectId, params.id));
  return success("Fixed expense stopped.");
});
