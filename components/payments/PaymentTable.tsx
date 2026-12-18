import { Pencil, Plus, Undo2 } from "lucide-react";
import {
  AddExtraModal,
  ExtraItem,
  extraDialog,
} from "@/components/payments/ExtraIncome";
import { RowMenu, type MenuItem } from "@/components/payments/RowMenu";
import { RowCheck, SelectAllCheck } from "@/components/payments/BulkPay";
import { Field, SelectField } from "@/components/ui/Field";
import { FormModal, type DialogConfig } from "@/components/ui/FormModal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PAYMENT_METHODS } from "@/lib/constants";
import { formatMoney, formatMonth, formatShortDate } from "@/lib/format";
import { today } from "@/lib/month";
import type { DueRow } from "@/types";

const paymentEndpoint = { method: "POST", url: "/api/payments" } as const;

// One table for every screen. Narrow columns have fixed widths so the header
// and every row line up. Below 600px the Date column folds in under the flat name and the
// actions become a menu; below 768px the Notes column folds in too. The tick box column is left out when there is nothing to tick.
const columns = {
  withBoxes:
    "grid items-start gap-x-1 pr-1 pl-2 grid-cols-[1rem_minmax(0,1fr)_3.25rem_4rem_3rem] min-[600px]:gap-x-2 min-[600px]:px-3 min-[600px]:grid-cols-[1.25rem_minmax(0,1fr)_4.5rem_5.5rem_7rem_5.5rem] md:px-5 md:grid-cols-[1.25rem_minmax(0,1fr)_6rem_7.5rem_minmax(0,1.2fr)_9rem_6.25rem]",
  withoutBoxes:
    "grid items-start gap-x-1 pr-1 pl-2 grid-cols-[minmax(0,1fr)_3.25rem_4rem_3rem] min-[600px]:gap-x-2 min-[600px]:px-3 min-[600px]:grid-cols-[minmax(0,1fr)_4.5rem_5.5rem_7rem_5.5rem] md:px-5 md:grid-cols-[minmax(0,1fr)_6rem_7.5rem_minmax(0,1.2fr)_9rem_6.25rem]",
};

/**
 * The Maintenance list. It is built from grid rows, not a <table>, so it can
 * never scroll sideways: the flat column takes the leftover width and cuts
 * long text. Cash payments use the tick boxes.
 */
export function PaymentTable({
  month,
  dues,
  oldDues,
}: {
  month: string;
  dues: DueRow[];
  oldDues: Record<string, number>;
}) {
  const unpaid = dues
    .filter((row) => row.remaining > 0)
    .map((row) => row.userId);
  const layout = unpaid.length > 0 ? columns.withBoxes : columns.withoutBoxes;

  return (
    <div className="overflow-x-auto min-[600px]:overflow-visible">
      <div
        role="list"
        aria-label="Maintenance by flat"
        className={"text-xs min-[600px]:text-sm"}
      >
        <div
          aria-hidden
          className={`${layout} border-b border-line py-2 text-muted min-[600px]:py-2.5`}
        >
          {unpaid.length > 0 && <SelectAllCheck ids={unpaid} />}
          <span>Flat</span>
          <span className="text-center">Amount</span>
          <span className="text-center">Paid</span>
          <span className="hidden text-center md:block">Notes</span>
          <span className="hidden text-center min-[600px]:block">Date</span>
          <span className="text-center">Actions</span>
        </div>
        {dues.map((row) => (
          <FlatRow
            key={row.userId}
            row={row}
            month={month}
            oldDue={oldDues[row.userId] ?? 0}
            layout={layout}
            hasBoxes={unpaid.length > 0}
          />
        ))}
      </div>
    </div>
  );
}

/** What is left to pay, old dues and extra income, as short lines. */
function Notes({ row, oldDue }: { row: DueRow; oldDue: number }) {
  const lines = [
    row.remaining > 0 && row.paid > 0 && (
      <span key="left" className="text-due">
        {formatMoney(row.remaining)} left
      </span>
    ),
    oldDue > 0 && (
      <span key="old" className="text-due">
        Old dues {formatMoney(oldDue)}
      </span>
    ),
    ...row.extras.map((extra) => (
      <span key={extra.id}>
        + <ExtraItem extra={extra} inline />
      </span>
    )),
  ].filter(Boolean);

  return lines.map((line, index) => (
    <span key={index} className="block truncate text-xs min-[600px]:text-sm">
      {line}
    </span>
  ));
}

