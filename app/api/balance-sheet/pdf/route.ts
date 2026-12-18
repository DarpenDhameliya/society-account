import { handler } from "@/lib/api/handler";
import { authorizeSociety } from "@/lib/auth";
import { buildBalanceSheetPdf } from "@/services/balance-sheet-pdf";
import { getMonthSheet, resolveMonth } from "@/services/ledger";

/** GET /api/balance-sheet/pdf?month=2026-12 downloads the balance sheet. */
export const GET = handler(async (request) => {
  const user = await authorizeSociety();
  const requested = request.nextUrl.searchParams.get("month") ?? undefined;
  const { month } = await resolveMonth(user.societyId, requested);
  const sheet = await getMonthSheet(user.societyId, month);
  const pdf = await buildBalanceSheetPdf(user.societyName, sheet);

  return new Response(new Blob([new Uint8Array(pdf)]), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="balance-sheet-${month}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
});
