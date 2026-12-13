"use client";

import { useActionState } from "react";
import { login, type FormState } from "../actions";

const initial: FormState = { status: "idle" };

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <div className="login-wrap">
      <form className="login" action={action}>
        <p className="eyebrow" style={{ margin: 0 }}>Site admin</p>
        <h1>Sign in</h1>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required defaultValue={String(state.values?.email ?? "")} key={String(state.values?.email ?? "")} />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {state.status === "error" && <p className="error" role="alert">{state.message}</p>}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
