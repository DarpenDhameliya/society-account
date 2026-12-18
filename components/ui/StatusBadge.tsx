import type { PaymentStatus } from "@/types";

const styles: Record<PaymentStatus, { label: string; className: string }> = {
  paid: { label: "Paid", className: "bg-brand-soft text-brand-dark" },
  partial: { label: "Part paid", className: "bg-due-soft text-due" },
  pending: { label: "Not paid", className: "bg-danger-soft text-danger" },
};

export function StatusBadge({ status }: { status: PaymentStatus }) {
  const { label, className } = styles[status];
  return (
    <span
      className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium md:text-sm whitespace-nowrap ${className}`}
    >
      {label}
    </span>
  );
}
