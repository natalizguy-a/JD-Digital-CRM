import { useState } from "react";
import copy from "../content/copy.json";
import { supabase } from "../lib/supabase.js";
import { CATEGORIES, TOWNS, findBusinesses } from "../lib/overpass.js";
import { SEGMENTS, STAGES, STAGE_LABEL, cpl, money, funnel, todayISO } from "../lib/core.js";
import { Link, useTable, Spinner, ErrorBox, Empty, Field, StageChip } from "../ui.jsx";

// ---------- Find businesses (OpenStreetMap) ----------
export function Find() {
  const [town, setTown] = useState("Cambridge");
  const [cat, setCat] = useState("camps");
  const [results, setResults] = useState(null);
  const [picked, setPicked] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function search(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true); setResults(null); setPicked({});
    try {
      const found = await findBusinesses(town, cat);
      const { data: existing } = await supabase.from("leads").select("osm_id").not("osm_id", "is", null);
      const have = new Set((existing || []).map((r) => r.osm_id));
      setResults(found.map((r) => ({ ...r, already: have.has(r.osm_id) })));
    } catch (e2) { setErr(e2.message); }
    finally { setBusy(false); }
  }
  async function save() {
    const rows = results.filter((r) => picked[r.osm_id] && !r.already).map(({ already, ...r }) => r);
    if (!rows.length) return;
    const { error } = await supabase.from("leads").insert(rows);
    if (error) return setErr(error.message);
    setMsg(`Added ${rows.length} leads. Open each one to add the decision-maker and a score.`);
    setResults(results.map((r) => (picked[r.osm_id] ? { ...r, already: true } : r)));
    setPicked({});
  }
  const count = Object.values(picked).filter(Boolean).length;
  return (
    <div className="page">
      <h1>Find businesses</h1>
      <p className="muted">{copy.find_hint}</p>
      <form className="filters" onSubmit={search}>
        <select value={town} onChange={(e) => setTown(e.target.value)} aria-label="Town">{TOWNS.map((t) => <option key={t}>{t}</option>)}</select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">{Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select>
        <button className="btn" disabled={busy}>{busy ? "Searching…" : "Search"}</button>
      </form>
      <ErrorBox msg={err} />
      {msg && <p className="ok">{msg}</p>}
      {results && (!results.length ? <Empty><p>No named places found for this search. Try another category or town.</p></Empty> : (
        <>
          <div className="row between"><span className="muted">{results.length} places · {results.filter((r) => r.already).length} already in your leads</span>
            <button className="btn" disabled={!count} onClick={save}>Add {count || ""} to leads</button></div>
          <ul className="list">
            {results.map((r) => (
              <li key={r.osm_id} className="pick">
                <label><input type="checkbox" disabled={r.already} checked={!!picked[r.osm_id]} onChange={(e) => setPicked({ ...picked, [r.osm_id]: e.target.checked })} />
                  <span><b>{r.organization}</b> <small className="muted">{[r.address, r.city].filter(Boolean).join(", ")}</small>
                    <small className="block">{r.website ? <a href={r.website} target="_blank" rel="noopener noreferrer">{r.website.replace(/^https?:\/\//, "").slice(0, 40)}</a> : "No website listed"}{r.phone ? ` · ${r.phone}` : ""}{r.already ? " · already a lead" : ""}</small></span></label>
              </li>
            ))}
          </ul>
        </>
      ))}
      <p className="muted small">Data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> (ODbL). Please search one category at a time.</p>
    </div>
  );
}

// ---------- Campaigns ----------
const CHANNELS = ["google-ads", "meta-ads", "organic-social", "email", "seo", "other"];
export function Campaigns() {
  const { rows, error, reload } = useTable("campaigns");
  const leads = useTable("leads", { order: "organization", ascending: true });
  const empty = { name: "", channel: "meta-ads", status: "planned", budget_usd: "", spend_usd: "", leads_count: "", start_date: "", end_date: "", lead_id: "" };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function save(e) {
    e.preventDefault();
    const row = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v === "" ? null : v]));
    for (const k of ["budget_usd", "spend_usd"]) if (row[k] != null) row[k] = Number(row[k]);
    if (row.leads_count != null) row.leads_count = parseInt(row.leads_count, 10);
    const q = row.id ? supabase.from("campaigns").update(row).eq("id", row.id) : supabase.from("campaigns").insert(row);
    const { error } = await q;
    if (error) setErr(error.message); else { setF(empty); setErr(""); reload(); }
  }
  async function del(id) { await supabase.from("campaigns").delete().eq("id", id); reload(); }
  const client = Object.fromEntries((leads.rows || []).map((l) => [l.id, l.organization]));
  return (
    <div className="page">
      <h1>Campaigns</h1>
      <form className="card form" onSubmit={save}>
        <h2>{f.id ? "Edit campaign" : "New campaign"}</h2>
        <div className="grid3">
          <Field label="Name *"><input required value={f.name} onChange={set("name")} /></Field>
          <Field label="Channel"><select value={f.channel} onChange={set("channel")}>{CHANNELS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Status"><select value={f.status} onChange={set("status")}>{["planned", "live", "paused", "done"].map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Client (lead)"><select value={f.lead_id || ""} onChange={set("lead_id")}><option value="">JD Digital (own)</option>{(leads.rows || []).map((l) => <option key={l.id} value={l.id}>{l.organization}</option>)}</select></Field>
          <Field label="Budget (USD)"><input type="number" min="0" value={f.budget_usd ?? ""} onChange={set("budget_usd")} /></Field>
          <Field label="Spend so far (USD)"><input type="number" min="0" value={f.spend_usd ?? ""} onChange={set("spend_usd")} /></Field>
          <Field label="Leads generated"><input type="number" min="0" value={f.leads_count ?? ""} onChange={set("leads_count")} /></Field>
          <Field label="Start"><input type="date" value={f.start_date || ""} onChange={set("start_date")} /></Field>
          <Field label="End"><input type="date" value={f.end_date || ""} onChange={set("end_date")} /></Field>
        </div>
        <ErrorBox msg={err || error} />
        <div className="row"><button className="btn">{f.id ? "Save" : "Add campaign"}</button>{f.id && <button type="button" className="btn ghost" onClick={() => setF(empty)}>Cancel</button>}</div>
      </form>
      {!rows ? <Spinner /> : !rows.length ? <Empty><p>No campaigns yet. Track spend and leads here to see cost per lead.</p></Empty> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Campaign</th><th>Client</th><th>Channel</th><th>Status</th><th>Budget</th><th>Spend</th><th>Leads</th><th>Cost per lead</th><th></th></tr></thead>
          <tbody>{rows.map((c) => { const v = cpl(c.spend_usd, c.leads_count); return (
            <tr key={c.id}><td>{c.name}</td><td>{client[c.lead_id] || "JD Digital"}</td><td>{c.channel}</td><td>{c.status}</td><td>{money(c.budget_usd)}</td><td>{money(c.spend_usd)}</td><td>{c.leads_count ?? 0}</td><td>{v == null ? "—" : money(v)}</td>
              <td className="row"><button className="link" onClick={() => setF({ ...c })}>Edit</button><button className="link danger" onClick={() => del(c.id)}>Delete</button></td></tr>); })}</tbody>
        </table></div>
      )}
    </div>
  );
}

