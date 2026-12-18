import type { MonthSheet } from "@/types";

export interface StatementLine {
  label: string;
  note?: string;
  amount: number;
  tone?: "brand" | "danger";
}

/**
 * The month as a two sided account. The balance goes on the lighter side, so
 * both totals always match. Used by the balance sheet page and the PDF.
 */
export function buildStatement(sheet: MonthSheet) {
  const { opening, received, closing, incomes, expenses } = sheet;

  const moneyIn: StatementLine[] = [];
  if (opening >= 0) moneyIn.push({ label: "Opening balance", amount: opening });
  moneyIn.push({ label: "Maintenance received", amount: received });
  for (const item of incomes) {
    moneyIn.push({
      label: item.type,
      note: [item.paidBy, item.note].filter(Boolean).join(", "),
      amount: item.amount,
    });
  }
  if (closing < 0) {
    moneyIn.push({ label: "Money short", amount: -closing, tone: "danger" });
  }

  const moneyOut: StatementLine[] = [];
  if (opening < 0) {
    moneyOut.push({ label: "Short from last month", amount: -opening });
  }
  for (const item of expenses) {
    moneyOut.push({ label: item.title, note: item.note, amount: item.amount });
  }
  if (closing >= 0) {
    moneyOut.push({ label: "Money in hand", amount: closing, tone: "brand" });
  }

  const total = moneyIn.reduce((sum, line) => sum + line.amount, 0);
  return { moneyIn, moneyOut, total };
}
