import type { Metadata } from "next";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { ActionForm } from "@/components/ui/ActionForm";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { requireUser } from "@/lib/auth";
import { formatDate, formatMoney, formatMonth } from "@/lib/format";
import { getMemberDues } from "@/services/ledger";
import { getMember } from "@/services/members";
import type { MemberView, MonthDue } from "@/types";

export const metadata: Metadata = { title: "My profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  const member = await getMember(user.id);
  const dues =
    user.hasFlat && user.societyId
      ? await getMemberDues(user.societyId, user.id, member.startMonth)
      : [];

  return (
    <>
      <PageHeader title="My profile" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-6">
          <Card title="Details">
            <Details member={member} hasFlat={user.hasFlat} />
          </Card>
          {user.hasFlat && (
            <Card title="My maintenance" flush>
              <DuesTable dues={dues} />
            </Card>
          )}
        </div>
        <Card title="Change password">
          <ActionForm
            endpoint={{ method: "PUT", url: "/api/auth/password" }}
            submitLabel="Change password"
            resetOnSuccess
          >
            {member.usesDefaultPassword && (
              <p className="rounded-lg bg-due-soft px-3 py-2 text-sm text-due">
                Your password is still your mobile number. Anyone who knows your
                number can sign in, so please change it.
              </p>
            )}
            <Field
              label="Current password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
            />
            <Field
              label="New password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              hint="At least 8 characters."
              required
            />
            <Field
              label="New password again"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
            />
          </ActionForm>
        </Card>
        <div className="lg:hidden">
          <LogoutButton />
        </div>
      </div>
    </>
  );
}

function Details({
  member,
  hasFlat,
}: {
  member: MemberView;
  hasFlat: boolean;
}) {
  const bikes = member.bikes
    .map((bike) => `${bike.number} ${bike.model}`.trim())
    .join(", ");
  const rows = [
    ["Name", member.name],
    ["Mobile", member.mobile],
  ];
  if (hasFlat) rows.push(["Flat", member.flat], ["Bikes", bikes || "None"]);

  return (
    <dl className="space-y-3 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex gap-4">
          <dt className="w-20 shrink-0 text-muted">{label}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function DuesTable({ dues }: { dues: MonthDue[] }) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Month</Th>
          <Th numeric>Paid</Th>
          <Th numeric>Remaining</Th>
          <Th>Status</Th>
        </tr>
      </thead>
      <tbody>
        {dues.map((item) => (
          <Tr key={item.month}>
            <Td>
              {formatMonth(item.month)}
              {item.paidOn && (
                <span className="block text-muted">
                  Paid on {formatDate(item.paidOn)}
                </span>
              )}
            </Td>
            <Td numeric>{formatMoney(item.paid)}</Td>
            <Td numeric>{formatMoney(item.remaining)}</Td>
            <Td>
              <StatusBadge status={item.status} />
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}
