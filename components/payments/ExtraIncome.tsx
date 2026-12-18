import { Plus } from "lucide-react";
import { Field, SelectField } from "@/components/ui/Field";
import { FormModal, type DialogConfig } from "@/components/ui/FormModal";
import { INCOME_TYPES } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import { today } from "@/lib/month";
import type { DueRow, IncomeView } from "@/types";

/** The two fields asked for: why the flat paid, and how much. */
function ExtraFields() {
  return (
    <>
      <SelectField label="Reason" name="type">
        {INCOME_TYPES.map((type) => (
          <option key={type}>{type}</option>
        ))}
      </SelectField>
      <Field
        label="Amount (₹)"
        name="amount"
        type="number"
        min={1}
        step={1}
        required
      />
    </>
  );
}

/** The form for extra money from one flat, paid in cash today. */
export function extraDialog(row: DueRow, month: string): DialogConfig {
  return {
    title: `Extra income, ${row.flat} ${row.name}`,
    endpoint: { method: "POST", url: "/api/incomes" },
    values: {
      month,
      userId: row.userId,
      paidBy: "",
      method: "Cash",
      paidOn: today(),
      note: "",
    },
    submitLabel: "Add income",
    children: <ExtraFields />,
  };
}

/** A "+" button that records extra money from one flat. */
export function AddExtraModal({ row, month }: { row: DueRow; month: string }) {
  return (
    <FormModal
      trigger={<Plus size={14} aria-hidden />}
      tooltip="Add extra income"
      triggerLabel={`Add extra income from flat ${row.flat}`}
      triggerVariant="ghost"
      triggerSize="icon"
      {...extraDialog(row, month)}
    />
  );
}

/** One extra payment of a flat, view only. Edit and delete are in "Other income". */
export function ExtraItem({
  extra,
  inline = false,
}: {
  extra: IncomeView;
  inline?: boolean;
}) {
  return (
    <span className={inline ? "" : "block leading-tight"}>
      <span className="font-medium tabular-nums">
        {formatMoney(extra.amount)}
      </span>{" "}
      <span className="text-muted">{extra.type}</span>
    </span>
  );
}
