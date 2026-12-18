import type { Metadata } from "next";
import { BalanceStatement } from "@/components/reports/BalanceStatement";
import { BalanceSummary } from "@/components/reports/BalanceSummary";
import { FlatPaymentList } from "@/components/reports/FlatPaymentList";
import { DownloadPdfLink } from "@/components/reports/DownloadPdfLink";
import { Card } from "@/components/ui/Card";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireSociety } from "@/lib/auth";
import { formatMoney, formatMonth } from "@/lib/format";
import { getMonthSheet, resolveMonth } from "@/services/ledger";

export const metadata: Metadata = { title: "Balance sheet" };

export default async function BalanceSheetPage({
  searchParams,
}: PageProps<"/balance-sheet">) {
  const user = await requireSociety();
  const { month, months } = await resolveMonth(
    user.societyId,
    (await searchParams).month,
  );
  const sheet = await getMonthSheet(user.societyId, month);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Balance sheet, ${formatMonth(month)}`}
        description={user.societyName}
      >
        <MonthPicker month={month} months={months} />
        <DownloadPdfLink month={month} />
      </PageHeader>
      <BalanceSummary sheet={sheet} />
      <BalanceStatement sheet={sheet} />
      <Card
        title="Maintenance by flat"
        flush
        aside={
          <p className="text-sm text-muted">
            {formatMoney(sheet.pending)} still to be received
          </p>
        }
      >
        <FlatPaymentList dues={sheet.dues} />
      </Card>
    </div>
  );
}
