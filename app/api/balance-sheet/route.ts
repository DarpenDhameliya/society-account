import { handler } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeSociety } from "@/lib/auth";
import { getMonthSheet, resolveMonth } from "@/services/ledger";

/** GET /api/balance-sheet?month=2026-12 (the current month when left out) */
export const GET = handler(async (request) => {
  const { societyId } = await authorizeSociety();
  const requested = request.nextUrl.searchParams.get("month") ?? undefined;
  const { month } = await resolveMonth(societyId, requested);
  return success("Balance sheet loaded.", await getMonthSheet(societyId, month));
});
