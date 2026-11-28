import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import { AuthCtx, RouteCtx, Link, Spinner } from "./ui.jsx";
import { Landing, AuthPage, ResetPage } from "./pages/Public.jsx";
import { Today, Leads, LeadPage, Pipeline } from "./pages/Leads.jsx";
import { Find, Campaigns, Social, Dashboard } from "./pages/More.jsx";
import { Agents } from "./pages/Agents.jsx";

const NAV = [
  ["/app/today", "Today", "☀"],
  ["/app/leads", "Leads", "☰"],
  ["/app/pipeline", "Pipeline", "▤"],
  ["/app/find", "Find", "⌕"],
  ["/app/campaigns", "Campaigns", "◎"],
  ["/app/social", "Social", "✎"],
  ["/app/dashboard", "Dashboard", "▦"],
  ["/app/agents", "Agents", "✦"],
];

export default function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState(null);
  const [offline, setOffline] = useState(!navigator.onLine);

  const go = (to) => { if (to !== window.location.pathname) window.history.pushState({}, "", to); setPath(to); window.scrollTo(0, 0); };
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    const on = () => setOffline(false), off = () => setOffline(true);
    window.addEventListener("popstate", onPop); window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("popstate", onPop); window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") go("/reset");
    });
    fetch("/api/status").then((r) => (r.ok ? r.json() : null)).then(setStatus).catch(() => {});
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) { setProfile(null); return; }
    supabase.from("profiles").select("role, full_name, email").eq("id", session.user.id).single().then(({ data }) => setProfile(data || { role: "user", email: session.user.email }));
  }, [session?.user?.id]);

  // After OAuth / email confirmation, land in the app.
  useEffect(() => {
    if (session && (path === "/" || path === "/login")) go("/app/today");
    if (session === null && path.startsWith("/app")) go("/login");
  }, [session, path]);

  const auth = useMemo(() => ({ session, profile, user: session?.user }), [session, profile]);

  let page;
  if (path === "/reset") page = <ResetPage />;
  else if (!path.startsWith("/app")) page = path === "/login" ? <AuthPage /> : <Landing />;
  else if (session === undefined || (session && !profile)) page = <div className="center"><Spinner /></div>;
  else if (!session) page = <AuthPage />;
  else {
    const [, , section, id] = path.split("/");
    const body =
      section === "leads" && id ? <LeadPage id={id} /> :
      section === "leads" ? <Leads /> :
      section === "pipeline" ? <Pipeline /> :
      section === "find" ? <Find /> :
      section === "campaigns" ? <Campaigns /> :
      section === "social" ? <Social /> :
      section === "dashboard" ? <Dashboard /> :
      section === "agents" ? <Agents status={status} /> : <Today />;
    page = (
      <div className="shell">
        <nav className="side" aria-label="Main">
          <Link to="/app/today" className="logo">JD</Link>
          {NAV.map(([to, label, icon]) => (
            <Link key={to} to={to} className={`nav ${path.startsWith(to) ? "active" : ""}`} aria-current={path.startsWith(to) ? "page" : undefined}>
              <span aria-hidden>{icon}</span><span>{label}</span>
            </Link>
          ))}
          <div className="me">
            <small className="muted">{profile?.email}{profile?.role === "super_admin" ? " · super admin" : ""}</small>
            <button className="link" onClick={async () => { await supabase.auth.signOut(); go("/"); }}>Sign out</button>
            <small><a href="/how-it-works.html">How it works</a> · <a href="/resources.html">Resources</a></small>
          </div>
        </nav>
        <main className="content">
          {offline && <p className="notice">You're offline. Your data will load when you're back online.</p>}
          {status && !status.ai && section !== "agents" && <p className="notice">AI tools are off until GROQ_API_KEY is added in Netlify.</p>}
          {body}
        </main>
      </div>
    );
  }
  return <RouteCtx.Provider value={{ path, go }}><AuthCtx.Provider value={auth}>{page}</AuthCtx.Provider></RouteCtx.Provider>;
}
