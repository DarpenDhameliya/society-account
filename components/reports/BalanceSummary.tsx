import { formatMoney } from "@/lib/format";
import type { MonthSheet } from "@/types";

/** Opening + received − spent = money in hand, read left to right. */
export function BalanceSummary({ sheet }: { sheet: MonthSheet }) {
  const short = sheet.closing < 0;
  const items = [
    { sign: "", label: "Opening balance", amount: sheet.opening },
    {
      sign: "+",
      label: "Received",
      amount: sheet.received + sheet.otherIncome,
    },
    { sign: "−", label: "Spent", amount: sheet.spent },
  ];

  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-4">
      {items.map(({ sign, label, amount }) => (
        <div
          key={label}
          className="border-b border-line p-4 even:border-l md:border-b-0 md:border-l md:p-5 md:first:border-l-0"
        >
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">
            {sign && <span className="mr-1 text-muted">{sign}</span>}
            {formatMoney(amount)}
          </dd>
        </div>
      ))}
      <div
        className={`p-4 md:p-5 ${
          short ? "bg-danger-soft text-danger" : "bg-brand-soft text-brand-dark"
        } border-l border-line`}
      >
        <dt className="text-sm">{short ? "Money short" : "Money in hand"}</dt>
        <dd className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">
          {formatMoney(Math.abs(sheet.closing))}
        </dd>
      </div>
    </dl>
  );
}
