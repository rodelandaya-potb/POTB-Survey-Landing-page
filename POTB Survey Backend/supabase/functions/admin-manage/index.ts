// Supabase Edge Function: admin-manage
// Lets an existing admin list / invite / resend / remove admins.
// Runs on the server, so the service_role key never reaches the browser.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function findUserByEmail(email: string) {
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  return data?.users.find((u) => u.email?.toLowerCase() === email) ?? null;
}

const log = (actor: { id: string; email?: string }, action: string, targetId: string | null, targetEmail: string | null) =>
  admin.from("admin_audit_log").insert({
    actor_id: actor.id,
    actor_email: actor.email,
    action,
    target_user_id: targetId,
    target_email: targetEmail,
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  // 1) Who is calling? Must be a signed-in admin.
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: auth } = await admin.auth.getUser(token);
  const caller = auth?.user;
  if (!caller) return json({ error: "Not signed in." }, 401);
  const { data: row } = await admin.from("admins").select("user_id").eq("user_id", caller.id).maybeSingle();
  if (!row) return json({ error: "Not allowed." }, 403);

  let body: any = {};
  try {
    body = await req.json();
  } catch (_) {
    return json({ error: "Invalid request." }, 400);
  }

  // 2) Actions
  if (body.action === "list") {
    const { data: rows } = await admin.from("admins").select("user_id, created_at").order("created_at");
    const out = [];
    for (const r of rows ?? []) {
      const { data } = await admin.auth.admin.getUserById(r.user_id);
      const u = data?.user;
      if (!u) continue;
      const pending = Boolean(u.invited_at) && !u.user_metadata?.password_set;
      out.push({ id: u.id, email: u.email, status: pending ? "invited" : "active", self: u.id === caller.id });
    }
    return json({ admins: out });
  }

  if (body.action === "invite" || body.action === "resend") {
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
    const redirectTo = typeof body.redirectTo === "string" ? body.redirectTo : undefined;

    const existing = await findUserByEmail(email);
    const pending = existing && existing.invited_at && !existing.user_metadata?.password_set;
    if (existing && !pending) {
      // Already has a working account: grant admin access without a new email.
      await admin.from("admins").upsert({ user_id: existing.id });
      await log(caller, "add_existing_user_as_admin", existing.id, email);
      return json({ ok: true, note: "This person already has an account, so they were added as an admin without a new email." });
    }

    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
    if (error || !data?.user) return json({ error: "The invitation could not be sent. " + (error?.message ?? "") }, 400);
    await admin.from("admins").upsert({ user_id: data.user.id });
    await log(caller, body.action === "resend" ? "resend_invite" : "invite", data.user.id, email);
    return json({ ok: true });
  }

  if (body.action === "remove") {
    const id = String(body.user_id ?? "");
    if (id === caller.id) return json({ error: "You cannot remove your own admin access." }, 400);
    const { data } = await admin.auth.admin.getUserById(id);
    const u = data?.user;
    if (!u) return json({ error: "User not found." }, 404);
    await admin.from("admins").delete().eq("user_id", id);
    const pending = Boolean(u.invited_at) && !u.user_metadata?.password_set;
    // A cancelled invitation leaves nothing behind; a real account keeps existing, just without admin access.
    if (pending) await admin.auth.admin.deleteUser(id);
    await log(caller, pending ? "cancel_invite" : "remove_admin", id, u.email ?? null);
    return json({ ok: true });
  }

  return json({ error: "Unknown action." }, 400);
});
