import { EmptyState } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { formatMoney } from "@/lib/format";
import type { DueRow } from "@/types";

/** Read-only flat wise list, safe for every member to see. */
export function FlatPaymentList({ dues }: { dues: DueRow[] }) {
  if (dues.length === 0) return <EmptyState>No flats for this month.</EmptyState>;
  return (
    <Table>
      <thead>
        <tr>
          <Th>Flat</Th>
          <Th>Name</Th>
          <Th numeric className="hidden sm:table-cell">
            Received
          </Th>
          <Th numeric>Remaining</Th>
          <Th>Status</Th>
        </tr>
      </thead>
      <tbody>
        {dues.map((row) => (
          <Tr key={row.userId}>
            <Td className="font-medium whitespace-nowrap">{row.flat}</Td>
            <Td>{row.name}</Td>
            <Td numeric className="hidden sm:table-cell">
              {formatMoney(row.paid)}
            </Td>
            <Td numeric>{formatMoney(row.remaining)}</Td>
            <Td>
              <StatusBadge status={row.status} />
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}
