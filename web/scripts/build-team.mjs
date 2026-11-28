// Build step: read the team from this repository and write two generated files.
//   src/generated/team.json                -> browser: names, titles, personalities, models (no prompts)
//   netlify/lib/generated/team-server.json -> Netlify Functions only: system prompts
// Sources: ../.claude/agents/*.md, ../.claude/skills/*/SKILL.md, ../knowledge/<agent>/, ../docs/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(WEB, "..");
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const walk = (dir, base = dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const full = path.join(dir, e.name);
        return e.isDirectory() ? walk(full, base) : [path.relative(base, full).split(path.sep).join("/")];
      }).sort()
    : [];
const clip = (s, n) => (s.length > n ? s.slice(0, n) + "\n…(truncated; full file in the repository)" : s);

// Which research files each domain reads (kept small: the free Groq tier allows ~12K tokens per minute).
const DOCS_BY_DOMAIN = {
  Leadership: ["02-architecture.md", "build-plan.md"],
  "Team building": ["README.md"],
  Product: ["01-use-case-and-funnel.md"],
  Architecture: ["02-architecture.md"],
  Security: ["07-security.md", "06-agent-console.md"],
  Backend: ["03-supabase-auth.md"],
  Integrations: ["04-openstreetmap-overpass.md", "06-agent-console.md"],
  Frontend: ["05-pwa.md", "01-use-case-and-funnel.md"],
  DevOps: ["09-netlify.md"],
  Quality: ["08-testing-and-accessibility.md"],
  Design: ["01-use-case-and-funnel.md"],
  "Marketing domain": ["01-use-case-and-funnel.md"],
};

const WEB_NOTE = `## Running in the web app
You are answering on the Agents page of the live JD Digital CRM (the super admin is chatting with you), not in Claude Code. You have no tools: you cannot browse, read files, run code or contact other agents. Everything you would normally read is included below. Cite it by path (e.g. docs/02-architecture.md). If something needs live checking (job openings, E-Verify status, current rules), say "not verified" and say exactly how to verify it. STRICT: never write a specific person's name, email address, phone number, or a specific job posting / job ID / date of an opening unless the user gave it to you. You cannot browse, so instead write where and how to find it (e.g. "the program director: check the 'Our team' page" or "search careers.mit.edu for 'marketing'"), and use placeholders like [Director name]. Never invent numbers. Keep answers focused (about 350 words unless asked for more). To change the live app, tell the admin to use "Propose a change", which shows a diff before anything is committed. Use clear Markdown. Answer in the language the user writes in (Hebrew or English).`;

const domains = {};
for (const line of read("docs", "expert-roster.md").split("\n")) {
  const m = line.match(/^\| A\d+ \| `([a-z0-9-]+)` \| \*\*(.+?)\*\* \| ([^|]+) \|/);
  if (m) domains[m[1]] = m[3].trim();
}

const files = fs.readdirSync(path.join(ROOT, ".claude", "agents")).filter((f) => f.endsWith(".md")).sort();
const publicTeam = [];
const serverTeam = {};
for (const file of files) {
  const { data, content } = matter(read(".claude", "agents", file));
  const name = data.name;
  const title = (content.match(/^# (.+)$/m) || [])[1] || name;
  const persona = (content.match(/Your name is \*\*(.+?)\*\*/) || [])[1] || title;
  const voice = (content.match(/- \*\*Voice:\*\* (.+)/) || [])[1] || "";
  const style = (content.match(/- \*\*Working style:\*\* (.+)/) || [])[1] || "";
  const domain = domains[name] || "Other";
  const skills = (data.skills || []).slice(4).map((s) => {
    const body = matter(read(".claude", "skills", s, "SKILL.md")).content.replace(/## Used by[\s\S]*$/, "").trim();
    return `<skill name="${s}">\n${clip(body, 1200)}\n</skill>`;
  });
  const kdir = path.join(ROOT, "knowledge", name);
  const knowledge = walk(kdir).filter((f) => f.endsWith(".md") && f !== "README.md").map(
    (f) => `<document path="knowledge/${name}/${f}">\n${clip(fs.readFileSync(path.join(kdir, f), "utf8").trim(), 2500)}\n</document>`
  );
  const docs = (DOCS_BY_DOMAIN[domain] || []).map(
    (f) => `<document path="docs/${f}">\n${clip(read("docs", f).trim(), 3500)}\n</document>`
  );
  serverTeam[name] = {
    persona, title, domain,
    model: data.model || "sonnet",
    brief: `${persona} (${name}), ${title}: ${data.description}`,
    system: [content.trim(), WEB_NOTE, "## Your skills", ...skills, `## Your knowledge folder (knowledge/${name}/)`, ...knowledge, "## Research pack files for your domain", ...docs].join("\n\n"),
  };
  publicTeam.push({ name, persona, title, domain, model: data.model || "sonnet", color: data.color || "blue", description: data.description, voice, style, knowledge: walk(kdir) });
}
if (!serverTeam.orchestrator) throw new Error("orchestrator not found");

const write = (rel, obj) => {
  const out = path.join(WEB, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(obj, null, 1) + "\n");
  return `${rel} (${Math.round(fs.statSync(out).size / 1024)} KB)`;
};
const sizes = Object.values(serverTeam).map((a) => a.system.length);
console.log(`Team: ${publicTeam.length} agents; largest prompt ${Math.max(...sizes)} chars\n  ` +
  write("src/generated/team.json", publicTeam) + "\n  " + write("netlify/lib/generated/team-server.json", { agents: serverTeam }));
