import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import copy from "../content/copy.json";
import { supabase, callApi } from "../lib/supabase.js";
import { STAGES, STAGE_LABEL, SEGMENTS, OFFERS, scoreLead, money, todayISO, toCSV, parseCSV } from "../lib/core.js";
import { Link, useRoute, useTable, Spinner, ErrorBox, Empty, Field, StageChip, ScoreChip, download } from "../ui.jsx";

const CSV_COLS = ["organization", "segment", "city", "address", "website", "phone", "source", "need_signal", "score", "contact_name", "contact_title", "contact_email", "contact_url", "stage", "offer", "value_usd", "next_step", "next_step_date", "notes"];

// ---------- Today ----------
export function Today() {
  const today = todayISO();
  const leads = useTable("leads", { order: "score" });
  const acts = useTable("activities", { order: "follow_up_date", ascending: true });
  if (!leads.rows || !acts.rows) return <><ErrorBox msg={leads.error || acts.error} /><Spinner /></>;
  const open = leads.rows.filter((l) => !["won", "lost"].includes(l.stage));
  const due = open.filter((l) => l.next_step_date && l.next_step_date <= today).sort((a, b) => a.next_step_date.localeCompare(b.next_step_date));
  const hot = open.filter((l) => (l.score ?? 0) >= 7 && ["new", "researched"].includes(l.stage) && !due.includes(l));
  const byId = Object.fromEntries(leads.rows.map((l) => [l.id, l]));
  const followUps = acts.rows.filter((a) => a.follow_up_date && a.follow_up_date <= today && byId[a.lead_id] && !due.includes(byId[a.lead_id]) && !["won", "lost"].includes(byId[a.lead_id].stage));
  return (
    <div className="page">
      <h1>Today</h1>
      <p className="muted">{copy.today_tip}</p>
      <div className="stats">
        <div className="stat"><b>{due.length + followUps.length}</b><span>follow-ups due</span></div>
        <div className="stat"><b>{hot.length}</b><span>hot leads to call (7+)</span></div>
        <div className="stat"><b>{open.length}</b><span>open leads</span></div>
      </div>
      {!due.length && !hot.length && !followUps.length && (
        <Empty><p>{copy.today_empty}</p><div className="row"><Link to="/app/find" className="btn">Find businesses</Link><Link to="/app/leads/new" className="btn ghost">Add a lead</Link></div></Empty>
      )}
      {!!due.length && <><h2>Next steps due</h2><LeadList leads={due} showStep /></>}
      {!!followUps.length && <><h2>Follow-ups from your activity log</h2><ul className="list">{followUps.map((a) => <li key={a.id}><Link to={`/app/leads/${a.lead_id}`}><b>{byId[a.lead_id].organization}</b> · {a.kind}: {a.summary} <span className="muted">(due {a.follow_up_date})</span></Link></li>)}</ul></>}
      {!!hot.length && <><h2>Call first (score 7+)</h2><LeadList leads={hot} /></>}
    </div>
  );
}

