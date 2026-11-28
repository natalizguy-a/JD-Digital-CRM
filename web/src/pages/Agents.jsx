import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import TEAM from "../generated/team.json";
import copy from "../content/copy.json";
import { callApi } from "../lib/supabase.js";
import { lineDiff } from "../lib/core.js";
import { useAuth, ErrorBox } from "../ui.jsx";

const GROUPS = [...new Set(TEAM.map((a) => a.domain))];

export function Agents({ status }) {
  const { profile } = useAuth();
  const [sel, setSel] = useState("orchestrator");
  if (profile?.role !== "super_admin") {
    return (
      <div className="page">
        <h1>Agents</h1>
        <div className="card">
          <p><b>No access yet.</b> Only the super admin can talk to the agents or approve changes, because they can change the app and use the AI quota.</p>
          <p className="muted">Owner: in Supabase → SQL Editor, run <code>supabase/manual/promote-super-admin.sql</code> with your email, then reload this page.</p>
        </div>
        <h2>The team ({TEAM.length} agents)</h2>
        <ul className="agents-grid">{TEAM.map((a) => <li key={a.name} className="card small"><b>{a.persona}</b> · {a.title} <span className={`badge m-${a.model}`}>{a.model}</span></li>)}</ul>
      </div>
    );
  }
  const agent = TEAM.find((a) => a.name === sel);
  return (
    <div className="page wide agents">
      <aside className="agent-list" aria-label="Agents">
        {GROUPS.map((g) => (
          <div key={g}><div className="glabel">{g}</div>
            {TEAM.filter((a) => a.domain === g).map((a) => (
              <button key={a.name} className={`agent-btn ${sel === a.name ? "active" : ""}`} onClick={() => setSel(a.name)}>
                <span className={`avatar c-${a.color}`} aria-hidden>{a.persona[0]}</span>
                <span><b>{a.persona}</b> <span className={`badge m-${a.model}`}>{a.model}</span><small className="block muted">{a.title}</small></span>
              </button>))}
          </div>))}
      </aside>
      <section className="agent-main">
        <div className="card">
          <h1>{agent.persona} · {agent.title}</h1>
          <p className="muted">{agent.description}</p>
          <p className="small">Voice: {agent.voice} · Knowledge: {agent.knowledge.length} files in <code>knowledge/{agent.name}/</code></p>
          <p className="small muted">{copy.agents_intro}</p>
          {status && !status.ai && <p className="error">AI is off: add GROQ_API_KEY in Netlify.</p>}
        </div>
        <Chat key={agent.name} agent={agent} />
        <Propose key={`p-${agent.name}`} agent={agent} status={status} />
      </section>
    </div>
  );
}

function Chat({ agent }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs]);
  async function send(e) {
    e.preventDefault();
    if (!input.trim() || busy) return;
    const history = [...msgs, { role: "user", content: input.trim() }];
    setMsgs([...history, { role: "assistant", content: "" }]); setInput(""); setBusy(true); setErr("");
    try {
      await callApi("/api/agents", { agent: agent.name, messages: history }, (t) => setMsgs((m) => { const c = [...m]; c[c.length - 1] = { role: "assistant", content: c[c.length - 1].content + t }; return c; }));
    } catch (e2) { setErr(e2.message); setMsgs(history.slice(0, -1)); }
    finally { setBusy(false); }
  }
  return (
    <div className="card">
      <h2>Chat with {agent.persona}</h2>
      <div className="thread">
        {!msgs.length && <p className="muted">Try: "What are the three biggest risks in this app?" or "How would you improve the Today screen?"</p>}
        {msgs.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.role === "assistant" ? (m.content ? <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown></div> : <span className="muted">Thinking…</span>) : m.content}</div>)}
        <div ref={end} />
      </div>
      <ErrorBox msg={err} />
      <form className="composer" onSubmit={send}><textarea rows={2} value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Message ${agent.persona}…`} aria-label="Message" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) send(e); }} /><button className="btn" disabled={busy || !input.trim()}>Send</button></form>
    </div>
  );
}

function Propose({ agent, status }) {
  const [req, setReq] = useState("");
  const [plan, setPlan] = useState(null);
  const [diffs, setDiffs] = useState({});
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null);
  async function propose(e) {
    e.preventDefault();
    setErr(""); setPlan(null); setDone(null); setBusy("propose");
    try {
      const p = await callApi("/api/propose", { agent: agent.name, request: req });
      setPlan(p);
      const d = {};
      for (const f of p.files) {
        try { const cur = await callApi("/api/file", { path: f.path }); d[f.path] = cur.content == null ? null : lineDiff(cur.content, f.content); }
        catch { d[f.path] = null; }
      }
      setDiffs(d);
    } catch (e2) { setErr(e2.message); }
    finally { setBusy(""); }
  }
  async function approve() {
    setBusy("approve"); setErr("");
    try { setDone(await callApi("/api/approve", { summary: plan.summary, files: plan.files })); }
    catch (e2) { setErr(e2.message); }
    finally { setBusy(""); }
  }
  return (
    <div className="card">
      <h2>Propose a change to the live app</h2>
      <p className="muted small">The agent writes the change; you see the diff; nothing is committed until you click Approve. Allowed: texts in <code>web/src/content/copy.json</code>, pages in <code>web/public/</code>, <code>docs/</code> and <code>knowledge/</code>.</p>
      <form onSubmit={propose} className="stack">
        <textarea rows={3} value={req} onChange={(e) => setReq(e.target.value)} placeholder='e.g. "Make the Today tip mention logging LinkedIn messages too."' aria-label="Change request" />
        <button className="btn" disabled={!req.trim() || !!busy}>{busy === "propose" ? "Preparing…" : "Propose change"}</button>
      </form>
      <ErrorBox msg={err} />
      {plan && (
        <div className="proposal">
          <p><b>Summary:</b> {plan.summary}</p>
          {plan.problems?.length > 0 && <ul className="error">{plan.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
          {plan.files.map((f) => (
            <details key={f.path} open><summary><code>{f.path}</code></summary>
              {diffs[f.path] ? <pre className="diff">{diffs[f.path].filter((l, i, a) => l.type !== " " || a.slice(Math.max(0, i - 2), i + 3).some((x) => x.type !== " ")).map((l, i) => <div key={i} className={l.type === "+" ? "add" : l.type === "-" ? "del" : ""}>{l.type} {l.text}</div>)}</pre>
                : <pre className="diff">{f.content}</pre>}
            </details>
          ))}
          {!status?.approve && <p className="muted">Approve is off until the owner adds GITHUB_TOKEN in Netlify.</p>}
          {!done && <button className="btn" onClick={approve} disabled={!plan.canApprove || !!busy}>{busy === "approve" ? "Committing…" : "Approve and commit to main"}</button>}
          {done && <p className="ok">Committed {done.results.length} file(s) to GitHub. Netlify is redeploying; refresh in about a minute. {done.results.map((r) => r.url && <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer"> View commit</a>)}</p>}
        </div>
      )}
    </div>
  );
}
