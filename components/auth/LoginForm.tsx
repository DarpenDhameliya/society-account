"use client";

import { useRouter } from "next/navigation";
import { ActionForm } from "@/components/ui/ActionForm";
import { Field } from "@/components/ui/Field";

export function LoginForm() {
  const router = useRouter();
  return (
    <ActionForm
      endpoint={{ method: "POST", url: "/api/auth/login" }}
      submitLabel="Sign in"
      showSuccess={false}
      onSuccess={() => router.replace("/dashboard")}
    >
      <Field
        label="Mobile number"
        name="mobile"
        type="tel"
        inputMode="numeric"
        autoComplete="username"
        required
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        hint="Members: your first password is your mobile number."
      />
    </ActionForm>
  );
}