function LeadList({ leads, showStep }) {
  return (
    <ul className="list">
      {leads.map((l) => (
        <li key={l.id}>
          <Link to={`/app/leads/${l.id}`} className="lead-row">
            <span><b>{l.organization}</b><small className="muted"> · {SEGMENTS[l.segment] || l.segment}{l.city ? ` · ${l.city}` : ""}</small>{showStep && l.next_step && <small className="block">{l.next_step} · due {l.next_step_date}</small>}</span>
            <span className="chips"><ScoreChip score={l.score} /><StageChip stage={l.stage} /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ---------- Leads list ----------
export function Leads() {
  const { rows, error, reload } = useTable("leads", { order: "updated_at" });
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState("");
  const [stage, setStage] = useState("");
  const [msg, setMsg] = useState("");
  const list = useMemo(() => (rows || []).filter((l) =>
    (!q || `${l.organization} ${l.city} ${l.contact_name} ${l.notes}`.toLowerCase().includes(q.toLowerCase())) && (!seg || l.segment === seg) && (!stage || l.stage === stage)), [rows, q, seg, stage]);

  async function importCSV(file) {
    setMsg("");
    const items = parseCSV(await file.text()).map((r) => {
      const o = {};
      for (const c of CSV_COLS) if (r[c] !== undefined && r[c] !== "") o[c] = r[c];
      if (o.score !== undefined) o.score = Math.max(0, Math.min(10, parseInt(o.score, 10) || 0));
      if (o.value_usd !== undefined) o.value_usd = Number(o.value_usd) || null;
      if (!SEGMENTS[o.segment]) o.segment = "other";
      if (!STAGES.includes(o.stage)) o.stage = "new";
      return o;
    }).filter((o) => o.organization);
    if (!items.length) return setMsg("No rows with an 'organization' column were found.");
    const { error } = await supabase.from("leads").insert(items);
    setMsg(error ? `Import failed: ${error.message}` : `Imported ${items.length} leads.`);
    reload();
  }

  return (
    <div className="page">
      <div className="page-head"><h1>Leads</h1><div className="row"><Link to="/app/leads/new" className="btn">Add lead</Link>
        <button className="btn ghost" onClick={() => download(`jd-leads-${todayISO()}.csv`, toCSV(rows || [], CSV_COLS))} disabled={!rows?.length}>Export CSV</button>
        <label className="btn ghost file">Import CSV<input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files[0] && importCSV(e.target.files[0])} /></label></div></div>
      <div className="filters">
        <input placeholder="Search name, city, contact, notes…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search leads" />
        <select value={seg} onChange={(e) => setSeg(e.target.value)} aria-label="Segment"><option value="">All segments</option>{Object.entries(SEGMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select value={stage} onChange={(e) => setStage(e.target.value)} aria-label="Stage"><option value="">All stages</option>{STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}</select>
      </div>
      {msg && <p className="ok">{msg}</p>}
      <ErrorBox msg={error} />
      {!rows ? <Spinner /> : !list.length ? <Empty><p>No leads yet. Add one, import a CSV, or use Find businesses.</p></Empty> : <LeadList leads={list} showStep />}
    </div>
  );
}

// ---------- Lead form + detail ----------
const NONE = (q) => q.limit(0);
const blank = { organization: "", segment: "local-business", city: "Cambridge", stage: "new", score: null };

export function LeadPage({ id }) {
  const isNew = id === "new";
  const { go } = useRoute();
  const filter = useMemo(() => (q) => q.eq("id", id), [id]);
  const leadQ = useTable("leads", { filter: isNew ? NONE : filter });
  const actFilter = useMemo(() => (q) => q.eq("lead_id", id), [id]);
  const acts = useTable("activities", { order: "happened_at", filter: isNew ? NONE : actFilter });
  const lead = isNew ? blank : leadQ.rows?.[0];
  if (!isNew && !leadQ.rows) return <Spinner />;
  if (!isNew && !lead) return <div className="page"><p>Lead not found.</p><Link to="/app/leads">Back to leads</Link></div>;
  return (
    <div className="page">
      <Link to="/app/leads" className="muted">← Leads</Link>
      <LeadForm key={lead.id || "new"} lead={lead} onSaved={(saved) => (isNew ? go(`/app/leads/${saved.id}`) : leadQ.reload())} onDeleted={() => go("/app/leads")} />
      {!isNew && <>
        <ActivityLog lead={lead} acts={acts} onChange={() => { acts.reload(); leadQ.reload(); }} />
        <AiTools lead={lead} activities={acts.rows || []} />
      </>}
    </div>
  );
}

function LeadForm({ lead, onSaved, onDeleted }) {
  const [f, setF] = useState(lead);
  const [need, setNeed] = useState(0);
  const [budget, setBudget] = useState(0);
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setSaved(false); };

  async function save(e) {
    e.preventDefault();
    setErr("");
    const row = { ...f };
    for (const k of ["created_at", "updated_at", "owner_id"]) delete row[k];
    for (const k of Object.keys(row)) if (row[k] === "") row[k] = null;
    if (row.score != null) row.score = Math.max(0, Math.min(10, parseInt(row.score, 10)));
    if (row.value_usd != null) row.value_usd = Number(row.value_usd);
    const q = row.id ? supabase.from("leads").update(row).eq("id", row.id).select().single() : supabase.from("leads").insert(row).select().single();
    const { data, error } = await q;
    if (error) setErr(error.message); else { setSaved(true); onSaved(data); }
  }
  async function remove() {
    if (!f.id) return;
    const { error } = await supabase.from("leads").delete().eq("id", f.id);
    if (error) setErr(error.message); else onDeleted();
  }
  return (
    <form className="card form" onSubmit={save}>
      <div className="page-head"><h1>{f.id ? f.organization : "New lead"}</h1>{f.id && <span className="chips"><ScoreChip score={f.score} /><StageChip stage={f.stage} /></span>}</div>
      <div className="grid2">
        <Field label="Organization *"><input required value={f.organization || ""} onChange={set("organization")} /></Field>
        <Field label="Segment"><select value={f.segment} onChange={(e) => setF({ ...f, segment: e.target.value, offer: f.offer || OFFERS[e.target.value] })}>{Object.entries(SEGMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="City"><input value={f.city || ""} onChange={set("city")} /></Field>
        <Field label="Address"><input value={f.address || ""} onChange={set("address")} /></Field>
        <Field label="Website"><input type="url" value={f.website || ""} onChange={set("website")} placeholder="https://" /></Field>
        <Field label="Business phone"><input value={f.phone || ""} onChange={set("phone")} /></Field>
        <Field label="Decision-maker name"><input value={f.contact_name || ""} onChange={set("contact_name")} /></Field>
        <Field label="Title" hint="Owner, director, head of marketing, hiring manager, recruiter…"><input value={f.contact_title || ""} onChange={set("contact_title")} /></Field>
        <Field label="Business email"><input type="email" value={f.contact_email || ""} onChange={set("contact_email")} /></Field>
        <Field label="Where you found the contact (URL)"><input value={f.contact_url || ""} onChange={set("contact_url")} /></Field>
        <Field label="Stage"><select value={f.stage} onChange={set("stage")}>{STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}</select></Field>
        <Field label="Deal value (USD)"><input type="number" min="0" step="50" value={f.value_usd ?? ""} onChange={set("value_usd")} /></Field>
        <Field label="Need signal" hint="Open marketing job, no ads, few reviews, registration deadline…"><input value={f.need_signal || ""} onChange={set("need_signal")} /></Field>
        <Field label="Offer"><input value={f.offer || ""} onChange={set("offer")} placeholder={OFFERS[f.segment]} /></Field>
        <Field label="Next step"><input value={f.next_step || ""} onChange={set("next_step")} placeholder="Call the director" /></Field>
        <Field label="Next step date"><input type="date" value={f.next_step_date || ""} onChange={set("next_step_date")} /></Field>
      </div>
      <fieldset className="scorer"><legend>Lead score: {f.score ?? "not set"}</legend>
        <label>Need <select value={need} onChange={(e) => setNeed(+e.target.value)}>{[0, 1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>Budget <select value={budget} onChange={(e) => setBudget(+e.target.value)}>{[0, 1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select></label>
        <button type="button" className="btn ghost small" onClick={() => setF({ ...f, score: scoreLead({ need, budget, city: f.city }) })}>Calculate (adds location points)</button>
      </fieldset>
      <Field label="Notes"><textarea rows={3} value={f.notes || ""} onChange={set("notes")} /></Field>
      <ErrorBox msg={err} />
      <div className="row"><button className="btn">{f.id ? "Save changes" : "Create lead"}</button>{saved && <span className="ok">Saved</span>}{f.id && <button type="button" className="btn danger ghost" onClick={remove}>Delete lead</button>}</div>
    </form>
  );
}

function ActivityLog({ lead, acts, onChange }) {
  const [kind, setKind] = useState("call");
  const [summary, setSummary] = useState("");
  const [follow, setFollow] = useState("");
  const [moveTo, setMoveTo] = useState("");
  const [err, setErr] = useState("");
  async function add(e) {
    e.preventDefault();
    setErr("");
    const { error } = await supabase.from("activities").insert({ lead_id: lead.id, kind, summary, follow_up_date: follow || null });
    if (error) return setErr(error.message);
    const patch = {};
    if (follow) { patch.next_step_date = follow; patch.next_step = `Follow up (${kind})`; }
    if (moveTo) patch.stage = moveTo;
    else if (["new", "researched"].includes(lead.stage) && ["call", "email", "linkedin"].includes(kind)) patch.stage = "contacted";
    if (Object.keys(patch).length) await supabase.from("leads").update(patch).eq("id", lead.id);
    setSummary(""); setFollow(""); setMoveTo("");
    onChange();
  }
  return (
    <section className="card">
      <h2>Activity</h2>
      <form className="act-form" onSubmit={add}>
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Activity type">{["call", "email", "linkedin", "meeting", "proposal", "note"].map((k) => <option key={k}>{k}</option>)}</select>
        <input required value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="What happened? e.g. Spoke with director, send audit" aria-label="Summary" />
        <input type="date" value={follow} onChange={(e) => setFollow(e.target.value)} aria-label="Follow-up date" title="Follow-up date" />
        <select value={moveTo} onChange={(e) => setMoveTo(e.target.value)} aria-label="Move to stage"><option value="">Keep stage</option>{STAGES.map((s) => <option key={s} value={s}>→ {STAGE_LABEL[s]}</option>)}</select>
        <button className="btn">Log</button>
      </form>
      <ErrorBox msg={err || acts.error} />
      {!acts.rows ? <Spinner /> : !acts.rows.length ? <p className="muted">No activity yet. Log your first call or email.</p> : (
        <ul className="timeline">{acts.rows.map((a) => <li key={a.id}><b>{a.kind}</b> · {new Date(a.happened_at).toLocaleString()} — {a.summary}{a.follow_up_date && <span className="muted"> · follow up {a.follow_up_date}</span>}</li>)}</ul>
      )}
    </section>
  );
}

function AiTools({ lead, activities }) {
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  async function run(task) {
    setOut(""); setErr(""); setBusy(task);
    const clean = Object.fromEntries(Object.entries(lead).filter(([k, v]) => v != null && !["id", "owner_id", "created_at", "updated_at", "osm_id"].includes(k)));
    try { await callApi("/api/ai", { task, lead: clean, activities: activities.map(({ kind, summary, happened_at }) => ({ kind, summary, happened_at })) }, (t) => setOut((o) => o + t)); }
    catch (e) { setErr(e.message); }
    finally { setBusy(""); }
  }
  const tasks = [["call_script", "Call script"], ["first_email", "First email"], ["linkedin_note", "LinkedIn note"], ["proposal", "Proposal outline"], ["next_action", "Next best action"]];
  return (
    <section className="card">
      <h2>AI sales assistant</h2>
      <p className="muted">Written only from this lead's details. Review before you use it; nothing is sent automatically.</p>
      <div className="row wrap">{tasks.map(([k, label]) => <button key={k} className="btn ghost" disabled={!!busy} onClick={() => run(k)}>{busy === k ? "Writing…" : label}</button>)}</div>
      <ErrorBox msg={err} />
      {out && <div className="md ai-out"><ReactMarkdown remarkPlugins={[remarkGfm]}>{out}</ReactMarkdown><button className="btn ghost small" onClick={() => navigator.clipboard?.writeText(out)}>Copy</button></div>}
    </section>
  );
}

// ---------- Pipeline board ----------
export function Pipeline() {
  const { rows, error, reload } = useTable("leads", { order: "score" });
  const [err, setErr] = useState("");
  async function move(l, dir) {
    const i = STAGES.indexOf(l.stage) + dir;
    if (i < 0 || i >= STAGES.length) return;
    const { error } = await supabase.from("leads").update({ stage: STAGES[i] }).eq("id", l.id);
    if (error) setErr(error.message); else reload();
  }
  if (!rows) return <div className="page"><ErrorBox msg={error} /><Spinner /></div>;
  const total = rows.filter((l) => l.stage !== "lost").reduce((s, l) => s + (Number(l.value_usd) || 0), 0);
  return (
    <div className="page wide">
      <div className="page-head"><h1>Pipeline</h1><span className="muted">Open pipeline value: {money(total)}</span></div>
      <ErrorBox msg={err} />
      <div className="board">
        {STAGES.map((s) => {
          const col = rows.filter((l) => l.stage === s);
          return (
            <section key={s} className="col" aria-label={`${STAGE_LABEL[s]} (${col.length})`}>
              <h2><StageChip stage={s} /> <span className="muted">{col.length}</span></h2>
              {col.map((l) => (
                <div key={l.id} className="tile">
                  <Link to={`/app/leads/${l.id}`}><b>{l.organization}</b></Link>
                  <small className="muted block">{SEGMENTS[l.segment]}{l.city ? ` · ${l.city}` : ""}</small>
                  <div className="row between"><ScoreChip score={l.score} /><span className="muted">{money(l.value_usd)}</span></div>
                  <div className="row between">
                    <button className="icon" onClick={() => move(l, -1)} disabled={s === "new"} aria-label={`Move ${l.organization} back`}>←</button>
                    <button className="icon" onClick={() => move(l, 1)} disabled={s === "lost"} aria-label={`Move ${l.organization} forward`}>→</button>
                  </div>
                </div>
              ))}
              {!col.length && <p className="muted small">Empty</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
