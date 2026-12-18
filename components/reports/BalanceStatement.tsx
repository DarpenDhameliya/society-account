import type { ReactNode } from "react";
import { formatMoney } from "@/lib/format";
import { buildStatement, type StatementLine } from "@/lib/statement";
import type { MonthSheet } from "@/types";

export function BalanceStatement({ sheet }: { sheet: MonthSheet }) {
  const { moneyIn, moneyOut, total } = buildStatement(sheet);
  return (
    <div className="grid overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-2">
      <Side title="Money in" total={total} lines={moneyIn} />
      <Side
        title="Money out"
        total={total}
        lines={moneyOut}
        className="border-t border-line md:border-t-0 md:border-l"
        empty="No expenses this month."
      />
    </div>
  );
}

function Side({
  title,
  total,
  lines,
  empty,
  className = "",
}: {
  title: string;
  total: number;
  lines: StatementLine[];
  empty?: string;
  className?: string;
}) {
  const onlyBalance = lines.every((line) => line.tone);
  return (
    <section className={`flex flex-col ${className}`}>
      <h2 className="px-4 pt-4 font-semibold sm:px-5">{title}</h2>
      <div className="grow space-y-3 px-4 py-4 sm:px-5">
        {empty && onlyBalance && <p className="text-sm text-muted">{empty}</p>}
        {lines.map((line, index) => (
          <Line key={index} line={line} />
        ))}
      </div>
      <div className="flex justify-between gap-4 border-t border-line bg-canvas px-4 py-3 font-semibold sm:px-5">
        <span>Total</span>
        <span className="tabular-nums">{formatMoney(total)}</span>
      </div>
    </section>
  );
}

const tones = {
  brand: "font-semibold text-brand-dark",
  danger: "font-semibold text-danger",
};

function Line({ line }: { line: StatementLine }): ReactNode {
  return (
    <div
      className={`flex justify-between gap-4 text-sm ${line.tone ? tones[line.tone] : ""}`}
    >
      <span className="min-w-0 break-words">
        {line.label}
        {line.note && <span className="block text-muted">{line.note}</span>}
      </span>
      <span className="tabular-nums">{formatMoney(line.amount)}</span>
    </div>
  );
}
