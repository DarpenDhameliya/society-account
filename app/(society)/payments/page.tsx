import type { Metadata } from "next";
import { IncomeModal, IncomeTable } from "@/components/income/IncomeTable";
import { BulkPayBar, BulkPayProvider } from "@/components/payments/BulkPay";
import { PaymentTable } from "@/components/payments/PaymentTable";
import { Card, EmptyState } from "@/components/ui/Card";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireManager } from "@/lib/auth";
import { formatMoney } from "@/lib/format";
import { getMonthSheet, getOldDues, resolveMonth } from "@/services/ledger";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage({
  searchParams,
}: PageProps<"/payments">) {
  const { societyId } = await requireManager();
  const { month, months } = await resolveMonth(
    societyId,
    (await searchParams).month,
  );
  const [sheet, oldDues] = await Promise.all([
    getMonthSheet(societyId, month),
    getOldDues(societyId, month),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description={`Maintenance ${formatMoney(sheet.received)} received, ${formatMoney(sheet.pending)} remaining. Other income ${formatMoney(sheet.otherIncome)}.`}
      >
        <MonthPicker month={month} months={months} />
      </PageHeader>
      <BulkPayProvider>
        <Card
          title="Maintenance"
          flush
          aside={sheet.dues.length > 0 && <BulkPayBar month={month} />}
        >
          {sheet.dues.length > 0 ? (
            <PaymentTable month={month} dues={sheet.dues} oldDues={oldDues} />
          ) : (
            <EmptyState>
              No flats for this month. Add members first, then record payments
              here.
            </EmptyState>
          )}
        </Card>
      </BulkPayProvider>
      <Card
        title="Other income"
        flush
        aside={<IncomeModal month={month} />}
      >
        {sheet.incomes.length > 0 ? (
          <IncomeTable
            month={month}
            incomes={sheet.incomes}
            total={sheet.otherIncome}
          />
        ) : (
          <EmptyState>
            No other income this month. Add money received for a flat transfer,
            parking or hall rent.
          </EmptyState>
        )}
      </Card>
    </div>
  );
}
