import { OpenSocietyButton } from "@/components/societies/OpenSocietyButton";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { formatMoney } from "@/lib/format";
import type { SocietySummary } from "@/types";

export function SocietyTable({ societies }: { societies: SocietySummary[] }) {
  return (
    <>
      <div className="hidden md:block">
        <DesktopTable societies={societies} />
      </div>
      <ul className="md:hidden">
        {societies.map((society) => (
          <li
            key={society.id}
            className="space-y-3 border-b border-line px-4 py-3.5 last:border-0"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{society.name}</p>
                <p className="text-sm text-muted">
                  {society.pramukhName}, {society.pramukhMobile}
                </p>
              </div>
              <OpenSocietyButton societyId={society.id} name={society.name} />
            </div>
            <dl className="grid grid-cols-3 gap-2 text-sm">
              <Stat label="Flats" value={String(society.flats)} />
              <Stat label="Monthly" value={formatMoney(society.monthlyAmount)} />
              <Stat label="Received" value={formatMoney(society.received)} />
              <Stat
                label="Pending"
                value={formatMoney(society.pending)}
                tone={society.pending ? "text-due" : ""}
              />
              <Stat label="Spent" value={formatMoney(society.spent)} />
              <Stat
                label={society.closing < 0 ? "Money short" : "In hand"}
                value={formatMoney(Math.abs(society.closing))}
                tone={society.closing < 0 ? "text-danger" : "text-brand-dark"}
              />
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function Stat({
  label,
  value,
  tone = "",
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`font-medium tabular-nums ${tone}`}>{value}</dd>
    </div>
  );
}

function DesktopTable({ societies }: { societies: SocietySummary[] }) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Society</Th>
          <Th>Pramukh</Th>
          <Th numeric>Flats</Th>
          <Th numeric>Monthly</Th>
          <Th numeric>Received</Th>
          <Th numeric>Pending</Th>
          <Th numeric>Spent</Th>
          <Th numeric>Money in hand</Th>
          <Th>
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {societies.map((society) => (
          <Tr key={society.id}>
            <Td className="min-w-36 font-medium">{society.name}</Td>
            <Td className="min-w-36">
              {society.pramukhName}
              <span className="block text-muted tabular-nums">
                {society.pramukhMobile}
              </span>
            </Td>
            <Td numeric>{society.flats}</Td>
            <Td numeric>{formatMoney(society.monthlyAmount)}</Td>
            <Td numeric>{formatMoney(society.received)}</Td>
            <Td numeric className={society.pending ? "text-due" : ""}>
              {formatMoney(society.pending)}
            </Td>
            <Td numeric>{formatMoney(society.spent)}</Td>
            <Td
              numeric
              className={`font-semibold ${society.closing < 0 ? "text-danger" : ""}`}
            >
              {formatMoney(society.closing)}
            </Td>
            <Td className="py-1.5!">
              <OpenSocietyButton societyId={society.id} name={society.name} />
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}
