import type { ComponentProps } from "react";

export function Table({ children }: ComponentProps<"table">) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

type CellProps = { numeric?: boolean };

const cellClass = (numeric?: boolean) =>
  `px-2 py-3 first:pl-4 last:pr-4 sm:px-4 sm:first:pl-5 sm:last:pr-5 ${numeric ? "text-right tabular-nums whitespace-nowrap" : "text-left"}`;

export function Th({
  numeric,
  className = "",
  ...props
}: CellProps & ComponentProps<"th">) {
  return (
    <th
      scope="col"
      className={`${cellClass(numeric)} border-b border-line font-medium whitespace-nowrap text-muted ${className}`}
      {...props}
    />
  );
}

export function Td({
  numeric,
  className = "",
  ...props
}: CellProps & ComponentProps<"td">) {
  return <td className={`${cellClass(numeric)} ${className}`} {...props} />;
}

export function Tr({ className = "", ...props }: ComponentProps<"tr">) {
  return (
    <tr className={`border-b border-line last:border-0 ${className}`} {...props} />
  );
}
