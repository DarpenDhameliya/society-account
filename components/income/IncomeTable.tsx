import { Pencil, Trash2 } from "lucide-react";
import { Field, SelectField } from "@/components/ui/Field";
import { FormModal } from "@/components/ui/FormModal";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { INCOME_TYPES, PAYMENT_METHODS } from "@/lib/constants";
import { formatDate, formatMoney, formatMonth } from "@/lib/format";
import { today } from "@/lib/month";
import type { IncomeView } from "@/types";

export function IncomeTable({
  month,
  incomes,
  total,
}: {
  month: string;
  incomes: IncomeView[];
  total: number;
}) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Income</Th>
          <Th className="hidden sm:table-cell">Paid by</Th>
          <Th className="hidden sm:table-cell">Received</Th>
          <Th numeric>Amount</Th>
          <Th>
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {incomes.map((item) => (
          <Tr key={item.id}>
            <Td className="min-w-36">
              <span className="font-medium">{item.type}</span>
              {item.note && <span className="block text-muted">{item.note}</span>}
              <span className="block text-muted sm:hidden">
                {item.paidBy && `${item.paidBy}, `}
                {item.method}, {formatDate(item.paidOn)}
              </span>
            </Td>
            <Td className="hidden min-w-32 sm:table-cell">{item.paidBy || "—"}</Td>
            <Td className="hidden whitespace-nowrap text-muted sm:table-cell">
              {item.method}, {formatDate(item.paidOn)}
            </Td>
            <Td numeric>{formatMoney(item.amount)}</Td>
            <Td className="py-1.5!">
              <div className="flex justify-end gap-1">
                <IncomeModal month={month} income={item} />
                <DeleteIncomeModal month={month} income={item} />
              </div>
            </Td>
          </Tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t border-line bg-canvas font-semibold">
          <Td className="sm:hidden">Total</Td>
          <Td colSpan={3} className="hidden sm:table-cell">
            Total
          </Td>
          <Td numeric>{formatMoney(total)}</Td>
          <Td />
        </tr>
      </tfoot>
    </Table>
  );
}

export function IncomeModal({
  month,
  income,
}: {
  month: string;
  income?: IncomeView;
}) {
  return (
    <FormModal
      trigger={income ? <Pencil size={16} aria-hidden /> : "Add income"}
      tooltip={income ? "Edit" : undefined}
      triggerLabel={income && `Edit ${income.type}`}
      triggerVariant={income ? "ghost" : "secondary"}
      triggerSize={income ? "icon" : "sm"}
      title={`${income ? "Edit" : "Add"} income, ${formatMonth(month)}`}
      endpoint={
        income
          ? { method: "PUT", url: `/api/incomes/${income.id}` }
          : { method: "POST", url: "/api/incomes" }
      }
      values={{ month }}
      submitLabel={income ? "Save changes" : "Add income"}
    >
      <SelectField
        label="Income for"
        name="type"
        defaultValue={income?.type}
        hint="For example a flat transfer fee when a flat is sold, or parking."
      >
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
        defaultValue={income?.amount}
        required
      />
      <Field
        label="Paid by (optional)"
        name="paidBy"
        placeholder="Member or flat"
        defaultValue={income?.paidBy}
        maxLength={80}
      />
      <div className="grid grid-cols-2 gap-4">
        <SelectField label="Paid through" name="method" defaultValue={income?.method}>
          {PAYMENT_METHODS.map((method) => (
            <option key={method}>{method}</option>
          ))}
        </SelectField>
        <Field
          label="Date"
          name="paidOn"
          type="date"
          max={today()}
          defaultValue={income?.paidOn ?? today()}
          required
        />
      </div>
      <Field
        label="Note (optional)"
        name="note"
        defaultValue={income?.note}
        maxLength={200}
      />
    </FormModal>
  );
}

function DeleteIncomeModal({
  month,
  income,
}: {
  month: string;
  income: IncomeView;
}) {
  return (
    <FormModal
      trigger={<Trash2 size={16} aria-hidden />}
      tooltip="Delete"
      triggerLabel={`Delete ${income.type}`}
      triggerVariant="dangerGhost"
      triggerSize="icon"
      title={`Delete ${income.type}?`}
      endpoint={{ method: "DELETE", url: `/api/incomes/${income.id}` }}
      submitLabel="Delete income"
      submitVariant="danger"
    >
      <p className="text-sm">
        {formatMoney(income.amount)} will be removed from {formatMonth(month)}.
      </p>
    </FormModal>
  );
}
