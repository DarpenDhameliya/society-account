import type { Metadata } from "next";
import { ExpenseModal, ExpenseTable } from "@/components/expenses/ExpenseTable";
import { Card, EmptyState } from "@/components/ui/Card";
import { MonthPicker } from "@/components/ui/MonthPicker";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireManager } from "@/lib/auth";
import { getMonthSheet, resolveMonth } from "@/services/ledger";

export const metadata: Metadata = { title: "Expenses" };

export default async function ExpensesPage({
  searchParams,
}: PageProps<"/expenses">) {
  const { societyId } = await requireManager();
  const { month, months } = await resolveMonth(
    societyId,
    (await searchParams).month,
  );
  const { expenses, spent } = await getMonthSheet(societyId, month);

  return (
    <>
      <PageHeader
        title="Expenses"
        description="Fixed expenses from Settings are added here every month."
      >
        <MonthPicker month={month} months={months} />
        <ExpenseModal month={month} />
      </PageHeader>
      <Card flush>
        {expenses.length > 0 ? (
          <ExpenseTable month={month} expenses={expenses} total={spent} />
        ) : (
          <EmptyState>No expenses recorded for this month.</EmptyState>
        )}
      </Card>
    </>
  );
}
