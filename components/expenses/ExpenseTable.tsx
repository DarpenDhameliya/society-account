import { Field } from "@/components/ui/Field";
import { FormModal } from "@/components/ui/FormModal";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { formatMoney, formatMonth } from "@/lib/format";
import type { ExpenseView } from "@/types";

export function ExpenseTable({
  month,
  expenses,
  total,
}: {
  month: string;
  expenses: ExpenseView[];
  total: number;
}) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Expense</Th>
          <Th>Type</Th>
          <Th numeric>Amount</Th>
          <Th>
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((expense) => (
          <Tr key={expense.id}>
            <Td className="min-w-40">
              <span className="font-medium">{expense.title}</span>
              {expense.note && (
                <span className="block text-muted">{expense.note}</span>
              )}
            </Td>
            <Td className="whitespace-nowrap text-muted">
              {expense.fixed ? "Fixed monthly" : "Extra"}
            </Td>
            <Td numeric>{formatMoney(expense.amount)}</Td>
            <Td className="py-1.5!">
              <div className="flex justify-end gap-1">
                <ExpenseModal month={month} expense={expense} />
                <DeleteExpenseModal month={month} expense={expense} />
              </div>
            </Td>
          </Tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t border-line bg-canvas font-semibold">
          <Td colSpan={2}>Total</Td>
          <Td numeric>{formatMoney(total)}</Td>
          <Td />
        </tr>
      </tfoot>
    </Table>
  );
}

export function ExpenseModal({
  month,
  expense,
}: {
  month: string;
  expense?: ExpenseView;
}) {
  return (
    <FormModal
      trigger={expense ? "Edit" : "Add expense"}
      triggerLabel={expense && `Edit ${expense.title}`}
      triggerVariant={expense ? "ghost" : "primary"}
      triggerSize={expense ? "sm" : "md"}
      title={`${expense ? "Edit" : "Add"} expense, ${formatMonth(month)}`}
      endpoint={
        expense
          ? { method: "PUT", url: `/api/expenses/${expense.id}` }
          : { method: "POST", url: "/api/expenses" }
      }
      values={{ month }}
      submitLabel={expense ? "Save changes" : "Add expense"}
    >
      <Field
        label="Expense name"
        name="title"
        placeholder="Lift repair"
        defaultValue={expense?.title}
        maxLength={80}
        required
      />
      <Field
        label="Amount (₹)"
        name="amount"
        type="number"
        min={0}
        step={1}
        defaultValue={expense?.amount}
        hint={
          expense?.fixed
            ? "Changes this month only. To change every month, use Settings."
            : undefined
        }
        required
      />
      <Field
        label="Note (optional)"
        name="note"
        defaultValue={expense?.note}
        maxLength={200}
      />
    </FormModal>
  );
}

function DeleteExpenseModal({
  month,
  expense,
}: {
  month: string;
  expense: ExpenseView;
}) {
  return (
    <FormModal
      trigger="Delete"
      triggerLabel={`Delete ${expense.title}`}
      triggerVariant="dangerGhost"
      title={`Delete ${expense.title}?`}
      endpoint={{ method: "DELETE", url: `/api/expenses/${expense.id}` }}
      submitLabel="Delete expense"
      submitVariant="danger"
    >
      <p className="text-sm">
        {formatMoney(expense.amount)} will be removed from {formatMonth(month)}.
        {expense.fixed && " Other months are not changed."}
      </p>
    </FormModal>
  );
}