function FlatRow({
  row,
  month,
  oldDue,
  layout,
  hasBoxes,
}: {
  row: DueRow;
  month: string;
  oldDue: number;
  layout: string;
  hasBoxes: boolean;
}) {
  const paidOn = row.paidOn
    ? `${row.method}, ${formatShortDate(row.paidOn)}`
    : "—";
  return (
    <div
      role="listitem"
      className={`${layout} border-b border-line py-2 last:border-0 min-[600px]:py-3`}
    >
      {hasBoxes && (
        <div className="pt-0.5">
          {row.remaining > 0 && (
            <RowCheck id={row.userId} label={`flat ${row.flat}, ${row.name}`} />
          )}
        </div>
      )}
      <div className="min-w-0">
        <span className="block font-medium">{row.flat}</span>
        <span className="block truncate text-muted">{row.name}</span>
        {/* Narrow screens: date and notes sit under the name. */}
        {row.paidOn && (
          <span className="block truncate text-muted min-[600px]:hidden">
            {paidOn}
          </span>
        )}
        <div className="md:hidden">
          <Notes row={row} oldDue={oldDue} />
        </div>
      </div>
      <div className="text-center tabular-nums">{formatMoney(row.due)}</div>
      <div className="text-center tabular-nums">
        <span className="block font-medium">{formatMoney(row.paid)}</span>
        <span className="mt-1 inline-block">
          <StatusBadge status={row.status} />
        </span>
      </div>
      <div className="hidden min-w-0 text-center md:block">
        <Notes row={row} oldDue={oldDue} />
      </div>
      <div className="hidden text-center text-muted min-[600px]:block">
        {paidOn}
      </div>
      <div className="flex justify-center min-[600px]:hidden">
        <PhoneMenu row={row} month={month} />
      </div>
      <div className="-mt-1 hidden items-center justify-center min-[600px]:flex">
        <PaymentModal row={row} month={month} />
        <AddExtraModal row={row} month={month} />
        {row.paid > 0 && <UndoPaymentModal row={row} month={month} />}
      </div>
    </div>
  );
}

function paymentDialog(row: DueRow, month: string): DialogConfig {
  return {
    title: `Flat ${row.flat}, ${formatMonth(month)}`,
    endpoint: paymentEndpoint,
    values: { userId: row.userId, month },
    submitLabel: "Save payment",
    children: (
      <>
        <Field
          label="Total received for this month (₹)"
          name="amount"
          type="number"
          min={1}
          step={1}
          defaultValue={row.paid || row.due}
          hint={`Maintenance is ${formatMoney(row.due)}. For a part payment, enter the total received so far.`}
          required
        />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="Paid by" name="method" defaultValue={row.method}>
            {PAYMENT_METHODS.map((method) => (
              <option key={method}>{method}</option>
            ))}
          </SelectField>
          <Field
            label="Date"
            name="paidOn"
            type="date"
            max={today()}
            defaultValue={row.paidOn ?? today()}
            required
          />
        </div>
      </>
    ),
  };
}

function undoDialog(row: DueRow, month: string): DialogConfig {
  return {
    title: "Undo this payment?",
    endpoint: {
      method: "DELETE",
      url: `/api/payments?userId=${row.userId}&month=${month}`,
    },
    submitLabel: "Undo payment",
    submitVariant: "danger",
    children: (
      <p className="text-sm">
        {formatMoney(row.paid)} from flat {row.flat} for {formatMonth(month)}{" "}
        will be removed, and the flat will show as not paid.
      </p>
    ),
  };
}

const paymentName = (row: DueRow) =>
  row.paid > 0 ? "Edit payment" : "Other amount";

function PaymentModal({ row, month }: { row: DueRow; month: string }) {
  const name = paymentName(row);
  return (
    <FormModal
      trigger={<Pencil size={14} aria-hidden />}
      tooltip={name}
      triggerLabel={`${name}, flat ${row.flat}`}
      triggerVariant="ghost"
      triggerSize="icon"
      {...paymentDialog(row, month)}
    />
  );
}

function UndoPaymentModal({ row, month }: { row: DueRow; month: string }) {
  return (
    <FormModal
      trigger={<Undo2 size={14} aria-hidden />}
      tooltip="Undo payment"
      triggerLabel={`Undo payment of flat ${row.flat}`}
      triggerVariant="dangerGhost"
      triggerSize="icon"
      {...undoDialog(row, month)}
    />
  );
}

/** Phones: one button that opens the same three actions as a menu. */
function PhoneMenu({ row, month }: { row: DueRow; month: string }) {
  const items: MenuItem[] = [
    {
      label: paymentName(row),
      icon: <Pencil size={16} aria-hidden />,
      dialog: paymentDialog(row, month),
    },
    {
      label: "Extra income",
      icon: <Plus size={16} aria-hidden />,
      dialog: extraDialog(row, month),
    },
  ];
  if (row.paid > 0) {
    items.push({
      label: "Undo payment",
      icon: <Undo2 size={16} aria-hidden />,
      danger: true,
      dialog: undoDialog(row, month),
    });
  }
  return <RowMenu label={`Actions for flat ${row.flat}`} items={items} />;
}
