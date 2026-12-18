"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { inputClass } from "@/components/ui/Field";
import { formatMonth } from "@/lib/format";

export function MonthPicker({
  month,
  months,
}: {
  month: string;
  months: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  return (
    <select
      aria-label="Month"
      value={month}
      disabled={pending}
      onChange={(event) => {
        const { value } = event.target;
        startTransition(() => router.push(`${pathname}?month=${value}`));
      }}
      className={`${inputClass} h-10! w-auto! pr-8`}
    >
      {months.map((item) => (
        <option key={item} value={item}>
          {formatMonth(item)}
        </option>
      ))}
    </select>
  );
}
