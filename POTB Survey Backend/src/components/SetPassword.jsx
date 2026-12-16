import { useState } from "react";
import { supabase } from "../lib/supabase.js";

export default function SetPassword({ email, onDone }) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (p1.length < 8) return setError("Use at least 8 characters.");
    if (p1 !== p2) return setError("The passwords do not match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: p1, data: { password_set: true } });
    setBusy(false);
    if (error) return setError("Your password could not be saved. " + error.message);
    onDone();
  };

  const field =
    "min-h-[48px] w-full rounded-xl border-2 border-[#EADFD0] bg-white px-4 py-3 text-[15px] focus:border-brand-blue focus:outline-none";

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <form onSubmit={submit} className="flex w-full max-w-[420px] flex-col gap-5 rounded-[28px] bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center gap-2 text-center">
          <img src={`${import.meta.env.BASE_URL}potb-logo.png`} alt="Pinoy Online Travel Biz" className="h-24 w-24 object-contain" />
          <h1 className="font-head text-[26px] leading-8">Set your password</h1>
          <p className="text-sm text-brand-muted">Welcome{email ? `, ${email}` : ""}! Choose a password to finish setting up your admin account.</p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-bodysemi text-sm text-brand-muted">New password</span>
          <input type={show ? "text" : "password"} required autoComplete="new-password" value={p1} onChange={(e) => setP1(e.target.value)} className={field} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-bodysemi text-sm text-brand-muted">Confirm password</span>
          <input type={show ? "text" : "password"} required autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} className={field} />
        </label>
        <label className="flex items-center gap-2 text-sm text-brand-muted">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords
        </label>

        {error ? <p role="alert" className="font-bodysemi text-sm text-[#B3261E]">{error}</p> : null}

        <button type="submit" disabled={busy} className="min-h-[52px] rounded-full bg-brand-yellow2 px-8 font-head text-[16px] transition hover:brightness-105 disabled:opacity-60">
          {busy ? "Saving..." : "Save password and sign in"}
        </button>
      </form>
    </main>
  );
}
