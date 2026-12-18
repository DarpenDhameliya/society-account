import { ActionForm } from "@/components/ui/ActionForm";
import { Field, SelectField } from "@/components/ui/Field";

export function SettingsForm({
  settings,
}: {
  settings: {
    societyName: string;
    monthlyAmount: number;
    openingBalance: number;
  };
}) {
  return (
    <ActionForm endpoint={{ method: "PUT", url: "/api/settings" }} submitLabel="Save settings">
      <Field
        label="Society name"
        name="societyName"
        defaultValue={settings.societyName}
        maxLength={80}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Monthly amount per flat (₹)"
          name="monthlyAmount"
          type="number"
          min={0}
          step={1}
          defaultValue={settings.monthlyAmount}
          required
        />
        <SelectField
          label="Use this amount from"
          name="applyFrom"
          defaultValue="current"
        >
          <option value="current">This month</option>
          <option value="next">Next month</option>
        </SelectField>
      </div>
      <Field
        label="Opening balance (₹)"
        name="openingBalance"
        type="number"
        step={1}
        defaultValue={settings.openingBalance}
        hint="Money the society already had before the first month here. Use a minus sign if it was short."
        required
      />
    </ActionForm>
  );
}
