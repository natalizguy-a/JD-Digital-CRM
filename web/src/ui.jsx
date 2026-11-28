import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

export const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

// Tiny router (history API). Netlify serves index.html for every path (netlify.toml redirect).
export const RouteCtx = createContext({ path: "/", go: () => {} });
export const useRoute = () => useContext(RouteCtx);
export function Link({ to, children, className, ...rest }) {
  const { go } = useRoute();
  return <a href={to} className={className} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(to); }} {...rest}>{children}</a>;
}

// Loads rows from one table (RLS returns only the signed-in user's rows).
export function useTable(table, { order = "created_at", ascending = false, filter } = {}) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    let q = supabase.from(table).select("*").order(order, { ascending, nullsFirst: false });
    if (filter) q = filter(q);
    const { data, error } = await q;
    if (error) setError(error.message); else { setRows(data); setError(""); }
  }, [table, order, ascending, filter]);
  useEffect(() => { load(); }, [load]);
  return { rows, error, reload: load, setRows };
}

export const Spinner = ({ label = "Loading…" }) => <p className="muted" role="status">{label}</p>;
export const ErrorBox = ({ msg }) => (msg ? <p className="error" role="alert">{msg}</p> : null);
export const Empty = ({ children }) => <div className="empty">{children}</div>;

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </label>
  );
}

export function StageChip({ stage }) {
  return <span className={`chip st-${stage}`}>{stage[0].toUpperCase() + stage.slice(1)}</span>;
}
export function ScoreChip({ score }) {
  if (score == null) return <span className="chip">No score</span>;
  return <span className={`chip ${score >= 7 ? "hot" : score >= 4 ? "warm" : ""}`} title="Lead score 0–10">Score {score}</span>;
}

export function download(name, text, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
