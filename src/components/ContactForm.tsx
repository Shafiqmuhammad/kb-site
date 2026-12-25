"use client";

import { useActionState } from "react";
import { sendEnquiry, type ContactState } from "@/app/actions/contact";

const initial: ContactState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendEnquiry, initial);
  const err = state.status === "error" ? state.errors ?? {} : {};
  // React resets forms after each action, so refill what the visitor typed.
  const v = state.status === "error" ? state.values ?? {} : {};
  const k = (name: string) => `${name}:${v[name] ?? ""}`;

  if (state.status === "sent") {
    return (
      <div className="panel" role="status">
        <p className="ok">Thank you. Your enquiry has been received.</p>
      </div>
    );
  }

  return (
    <form className="cform" action={action} noValidate>
      <label>
        Enquiry type
        <select name="type" defaultValue={v.type || "Speaking invitation"} key={k("type")}>
          <option>Speaking invitation</option>
          <option>Advisory / board role</option>
          <option>Guest lecture</option>
          <option>Media</option>
          <option>Others</option>
        </select>
      </label>
      <div className="row">
        <label>
          Name
          <input name="name" required autoComplete="name" maxLength={160} defaultValue={v.name} key={k("name")} />
          {err.name && <span className="error">{err.name}</span>}
        </label>
        <label>
          Organisation
          <input name="organisation" autoComplete="organization" maxLength={200} defaultValue={v.organisation} key={k("organisation")} />
        </label>
      </div>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" maxLength={255} defaultValue={v.email} key={k("email")} />
        {err.email && <span className="error">{err.email}</span>}
      </label>
      <label>
        Message
        <textarea name="message" required maxLength={5000} defaultValue={v.message} key={k("message")} />
        {err.message && <span className="error">{err.message}</span>}
      </label>
      {/* Honeypot: real people leave this empty. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send enquiry"}
      </button>
      {state.status === "error" && state.message && <p className="error">{state.message}</p>}
    </form>
  );
}
