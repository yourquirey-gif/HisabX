import { useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { button, field, link } from "../ui";

export default function Auth({ db }: { db: SupabaseClient }) {
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const { data, error } = signup
      ? await db.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } })
      : await db.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else if (signup && !data.session) setMessage("Check your email and open the confirmation link.");
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm space-y-4 p-4">
      <h1 className="text-2xl font-bold">{signup ? "Create your account" : "Sign in to HisabX"}</h1>
      <label className="block">Email
        <input className={field} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block">Password
        <input className={field} type="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {message && <p role="status">{message}</p>}
      <button className={`${button} w-full`} disabled={busy}>{signup ? "Create account" : "Sign in"}</button>
      <button type="button" className={link} onClick={() => { setSignup(!signup); setMessage(""); }}>
        {signup ? "I already have an account" : "Create a new account"}
      </button>
    </form>
  );
}
