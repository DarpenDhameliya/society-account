import { useId, type ComponentProps, type ReactNode } from "react";

export const inputClass =
  "h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink placeholder:text-muted/70 sm:text-sm";

type FieldProps = { label: string; hint?: string };

function FieldLayout({
  label,
  hint,
  id,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Field({
  label,
  hint,
  ...props
}: FieldProps & ComponentProps<"input">) {
  const id = useId();
  return (
    <FieldLayout label={label} hint={hint} id={id}>
      <input
        id={id}
        aria-describedby={hint && `${id}-hint`}
        className={inputClass}
        {...props}
      />
    </FieldLayout>
  );
}

export function SelectField({
  label,
  hint,
  ...props
}: FieldProps & ComponentProps<"select">) {
  const id = useId();
  return (
    <FieldLayout label={label} hint={hint} id={id}>
      <select
        id={id}
        aria-describedby={hint && `${id}-hint`}
        className={inputClass}
        {...props}
      />
    </FieldLayout>
  );
}
