import { EmptyState } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { FormModal } from "@/components/ui/FormModal";
import { formatMoney } from "@/lib/format";
import type { FixedExpenseView } from "@/types";

export function FixedExpenseList({ items }: { items: FixedExpenseView[] }) {
  if (items.length === 0) {
    return (
      <EmptyState>
        Add costs that repeat every month, such as worker salary.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-sm sm:px-5"
        >
          <span className="min-w-0 grow font-medium break-words">{item.title}</span>
          <span className="tabular-nums">{formatMoney(item.amount)}</span>
          <span className="flex gap-1">
            <FixedExpenseModal item={item} />
            <StopExpenseModal item={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function FixedExpenseModal({ item }: { item?: FixedExpenseView }) {
  return (
    <FormModal
      trigger={item ? "Edit" : "Add fixed expense"}
      triggerLabel={item && `Edit ${item.title}`}
      triggerVariant={item ? "ghost" : "secondary"}
      title={item ? `Edit ${item.title}` : "Add fixed expense"}
      endpoint={
        item
          ? { method: "PUT", url: `/api/fixed-expenses/${item.id}` }
          : { method: "POST", url: "/api/fixed-expenses" }
      }
      submitLabel={item ? "Save changes" : "Add fixed expense"}
    >
      <Field
        label="Expense name"
        name="title"
        placeholder="Worker salary"
        defaultValue={item?.title}
        maxLength={80}
        required
      />
      <Field
        label="Amount every month (₹)"
        name="amount"
        type="number"
        min={0}
        step={1}
        defaultValue={item?.amount}
        hint="Applies to this month and every month after it."
        required
      />
    </FormModal>
  );
}

function StopExpenseModal({ item }: { item: FixedExpenseView }) {
  return (
    <FormModal
      trigger="Stop"
      triggerLabel={`Stop ${item.title}`}
      triggerVariant="dangerGhost"
      title={`Stop ${item.title}?`}
      endpoint={{ method: "DELETE", url: `/api/fixed-expenses/${item.id}` }}
      submitLabel="Stop this expense"
      submitVariant="danger"
    >
      <p className="text-sm">
        It will not be added from next month. This month and older months stay as
        they are.
      </p>
    </FormModal>
  );
}
