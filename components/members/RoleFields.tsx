"use client";

import { useState } from "react";
import { Field, SelectField } from "@/components/ui/Field";

/** Shown to the admin only: who is pramukh, and the special password. */
export function RoleFields({ role }: { role: string }) {
  const [selected, setSelected] = useState(role);
  return (
    <>
      <SelectField
        label="Access"
        name="role"
        value={selected}
        onChange={(event) => setSelected(event.target.value)}
      >
        <option value="member">Member (view only)</option>
        <option value="pramukh">Pramukh (can change records)</option>
      </SelectField>
      {selected === "pramukh" && (
        <Field
          label="Special password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint={
            role === "pramukh"
              ? "Leave empty to keep the current password."
              : "At least 8 characters, and not the mobile number."
          }
        />
      )}
    </>
  );
}
