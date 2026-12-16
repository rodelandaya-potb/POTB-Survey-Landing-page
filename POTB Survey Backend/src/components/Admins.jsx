import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

// Calls the "admin-manage" Edge Function (server side, holds the service_role key).
async function call(body) {
  const { data, error } = await supabase.functions.invoke("admin-manage", { body });
  if (error) {
    let msg = "";
    try {
      msg = (await error.context.json()).error;
    } catch (_) {}
    throw new Error(msg || "Unable to reach the server. Please try again.");
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

// No trailing slash: the production routing only serves "/admin", not "/admin/".
const redirectTo = () => `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}`;

export default function Admins() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setList((await call({ action: "list" })).admins);
    } catch (e) {
      setMsg({ type: "error", text: e.message });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (key, body, success) => {
    setBusy(key);
    setMsg({ type: "", text: "" });
    try {
      const res = await call(body);
      setMsg({ type: "ok", text: res.note || success });
      await load();
      return true;
    } catch (e) {
      setMsg({ type: "error", text: e.message });
      return false;
    } finally {
      setBusy("");
    }
  };

  const invite = async (e) => {
    e.preventDefault();
    const addr = email.trim();
    if (!addr) return;
    if (await run("invite", { action: "invite", email: addr, redirectTo: redirectTo() }, `Invitation sent to ${addr}.`)) setEmail("");
  };

  const remove = (a) => {
    const text = a.status === "invited" ? `Cancel the invitation for ${a.email}?` : `Remove admin access for ${a.email}?`;
    if (window.confirm(text)) run(a.id, { action: "remove", user_id: a.id }, `${a.email} was removed.`);
  };

  const pill = (s) =>
    s === "active" ? "bg-[#E1F4FB] text-[#0B6F9A]" : "bg-[#FFF1CC] text-[#8A5A00]";

  return (
    <section className="rounded-[20px] bg-white p-5">
      <h2 className="font-headsemi text-lg">Admins</h2>
      <p className="mb-4 text-sm text-brand-muted">Invite someone by email. They will set their own password from the link.</p>

      <form onSubmit={invite} className="flex flex-wrap gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
          aria-label="Email address to invite"
          className="min-h-[44px] min-w-0 flex-1 basis-[220px] rounded-xl border-2 border-[#EADFD0] px-4 text-[15px] focus:border-brand-blue focus:outline-none"
        />
        <button disabled={busy === "invite"} className="min-h-[44px] rounded-full bg-brand-yellow2 px-6 font-head text-sm disabled:opacity-60">
          {busy === "invite" ? "Sending..." : "Send invite"}
        </button>
      </form>

      <p role="status" className={`mt-2 min-h-[20px] font-bodysemi text-sm ${msg.type === "error" ? "text-[#B3261E]" : "text-[#0B6F9A]"}`}>
        {msg.text}
      </p>

      <div className="overflow-x-auto">
        <table className="mt-2 w-full min-w-[420px] text-left text-[14px]">
          <thead>
            <tr className="text-brand-muted">
              <th className="py-2 pr-3 font-bodysemi">Email</th>
              <th className="py-2 pr-3 font-bodysemi">Status</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3} className="py-4 text-brand-muted">Loading...</td></tr>
            ) : (
              list.map((a) => (
                <tr key={a.id} className="border-t border-[#F1E8DA]">
                  <td className="py-3 pr-3">{a.email}{a.self ? <span className="text-brand-muted"> (you)</span> : null}</td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bodysemi ${pill(a.status)}`}>{a.status === "active" ? "Active" : "Invited"}</span>
                  </td>
                  <td className="py-3 text-right">
                    {a.status === "invited" ? (
                      <button
                        disabled={busy === "r" + a.id}
                        onClick={() => run("r" + a.id, { action: "resend", email: a.email, redirectTo: redirectTo() }, `Invitation re-sent to ${a.email}.`)}
                        className="mr-2 min-h-[36px] rounded-full border-2 border-brand-ink px-3 font-bodysemi text-xs"
                      >
                        Resend invite
                      </button>
                    ) : null}
                    {!a.self ? (
                      <button disabled={busy === a.id} onClick={() => remove(a)} className="min-h-[36px] rounded-full border-2 border-brand-ink px-3 font-bodysemi text-xs">
                        Remove
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
