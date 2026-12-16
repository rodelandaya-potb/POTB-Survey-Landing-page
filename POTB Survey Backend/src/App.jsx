import { useEffect, useState } from "react";
import { isConfigured, supabase } from "./lib/supabase.js";
import Login from "./components/Login.jsx";
import Dashboard from "./components/Dashboard.jsx";

function Notice({ title, children, action }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-[520px] flex-col items-center justify-center gap-4 px-6 text-center">
      <img src={`${import.meta.env.BASE_URL}potb-logo.png`} alt="POTB" className="h-24 w-24 object-contain" />
      <h1 className="font-head text-2xl">{title}</h1>
      <div className="text-brand-muted">{children}</div>
      {action}
    </main>
  );
}

export default function App() {
  // session: undefined = loading, null = signed out
  const [session, setSession] = useState(undefined);
  // isAdmin: undefined = checking
  const [isAdmin, setIsAdmin] = useState(undefined);

  useEffect(() => {
    if (!isConfigured) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(undefined);
      return;
    }
    let live = true;
    supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data }) => live && setIsAdmin(Boolean(data)));
    return () => {
      live = false;
    };
  }, [session]);

  if (!isConfigured) {
    return (
      <Notice title="Supabase is not set up yet">
        <p>
          Gumawa ng <code className="rounded bg-white px-1.5 py-0.5">.env</code> file mula sa <code className="rounded bg-white px-1.5 py-0.5">.env.example</code> at ilagay ang
          Supabase URL at anon key, tapos i-restart ang <code className="rounded bg-white px-1.5 py-0.5">npm run dev</code>.
        </p>
      </Notice>
    );
  }

  if (session === undefined) return <Notice title="Loading..." />;
  if (!session) return <Login />;
  if (isAdmin === undefined) return <Notice title="Checking access..." />;

  if (!isAdmin) {
    return (
      <Notice
        title="Walang access ang account na ito"
        action={
          <button onClick={() => supabase.auth.signOut()} className="min-h-[44px] rounded-full border-2 border-brand-ink px-6 font-bodysemi text-[15px]">
            Sign out
          </button>
        }
      >
        <p>Naka-login ka bilang {session.user.email}, pero hindi ito nakalista bilang admin. Humingi ng access sa may-ari ng project.</p>
      </Notice>
    );
  }

  return <Dashboard email={session.user.email} />;
}
