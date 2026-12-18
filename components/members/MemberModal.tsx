import { Pencil, Plus } from "lucide-react";
import { BikeFields } from "@/components/members/BikeFields";
import { RoleFields } from "@/components/members/RoleFields";
import { Field } from "@/components/ui/Field";
import { FormModal } from "@/components/ui/FormModal";
import { currentMonth } from "@/lib/month";
import type { MemberView } from "@/types";

export function MemberModal({
  member,
  canSetRole,
}: {
  member?: MemberView;
  canSetRole: boolean;
}) {
  return (
    <FormModal
      trigger={
        member ? (
          <>
            <Pencil size={16} aria-hidden /> Edit
          </>
        ) : (
          <>
            <Plus size={18} aria-hidden /> Add member
          </>
        )
      }
      triggerLabel={member && `Edit ${member.name}`}
      triggerVariant={member ? "ghost" : "primary"}
      triggerSize={member ? "sm" : "md"}
      title={member ? `Edit ${member.name}` : "Add member"}
      endpoint={
        member
          ? { method: "PUT", url: `/api/members/${member.id}` }
          : { method: "POST", url: "/api/members" }
      }
      submitLabel={member ? "Save changes" : "Add member"}
    >
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Flat number"
          name="flatNumber"
          placeholder="101"
          defaultValue={member?.flatNumber}
          maxLength={10}
          required
        />
        <Field
          label="Wing (optional)"
          name="wing"
          placeholder="A"
          defaultValue={member?.wing}
          maxLength={10}
        />
      </div>
      <Field
        label="Name"
        name="name"
        defaultValue={member?.name}
        maxLength={80}
        required
      />
      <Field
        label="Mobile number"
        name="mobile"
        type="tel"
        inputMode="numeric"
        defaultValue={member?.mobile}
        hint={
          member
            ? undefined
            : "The member signs in with this number and uses it as the first password."
        }
        required
      />
      <Field
        label="Maintenance starts from"
        name="startMonth"
        type="month"
        defaultValue={member?.startMonth ?? currentMonth()}
        required
      />
      <BikeFields bikes={member?.bikes ?? []} />
      {canSetRole && <RoleFields role={member?.role ?? "member"} />}
    </FormModal>
  );
}
