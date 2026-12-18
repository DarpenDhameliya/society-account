"use client";

import { useRouter } from "next/navigation";
import {
  useState,
  useTransition,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { request, type Endpoint } from "@/lib/client/request";
import type { ApiResponse } from "@/types";

/**
 * Names ending in [] are sent as lists, for fields that repeat (like bikes).
 * Everything else is sent as text.
 */
function readFields(form: HTMLFormElement) {
  const body: Record<string, unknown> = {};
  for (const [key, value] of new FormData(form)) {
    if (typeof value !== "string") continue;
    if (key.endsWith("[]")) {
      const name = key.slice(0, -2);
      body[name] = [...((body[name] as string[] | undefined) ?? []), value];
    } else {
      body[key] = value;
    }
  }
  return body;
}

/**
 * Sends the form to an API route and shows the message it answers with. Typed
 * values stay in place when the API reports a problem.
 */
export function ActionForm({
  endpoint,
  submitLabel,
  submitVariant,
  submitSize,
  values,
  children,
  extraButtons,
  onSuccess,
  resetOnSuccess = false,
  showSuccess = true,
  className = "space-y-4",
}: {
  endpoint: Endpoint;
  submitLabel: string;
  submitVariant?: ButtonVariant;
  submitSize?: ButtonSize;
  /** Extra values sent with the form fields. */
  values?: Record<string, unknown>;
  children?: ReactNode;
  extraButtons?: ReactNode;
  onSuccess?: () => void;
  resetOnSuccess?: boolean;
  showSuccess?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ApiResponse | null>(null);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body =
      endpoint.method === "DELETE"
        ? undefined
        : { ...readFields(form), ...values };
    setResult(null);
    startTransition(async () => {
      const response = await request(endpoint, body);
      setResult(response);
      if (response.success) {
        if (resetOnSuccess) form.reset();
        router.refresh();
        onSuccess?.();
      }
    });
  }

  const visible = result && (!result.success || showSuccess);

  return (
    // method="post" keeps passwords out of the URL if scripts have not loaded.
    <form method="post" onSubmit={handleSubmit} className={className}>
      {children}
      {visible && (
        <p
          role={result.success ? "status" : "alert"}
          className={`rounded-lg px-3 py-2 text-sm ${
            result.success
              ? "bg-brand-soft text-brand-dark"
              : "bg-danger-soft text-danger"
          }`}
        >
          {result.message}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {extraButtons}
        <Button
          type="submit"
          variant={submitVariant}
          size={submitSize}
          disabled={pending}
        >
          {pending ? "Please wait…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
