// Pure logic shared by the screens (unit-tested in scripts/test-logic.mjs).

export const STAGES = ["new", "researched", "contacted", "conversation", "proposal", "won", "lost"];
export const STAGE_LABEL = { new: "New", researched: "Researched", contacted: "Contacted", conversation: "Conversation", proposal: "Proposal", won: "Won", lost: "Lost" };
export const SEGMENTS = {
  "hiring-now": "Hiring a marketer now",
  "startup-tech": "Startup / tech",
  camp: "Camp / youth program",
  "after-care": "After-school / after-care",
  "private-school": "Private school / tutoring",
  "local-business": "Local business",
  other: "Other",
};
export const OFFERS = {
  "hiring-now": "Interim marketing manager (start Monday, 30-day plan)",
  "startup-tech": "Paid-acquisition sprint + analytics setup (6 weeks)",
  camp: "Enrollment campaign before registration opens (6–8 weeks)",
  "after-care": "Local lead-gen + parent email follow-up",
  "private-school": "Open-house / admissions campaign",
  "local-business": "Local visibility package (Google Business Profile + local ads)",
  other: "Marketing quick audit (1 week)",
};

// Lead score 0–10 = need (0–4) + budget (0–3) + location (0–3). docs/01-use-case-and-funnel.md
export function scoreLead({ need = 0, budget = 0, city = "" }) {
  const n = Math.max(0, Math.min(4, Number(need) || 0));
  const b = Math.max(0, Math.min(3, Number(budget) || 0));
  const c = String(city || "").toLowerCase();
  const loc = c.includes("cambridge") ? 3 : /boston|somerville|brookline|newton|watertown|arlington|medford|waltham|belmont|quincy|everett|chelsea|malden|lexington|needham/.test(c) ? 2 : 0;
  return n + b + loc;
}

export const money = (v) => (v == null || v === "" || isNaN(Number(v)) ? "—" : `$${Number(v).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`);

// Cost per lead; null when there are no leads (never guess).
export function cpl(spend, leads) {
  const s = Number(spend), l = Number(leads);
  if (!l || isNaN(s)) return null;
  return Math.round((s / l) * 100) / 100;
}

// Funnel: how many leads reached each stage (a lead in "proposal" also reached all earlier stages; "lost" counts only as lost).
export function funnel(leads) {
  const order = STAGES.slice(0, 6); // new..won
  const reached = Object.fromEntries(order.map((s) => [s, 0]));
  let lost = 0;
  for (const l of leads) {
    if (l.stage === "lost") { lost++; reached.new++; continue; }
    const idx = order.indexOf(l.stage);
    for (let i = 0; i <= idx; i++) reached[order[i]]++;
  }
  const steps = order.map((s, i) => ({
    stage: s,
    count: reached[s],
    conversion: i === 0 ? null : reached[order[i - 1]] ? Math.round((reached[s] / reached[order[i - 1]]) * 100) : null,
  }));
  return { steps, lost };
}

export const todayISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// Overpass element -> lead fields
export function osmToLead(el, town, segment) {
  const t = el.tags || {};
  const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  return {
    organization: t.name || t.operator || "(unnamed)",
    segment,
    city: t["addr:city"] || town,
    address: street || null,
    website: t.website || t["contact:website"] || null,
    phone: t.phone || t["contact:phone"] || null,
    source: "OpenStreetMap",
    osm_id: `${el.type}/${el.id}`,
    stage: "new",
  };
}

const esc = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export function toCSV(rows, cols) {
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}
export function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((c) => c.trim() !== ""));
  if (!head) return [];
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ""])));
}

// Line diff (LCS) for the Agents page: [{type: ' '|'+'|'-', text}]
export function lineDiff(a, b) {
  const x = (a || "").split("\n"), y = (b || "").split("\n");
  if (x.length * y.length > 4_000_000) return [...x.map((t) => ({ type: "-", text: t })), ...y.map((t) => ({ type: "+", text: t }))];
  const m = x.length, n = y.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (x[i] === y[j]) { out.push({ type: " ", text: x[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: "-", text: x[i++] }); }
    else out.push({ type: "+", text: y[j++] });
  }
  while (i < m) out.push({ type: "-", text: x[i++] });
  while (j < n) out.push({ type: "+", text: y[j++] });
  return out;
}