// ---------- Organic social planner ----------
const PLATFORMS = ["linkedin", "instagram", "facebook", "tiktok", "google-business", "x"];
const PSTATUS = ["idea", "draft", "scheduled", "published"];
export function Social() {
  const { rows, error, reload } = useTable("social_posts", { order: "publish_date", ascending: true });
  const empty = { platform: "linkedin", topic: "", caption: "", publish_date: todayISO(), status: "idea" };
  const [f, setF] = useState(empty);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function save(e) {
    e.preventDefault();
    const row = { ...f, publish_date: f.publish_date || null };
    const q = row.id ? supabase.from("social_posts").update(row).eq("id", row.id) : supabase.from("social_posts").insert(row);
    const { error } = await q;
    if (!error) { setF(empty); reload(); }
  }
  async function bump(p) { const i = PSTATUS.indexOf(p.status); if (i < 3) { await supabase.from("social_posts").update({ status: PSTATUS[i + 1] }).eq("id", p.id); reload(); } }
  async function del(id) { await supabase.from("social_posts").delete().eq("id", id); reload(); }
  return (
    <div className="page">
      <h1>Organic social planner</h1>
      <form className="card form" onSubmit={save}>
        <div className="grid3">
          <Field label="Platform"><select value={f.platform} onChange={set("platform")}>{PLATFORMS.map((p) => <option key={p}>{p}</option>)}</select></Field>
          <Field label="Publish date"><input type="date" value={f.publish_date || ""} onChange={set("publish_date")} /></Field>
          <Field label="Status"><select value={f.status} onChange={set("status")}>{PSTATUS.map((p) => <option key={p}>{p}</option>)}</select></Field>
        </div>
        <Field label="Topic *"><input required value={f.topic} onChange={set("topic")} placeholder="Case study: camp enrollment campaign" /></Field>
        <Field label="Caption"><textarea rows={3} value={f.caption || ""} onChange={set("caption")} /></Field>
        <div className="row"><button className="btn">{f.id ? "Save post" : "Add post"}</button>{f.id && <button type="button" className="btn ghost" onClick={() => setF(empty)}>Cancel</button>}</div>
      </form>
      <ErrorBox msg={error} />
      {!rows ? <Spinner /> : !rows.length ? <Empty><p>Plan 2–3 posts a week. Start with a client result or a quick marketing tip.</p></Empty> : (
        <div className="board four">{PSTATUS.map((s) => (
          <section key={s} className="col"><h2>{s} <span className="muted">{rows.filter((p) => p.status === s).length}</span></h2>
            {rows.filter((p) => p.status === s).map((p) => (
              <div key={p.id} className="tile"><b>{p.topic}</b><small className="muted block">{p.platform} · {p.publish_date || "no date"}</small>
                <div className="row between"><button className="link" onClick={() => setF({ ...p })}>Edit</button>{s !== "published" && <button className="link" onClick={() => bump(p)}>Next →</button>}<button className="link danger" onClick={() => del(p.id)}>Delete</button></div></div>
            ))}
          </section>))}
        </div>
      )}
    </div>
  );
}

