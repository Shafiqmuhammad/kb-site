"use client";

import { useActionState } from "react";
import type { Field } from "@/lib/collections";
import type { FormState } from "@/app/admin/actions";

type Section = { section?: string; fields: Field[] };

type Props = {
  sections: Section[];
  initial: Record<string, unknown>;
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  submitLabel: string;
  savedMessage?: string;
  extraActions?: React.ReactNode;
};

function asString(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v);
}

export function FieldsForm({ sections, initial, action, submitLabel, savedMessage, extraActions }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as FormState);
  // After a failed save, keep what the admin typed.
  const values = state.status === "error" && state.values ? state.values : initial;
  const errors = state.errors ?? {};

  return (
    <form className="panel" action={formAction} noValidate>
      {(state.status === "saved" || savedMessage) && state.status !== "error" && (
        <p className="ok" role="status">{state.message ?? savedMessage}</p>
      )}
      {state.status === "error" && state.message && <p className="error" role="alert">{state.message}</p>}

      {sections.map((sec, i) => (
        <div key={sec.section ?? i} style={{ display: "grid", gap: 18 }}>
          {sec.section && <h2>{sec.section}</h2>}
          {sec.fields.map((f) => (
            <FieldInput key={f.name} field={f} value={values[f.name]} error={errors[f.name]} />
          ))}
        </div>
      ))}

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        {extraActions}
      </div>
    </form>
  );
}

function FieldInput({ field: f, value, error }: { field: Field; value: unknown; error?: string }) {
  const id = `f-${f.name}`;
  const describedBy = [f.help ? `${id}-help` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    name: f.name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
  };

  if (f.type === "boolean") {
    return (
      <div>
        <label className="check" htmlFor={id}>
          <input type="checkbox" {...common} defaultChecked={Boolean(value)} key={String(value)} />
          {f.label}
        </label>
        {f.help && <div id={`${id}-help`} className="help">{f.help}</div>}
      </div>
    );
  }

  const label = (
    <>
      <span>
        {f.label}
        {f.required && <span aria-hidden="true" style={{ color: "#A33A2B" }}> *</span>}
      </span>
      {f.help && <span id={`${id}-help`} className="help">{f.help}</span>}
    </>
  );

  let input: React.ReactNode;
  const v = asString(value);
  if (f.type === "textarea" || f.type === "lines") {
    input = <textarea {...common} defaultValue={v} key={v} maxLength={f.maxLength} />;
  } else if (f.type === "markdown") {
    input = <textarea {...common} className="md" defaultValue={v} key={v} />;
  } else {
    const type =
      f.type === "number" ? "number" : f.type === "email" ? "email" : f.type === "url" ? "url" : f.type === "password" ? "password" : "text";
    input =
      f.type === "password" ? (
        <input {...common} type="password" autoComplete={f.name === "current" ? "current-password" : "new-password"} required={f.required} />
      ) : (
        <input {...common} type={type} defaultValue={v} key={v} maxLength={f.maxLength} required={f.required} />
      );
  }

  return (
    <label htmlFor={id}>
      {label}
      {input}
      {error && <span id={`${id}-err`} className="error">{error}</span>}
    </label>
  );
}
