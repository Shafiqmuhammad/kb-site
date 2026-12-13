"use server";

import { z } from "zod";
import { db, schema } from "@/db";

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "error"; message?: string; errors?: Record<string, string>; values?: Record<string, string> };

const TYPES = ["Speaking invitation", "Advisory / board role", "Guest lecture", "Media", "Other"] as const;

const Enquiry = z.object({
  type: z.enum(TYPES).catch("Other"),
  name: z.string().trim().min(1, "Please enter your name").max(160),
  organisation: z.string().trim().max(200),
  email: z.email("Please enter a valid email").max(255),
  message: z.string().trim().min(10, "Please write a short message (10+ characters)").max(5000),
});

export async function sendEnquiry(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Bots fill the hidden field; pretend success so they move on.
  if (String(form.get("website") ?? "") !== "") return { status: "sent" };

  const values = {
    type: String(form.get("type") ?? ""),
    name: String(form.get("name") ?? ""),
    organisation: String(form.get("organisation") ?? ""),
    email: String(form.get("email") ?? "").trim(),
    message: String(form.get("message") ?? ""),
  };
  const parsed = Enquiry.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { status: "error", errors, values };
  }

  try {
    await db().insert(schema.enquiries).values(parsed.data);
    return { status: "sent" };
  } catch (e) {
    console.error("Failed to save enquiry", e);
    return { status: "error", message: "Sorry, something went wrong. Please try again later.", values };
  }
}
