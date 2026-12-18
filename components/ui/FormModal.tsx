"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ActionForm } from "@/components/ui/ActionForm";
import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/Button";
import type { Endpoint } from "@/lib/client/request";

/** A button that opens a dialog holding a form, and closes it once saved. */
export function FormModal({
  trigger,
  triggerLabel,
  tooltip,
  triggerVariant = "secondary",
  triggerSize = "sm",
  title,
  endpoint,
  values,
  submitLabel,
  submitVariant,
  children,
}: {
  trigger: ReactNode;
  /** Full name for screen readers when the visible text is short. */
  triggerLabel?: string;
  /** Short text shown when hovering the button, for icon-only buttons. */
  tooltip?: string;
  triggerVariant?: ButtonVariant;
  triggerSize?: ButtonSize;
  title: string;
  endpoint: Endpoint;
  /** Extra values sent with the form fields. */
  values?: Record<string, unknown>;
  submitLabel: string;
  submitVariant?: ButtonVariant;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <span className="group relative inline-flex">
        <Button
          variant={triggerVariant}
          size={triggerSize}
          aria-label={triggerLabel ?? tooltip}
          onClick={() => setOpen(true)}
        >
          {trigger}
        </Button>
        {tooltip && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 min-[600px]:block rounded-md bg-ink px-2 py-1 text-xs font-normal whitespace-nowrap text-white opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
          >
            {tooltip}
          </span>
        )}
      </span>
      {open && (
        <FormDialog
          title={title}
          endpoint={endpoint}
          values={values}
          submitLabel={submitLabel}
          submitVariant={submitVariant}
          onClose={() => setOpen(false)}
        >
          {children}
        </FormDialog>
      )}
    </>
  );
}

/** What a form dialog needs, so a menu can describe one without a trigger. */
export interface DialogConfig {
  title: string;
  endpoint: Endpoint;
  values?: Record<string, unknown>;
  submitLabel: string;
  submitVariant?: ButtonVariant;
  children: ReactNode;
}

/** The dialog with its form. It is shown while it is mounted. */
export function FormDialog({
  title,
  endpoint,
  values,
  submitLabel,
  submitVariant,
  children,
  onClose,
}: DialogConfig & { onClose: () => void }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <ActionForm
        endpoint={endpoint}
        values={values}
        submitLabel={submitLabel}
        submitVariant={submitVariant}
        showSuccess={false}
        onSuccess={onClose}
        extraButtons={
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        }
      >
        {children}
      </ActionForm>
    </Dialog>
  );
}

function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[90dvh] w-[min(32rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl bg-surface p-5 text-left font-normal whitespace-normal text-ink shadow-xl sm:p-6"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-m-2 rounded-lg p-2 text-muted hover:bg-canvas"
        >
          <X size={20} aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}
