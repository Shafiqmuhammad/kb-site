import { z } from "zod";
import type { Field } from "./collections";

export type FieldErrors = Record<string, string>;

function schemaFor(field: Field): z.ZodType {
  const max = field.maxLength ?? 20000;
  const label = field.label;
  switch (field.type) {
    case "boolean":
      return z.boolean();
    case "number":
      return field.required
        ? z.number({ error: `${label} must be a number` }).int()
        : z.number({ error: `${label} must be a number` }).int().nullable();
    case "url":
      return z
        .string()
        .max(max)
        .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v) || v.startsWith("/"), {
          message: `${label} must start with https:// or /`,
        });
    case "email":
      return z
        .string()
        .max(255)
        .refine((v) => v === "" || z.email().safeParse(v).success, { message: `${label} is not a valid email` });
    case "slug":
      return z
        .string()
        .min(1, `${label} is required`)
        .max(max)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${label} may only use lowercase letters, numbers and single dashes`)
        .refine((v) => !["admin", "api", "_next"].includes(v), { message: `${label} is reserved` });
    default: {
      const s = z.string().max(max, `${label} is too long (max ${max} characters)`);
      return field.required ? s.min(1, `${label} is required`) : s;
    }
  }
}

/** Reads, trims and validates form fields. Returns typed values or per-field errors. */
export function parseFields(fields: Field[], form: FormData) {
  const raw: Record<string, unknown> = {};
  for (const f of fields) {
    const v = form.get(f.name);
    if (f.type === "boolean") raw[f.name] = v === "on" || v === "true";
    else if (f.type === "number") {
      const s = typeof v === "string" ? v.trim() : "";
      raw[f.name] = s === "" ? (f.name === "sortOrder" ? 0 : null) : Number(s);
    } else {
      let s = typeof v === "string" ? v : "";
      s = f.type === "markdown" || f.type === "lines" || f.type === "textarea" ? s.replace(/\r\n/g, "\n").trim() : s.trim();
      raw[f.name] = s;
    }
  }
  const shape = Object.fromEntries(fields.map((f) => [f.name, schemaFor(f)]));
  const result = z.object(shape).safeParse(raw);
  if (result.success) return { ok: true as const, data: result.data as Record<string, unknown>, raw };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "_");
    errors[key] ??= issue.message;
  }
  return { ok: false as const, errors, raw };
}
