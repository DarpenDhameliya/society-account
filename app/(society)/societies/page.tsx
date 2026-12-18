import type { Metadata } from "next";
import { SocietyModal } from "@/components/societies/SocietyModal";
import { SocietyTable } from "@/components/societies/SocietyTable";
import { Card, EmptyState } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireAdmin } from "@/lib/auth";
import { formatMoney, formatMonth } from "@/lib/format";
import { currentMonth } from "@/lib/month";
import { getSocietySummaries } from "@/services/societies";

export const metadata: Metadata = { title: "Societies" };

export default async function SocietiesPage() {
  await requireAdmin();
  const societies = await getSocietySummaries();

  const total = (pick: (item: (typeof societies)[number]) => number) =>
    societies.reduce((sum, item) => sum + pick(item), 0);
  const stats = [
    { label: "Societies", value: String(societies.length) },
    { label: "Flats in total", value: String(total((s) => s.flats)) },
    { label: "Received this month", value: formatMoney(total((s) => s.received)) },
    { label: "Pending this month", value: formatMoney(total((s) => s.pending)) },
    { label: "Money in hand", value: formatMoney(total((s) => s.closing)) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Societies"
        description={`All societies, ${formatMonth(currentMonth())}. Open one to manage it like its pramukh.`}
      >
        <SocietyModal />
      </PageHeader>
      <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-surface sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(({ label, value }) => (
          <div key={label} className="border-r border-b border-line p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Card flush>
        {societies.length > 0 ? (
          <SocietyTable societies={societies} />
        ) : (
          <EmptyState>
            No society yet. Add the first one with its pramukh, and the pramukh
            can then sign in and add the members.
          </EmptyState>
        )}
      </Card>
    </div>
  );
}
