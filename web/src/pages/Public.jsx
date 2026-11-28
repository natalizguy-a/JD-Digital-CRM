import { useState } from "react";
import copy from "../content/copy.json";
import { supabase } from "../lib/supabase.js";
import { Link, useRoute, ErrorBox, Field } from "../ui.jsx";

export function Landing() {
  return (
    <div className="public">
      <header className="pub-top"><strong className="logo">JD</strong><span>{copy.brand}</span><nav><a href="/how-it-works.html">How it works</a><a href="/resources.html">Resources</a><Link to="/login" className="btn small">Sign in</Link></nav></header>
      <section className="hero">
        <h1>{copy.tagline}</h1>
        <p className="lede">A CRM built for JD Digital Marketing by a team of AI software agents in Claude Code: Supabase login, a sales funnel, a local business finder, AI call scripts, campaign and social tracking, installable on your phone.</p>
        <div className="row"><Link to="/login" className="btn">Sign in or create an account</Link><a className="btn ghost" href="/how-it-works.html">How it was built</a></div>
      </section>
      <section className="grid4">{copy.landing_points.map((p) => <div key={p} className="card">{p}</div>)}</section>
      <footer className="pub-foot">ISM 6427C Business Innovation with AI · FAU · Fall 2026 · <a href="https://github.com/natalizguy-a/JD-Digital-CRM">Source on GitHub</a> · Map data © OpenStreetMap contributors</footer>
    </div>
  );
}

export function AuthPage() {
  const { go } = useRoute();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const redirect = `${window.location.origin}/app/today`;

  async function submit(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        go("/app/today");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: redirect } });
        if (error) throw error;
        if (data.session) go("/app/today");
        else setMsg("Check your email and click the confirmation link, then sign in.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset` });
        if (error) throw error;
        setMsg("If that email has an account, a reset link is on its way.");
      }
    } catch (e2) {
      setErr(e2.message || "Something went wrong.");
    } finally { setBusy(false); }
  }

  async function google() {
    setErr("");
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect } });
    if (error) setErr(error.message);
  }

  return (
    <div className="auth-wrap">
      <form className="auth card" onSubmit={submit}>
        <Link to="/" className="logo big">JD</Link>
        <h1>{mode === "login" ? "Sign in" : mode === "signup" ? "Create your account" : "Reset your password"}</h1>
        <button type="button" className="btn google" onClick={google}><span aria-hidden>G</span> Continue with Google</button>
        <div className="or"><span>or</span></div>
        {mode === "signup" && <Field label="Full name"><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>}
        <Field label="Email"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
        {mode !== "forgot" && <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : null}><input type="password" required minLength={mode === "signup" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} /></Field>}
        <ErrorBox msg={err} />
        {msg && <p className="ok" role="status">{msg}</p>}
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}</button>
        <p className="switch">
          {mode !== "login" && <button type="button" className="link" onClick={() => setMode("login")}>I have an account</button>}
          {mode !== "signup" && <button type="button" className="link" onClick={() => setMode("signup")}>Create an account</button>}
          {mode !== "forgot" && <button type="button" className="link" onClick={() => setMode("forgot")}>Forgot password?</button>}
        </p>
      </form>
    </div>
  );
}

export function ResetPage() {
  const { go } = useRoute();
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setErr(error.message); else { setOk(true); setTimeout(() => go("/app/today"), 1200); }
  }
  return (
    <div className="auth-wrap">
      <form className="auth card" onSubmit={submit}>
        <h1>Choose a new password</h1>
        <Field label="New password" hint="At least 8 characters."><input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></Field>
        <ErrorBox msg={err} />
        {ok && <p className="ok">Password updated.</p>}
        <button className="btn">Save password</button>
      </form>
    </div>
  );
}