// ---------- Dashboard ----------
export function Dashboard() {
  const leads = useTable("leads");
  const camps = useTable("campaigns");
  const acts = useTable("activities");
  if (!leads.rows || !camps.rows || !acts.rows) return <div className="page"><ErrorBox msg={leads.error || camps.error || acts.error} /><Spinner /></div>;
  const { steps, lost } = funnel(leads.rows);
  const won = leads.rows.filter((l) => l.stage === "won");
  const wonValue = won.reduce((s, l) => s + (Number(l.value_usd) || 0), 0);
  const spend = camps.rows.reduce((s, c) => s + (Number(c.spend_usd) || 0), 0);
  const campLeads = camps.rows.reduce((s, c) => s + (Number(c.leads_count) || 0), 0);
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const thisWeek = acts.rows.filter((a) => a.happened_at >= weekAgo);
  const max = Math.max(1, ...steps.map((s) => s.count));
  const bySeg = Object.entries(SEGMENTS).map(([k, v]) => [v, leads.rows.filter((l) => l.segment === k).length]).filter(([, n]) => n);
  return (
    <div className="page">
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="stat"><b>{leads.rows.length}</b><span>leads</span></div>
        <div className="stat"><b>{won.length}</b><span>clients won · {money(wonValue)}</span></div>
        <div className="stat"><b>{thisWeek.length}</b><span>activities in 7 days ({thisWeek.filter((a) => a.kind === "call").length} calls)</span></div>
        <div className="stat"><b>{cpl(spend, campLeads) == null ? "—" : money(cpl(spend, campLeads))}</b><span>campaign cost per lead</span></div>
      </div>
      <section className="card"><h2>Funnel</h2>
        {!leads.rows.length ? <p className="muted">Add leads to see your funnel.</p> : (
          <div className="funnel" role="table" aria-label="Funnel by stage">
            {steps.map((s) => (
              <div key={s.stage} className="frow" role="row">
                <span role="cell" className="flabel">{STAGE_LABEL[s.stage]}</span>
                <span role="cell" className="fbar"><span style={{ width: `${(s.count / max) * 100}%` }} className={`st-${s.stage}`} /></span>
                <span role="cell" className="fnum">{s.count}{s.conversion != null && <small className="muted"> · {s.conversion}%</small>}</span>
              </div>
            ))}
            <p className="muted small">Lost: {lost}. Percent = share of leads from the previous stage that reached this one.</p>
          </div>
        )}
      </section>
      {!!bySeg.length && <section className="card"><h2>Leads by segment</h2><ul className="list compact">{bySeg.map(([k, n]) => <li key={k}>{k}: <b>{n}</b></li>)}</ul></section>}
      <section className="card"><h2>Stages</h2><p className="row wrap">{STAGES.map((s) => <Link key={s} to="/app/pipeline"><StageChip stage={s} /></Link>)}</p></section>
    </div>
  );
}
