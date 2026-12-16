import { useState } from "react";
import { supabase } from "../lib/supabase.js";

export default function Login({ initialError = "" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError(error.status === 400 ? "Incorrect email or password. Please try again." : "Unable to reach the server. Check your internet connection or the Supabase settings.");
    setBusy(false);
  };

  const field =
    "min-h-[48px] w-full rounded-xl border-2 border-[#EADFD0] bg-white px-4 py-3 text-[15px] focus:border-brand-blue focus:outline-none";

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <form onSubmit={submit} className="flex w-full max-w-[420px] flex-col gap-5 rounded-[28px] bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center gap-2 text-center">
          <img src={`${import.meta.env.BASE_URL}potb-logo.png`} alt="Pinoy Online Travel Biz" className="h-24 w-24 object-contain" />
          <h1 className="font-head text-[26px] leading-8">Survey Admin</h1>
          <p className="text-sm text-brand-muted">Sign in to view B2B partner survey responses.</p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-bodysemi text-sm text-brand-muted">Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-bodysemi text-sm text-brand-muted">Password</span>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${field} pr-16`}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 font-bodysemi text-sm text-brand-bluetext"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        {error ? (
          <p role="alert" className="font-bodysemi text-sm text-[#B3261E]">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="min-h-[52px] rounded-full bg-brand-yellow2 px-8 font-head text-[16px] transition hover:brightness-105 disabled:opacity-60"
        >
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
