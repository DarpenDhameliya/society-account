import type { Metadata } from "next";
import Link from "next/link";
import { BalanceSummary } from "@/components/reports/BalanceSummary";
import { Card, EmptyState } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireSociety } from "@/lib/auth";
import { formatMoney, formatMonth } from "@/lib/format";
import { currentMonth } from "@/lib/month";
import { getMonthSheet } from "@/services/ledger";
import type { DueRow, ExpenseView, MonthSheet } from "@/types";

export const metadata: Metadata = { title: "Dashboard" };

const LIST_LIMIT = 6;
const linkClass = "text-sm font-medium text-brand hover:underline";

export default async function DashboardPage() {
  const user = await requireSociety();
  const sheet = await getMonthSheet(user.societyId, currentMonth());
  const own = sheet.dues.find((row) => row.userId === user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={formatMonth(sheet.month)}
        description={`Maintenance is ${formatMoney(sheet.monthlyAmount)} per flat this month.`}
      />
      {own && <OwnStatus row={own} />}
      <BalanceSummary sheet={sheet} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Collection sheet={sheet} isManager={user.isManager} />
        <Expenses expenses={sheet.expenses} isManager={user.isManager} />
      </div>
    </div>
  );
}

function OwnStatus({ row }: { row: DueRow }) {
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          {row.remaining > 0
            ? `Your flat ${row.flat} has ${formatMoney(row.remaining)} left to pay.`
            : `Your flat ${row.flat} has paid for this month.`}
        </p>
        <StatusBadge status={row.status} />
      </div>
    </Card>
  );
}

function Collection({
  sheet,
  isManager,
}: {
  sheet: MonthSheet;
  isManager: boolean;
}) {
  const total = sheet.dues.length;
  const unpaid = sheet.dues.filter((row) => row.remaining > 0);
  const paid = total - unpaid.length;

  return (
    <Card
      title="Maintenance collection"
      aside={
        isManager && (
          <Link href="/payments" className={linkClass}>
            Record payments
          </Link>
        )
      }
    >
      {total === 0 ? (
        <p className="text-sm text-muted">
          No flats added yet.{" "}
          {isManager && (
            <Link href="/members" className={linkClass}>
              Add the first member
            </Link>
          )}
        </p>
      ) : (
        <>
          <div className="mb-2 flex justify-between gap-4 text-sm">
            <span>
              {paid} of {total} flats paid
            </span>
            <span className="text-muted">
              {formatMoney(sheet.pending)} remaining
            </span>
          </div>
          <progress
            value={paid}
            max={total}
            aria-label="Flats paid"
            className="block h-2 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-brand"
          />
          <ul className="mt-4 divide-y divide-line">
            {unpaid.slice(0, LIST_LIMIT).map((row) => (
              <li
                key={row.userId}
                className="flex justify-between gap-4 py-2.5 text-sm"
              >
                <span>
                  <span className="font-medium">{row.flat}</span> {row.name}
                </span>
                <span className="text-due tabular-nums">
                  {formatMoney(row.remaining)}
                </span>
              </li>
            ))}
          </ul>
          {unpaid.length > LIST_LIMIT && (
            <p className="pt-2 text-sm text-muted">
              and {unpaid.length - LIST_LIMIT} more flats
            </p>
          )}
        </>
      )}
    </Card>
  );
}

function Expenses({
  expenses,
  isManager,
}: {
  expenses: ExpenseView[];
  isManager: boolean;
}) {
  return (
    <Card
      title="Expenses"
      flush={expenses.length === 0}
      aside={
        <Link
          href={isManager ? "/expenses" : "/balance-sheet"}
          className={linkClass}
        >
          {isManager ? "Manage expenses" : "See balance sheet"}
        </Link>
      }
    >
      {expenses.length === 0 ? (
        <EmptyState>No expenses this month.</EmptyState>
      ) : (
        <ul className="-my-2.5 divide-y divide-line">
          {expenses.map((item) => (
            <li
              key={item.id}
              className="flex justify-between gap-4 py-2.5 text-sm"
            >
              <span className="min-w-0 break-words">{item.title}</span>
              <span className="tabular-nums">{formatMoney(item.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
