import { KeyRound, Trash2 } from "lucide-react";
import { MemberModal } from "@/components/members/MemberModal";
import { FormModal } from "@/components/ui/FormModal";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import type { CurrentUser } from "@/lib/auth";
import type { MemberView } from "@/types";

export function MemberTable({
  members,
  viewer,
}: {
  members: MemberView[];
  viewer: CurrentUser;
}) {
  return (
    <>
      <div className="hidden md:block">
        <DesktopTable members={members} viewer={viewer} />
      </div>
      <ul className="md:hidden">
        {members.map((member) => (
          <MemberCard key={member.id} member={member} viewer={viewer} />
        ))}
      </ul>
    </>
  );
}

type Props = { members: MemberView[]; viewer: CurrentUser };

function MemberCard({
  member,
  viewer,
}: {
  member: MemberView;
  viewer: CurrentUser;
}) {
  const isAdmin = viewer.role === "admin";
  const isSelf = member.id === viewer.id;
  const canManage = isAdmin || member.role === "member" || isSelf;
  return (
    <li className="space-y-2.5 border-b border-line px-4 py-3.5 last:border-0">
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 truncate font-medium">
          {member.flat} <span className="font-normal">{member.name}</span>
        </p>
        {member.role === "pramukh" && (
          <span className="text-sm text-brand">Pramukh</span>
        )}
      </div>
      <a
        href={`tel:+91${member.mobile}`}
        className="inline-block text-sm tabular-nums text-brand"
      >
        {member.mobile}
      </a>
      {member.bikes.length > 0 && (
        <p className="text-sm">
          {member.bikes.map((bike, index) => (
            <span key={bike.number}>
              {index > 0 && ", "}
              {bike.number} <span className="text-muted">{bike.model}</span>
            </span>
          ))}
        </p>
      )}
      {canManage && (
        <div className="flex flex-wrap items-center gap-1">
          <MemberModal member={member} canSetRole={isAdmin} />
          {member.role === "member" && !member.usesDefaultPassword && (
            <ResetPasswordModal member={member} labelled />
          )}
          {!isSelf && <RemoveModal member={member} labelled />}
        </div>
      )}
    </li>
  );
}

function DesktopTable({ members, viewer }: Props) {
  const isAdmin = viewer.role === "admin";
  return (
    <Table>
      <thead>
        <tr>
          <Th>Flat</Th>
          <Th>Name</Th>
          <Th>Mobile</Th>
          <Th>Bikes</Th>
          <Th>
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {members.map((member) => {
          const isSelf = member.id === viewer.id;
          const canManage = isAdmin || member.role === "member" || isSelf;
          return (
            <Tr key={member.id} className="align-top">
              <Td className="font-medium whitespace-nowrap">{member.flat}</Td>
              <Td className="min-w-36">
                {member.name}
                {member.role === "pramukh" && (
                  <span className="block text-brand">Pramukh</span>
                )}
              </Td>
              <Td className="whitespace-nowrap tabular-nums">
                <a href={`tel:+91${member.mobile}`} className="hover:underline">
                  {member.mobile}
                </a>
              </Td>
              <Td className="min-w-44">
                {member.bikes.length === 0 ? (
                  <span className="text-muted">None</span>
                ) : (
                  <ul className="space-y-1">
                    {member.bikes.map((bike) => (
                      <li key={bike.number}>
                        {bike.number}{" "}
                        <span className="text-muted">{bike.model}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Td>
              <Td className="py-1.5!">
                {canManage && (
                  <div className="flex justify-end gap-1">
                    <MemberModal member={member} canSetRole={isAdmin} />
                    {member.role === "member" && !member.usesDefaultPassword && (
                      <ResetPasswordModal member={member} />
                    )}
                    {!isSelf && <RemoveModal member={member} />}
                  </div>
                )}
              </Td>
            </Tr>
          );
        })}
      </tbody>
    </Table>
  );
}

function ResetPasswordModal({
  member,
  labelled = false,
}: {
  member: MemberView;
  labelled?: boolean;
}) {
  return (
    <FormModal
      trigger={
        labelled ? (
          <>
            <KeyRound size={16} aria-hidden /> Reset password
          </>
        ) : (
          <KeyRound size={16} aria-hidden />
        )
      }
      tooltip={labelled ? undefined : "Reset password"}
      triggerLabel={`Reset password of ${member.name}`}
      triggerVariant="ghost"
      triggerSize={labelled ? "sm" : "icon"}
      title="Reset password"
      endpoint={{
        method: "POST",
        url: `/api/members/${member.id}/reset-password`,
      }}
      submitLabel="Reset password"
    >
      <p className="text-sm">
        {member.name} will be signed out, and the password will be the mobile
        number {member.mobile} again.
      </p>
    </FormModal>
  );
}

function RemoveModal({
  member,
  labelled = false,
}: {
  member: MemberView;
  labelled?: boolean;
}) {
  return (
    <FormModal
      trigger={
        labelled ? (
          <>
            <Trash2 size={16} aria-hidden /> Remove
          </>
        ) : (
          <Trash2 size={16} aria-hidden />
        )
      }
      tooltip={labelled ? undefined : "Remove member"}
      triggerLabel={`Remove ${member.name}`}
      triggerVariant="dangerGhost"
      triggerSize={labelled ? "sm" : "icon"}
      title={`Remove ${member.name}?`}
      endpoint={{ method: "DELETE", url: `/api/members/${member.id}` }}
      submitLabel="Remove member"
      submitVariant="danger"
    >
      <p className="text-sm">
        Flat {member.flat} becomes free and this person can no longer sign in.
        Payments already recorded stay in the balance sheet.
      </p>
    </FormModal>
  );
}
