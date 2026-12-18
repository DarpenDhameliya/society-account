import { Plus } from "lucide-react";
import { Field } from "@/components/ui/Field";
import { FormModal } from "@/components/ui/FormModal";

export function SocietyModal() {
  return (
    <FormModal
      trigger={
        <>
          <Plus size={18} aria-hidden /> Add society
        </>
      }
      triggerVariant="primary"
      triggerSize="md"
      title="Add society"
      endpoint={{ method: "POST", url: "/api/societies" }}
      submitLabel="Create society"
    >
      <Field label="Society name" name="societyName" maxLength={80} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Monthly amount per flat (₹)"
          name="monthlyAmount"
          type="number"
          min={0}
          step={1}
          defaultValue={2000}
          required
        />
        <Field
          label="Opening balance (₹)"
          name="openingBalance"
          type="number"
          step={1}
          defaultValue={0}
          required
        />
      </div>
      <fieldset className="space-y-4 rounded-lg border border-line p-4">
        <legend className="px-1 text-sm font-medium">Pramukh of this society</legend>
        <Field label="Name" name="name" maxLength={80} required />
        <Field
          label="Mobile number"
          name="mobile"
          type="tel"
          inputMode="numeric"
          required
        />
        <Field
          label="Special password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, and not the mobile number."
          required
        />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Flat (optional)" name="flatNumber" maxLength={10} />
          <Field label="Wing (optional)" name="wing" maxLength={10} />
        </div>
      </fieldset>
    </FormModal>
  );
}
