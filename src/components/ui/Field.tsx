"use client";

import { useId, type ReactNode } from "react";

export type FieldControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

/**
 * Label + control + help + error, wired for assistive tech.
 * The control stays plain JSX at the call site, so `name`/`defaultValue` and FormData reads are untouched:
 *   <Field label="Capacity" help="…" error={errors.capacity}>{a11y => <input {...a11y} name="capacity" />}</Field>
 */
export function Field({
  label,
  help,
  error,
  optional = false,
  full = false,
  children,
}: {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  optional?: boolean;
  full?: boolean;
  children: (control: FieldControlProps) => ReactNode;
}) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helpId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`field${full ? " full" : ""}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="field-optional"> (optional)</span>}
      </label>
      {children({ id, "aria-describedby": describedBy, ...(error ? { "aria-invalid": true as const } : {}) })}
      {help && <small id={helpId} className="field-help">{help}</small>}
      {error && <small id={errorId} className="field-error">{error}</small>}
    </div>
  );
}
