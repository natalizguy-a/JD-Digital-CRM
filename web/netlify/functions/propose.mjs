// POST /api/propose  { agent, request }  (super_admin only)
// The agent returns a JSON change plan: { summary, files: [{ path, content }] } limited to the allow-list.
// Nothing is committed here: the page shows a diff and only /api/approve commits.
import TEAM from "../lib/generated/team-server.json" with { type: "json" };
import { completeJson, modelFor, json } from "../lib/groq.mjs";
import { guard } from "../lib/auth.mjs";
import { ALLOWED_PREFIXES, checkPath, getFile, MAX_BYTES } from "../lib/github.mjs";

export default async (req) => {
  const { body, error } = await guard(req, { superAdmin: true, limit: 20 });
  if (error) return error;
  const agent = TEAM.agents[body.agent];
  const request = typeof body.request === "string" ? body.request.trim().slice(0, 3000) : "";
  if (!agent || !request) return json(400, { error: "Choose an agent and describe the change." });

  // Give the agent the current text of the file most likely to change (if the token is set and a path was named).
  let current = "";
  const target = typeof body.path === "string" ? body.path : "web/src/content/copy.json";
  if (process.env.GITHUB_TOKEN && !checkPath(target)) {
    try { current = (await getFile(target)).content.slice(0, 12000); } catch { /* ignore */ }
  }

  const system = `${agent.system.split("## Your skills")[0].slice(0, 6000)}

## Proposing a change to the live app
Return ONLY JSON: {"summary": "one or two sentences", "files": [{"path": "...", "content": "the COMPLETE new file content"}]}.
Allowed folders: ${ALLOWED_PREFIXES.join(", ")} (only .md .json .html .css .txt .svg; max 2 files; each under ${MAX_BYTES / 1024} KB).
The app's editable texts (headlines, empty states, tips) live in web/src/content/copy.json: keep its keys and JSON valid.
${current ? `Current content of ${target}:\n${current}` : ""}`;

  let plan;
  try {
    plan = await completeJson({ model: modelFor(agent.model), system, user: request, max_tokens: 4000 });
  } catch (e) {
    return json(e.status === 429 ? 429 : 502, { error: e.message });
  }
  const files = (Array.isArray(plan.files) ? plan.files : []).slice(0, 2).map((f) => ({
    path: String(f?.path || ""), content: typeof f?.content === "string" ? f.content : JSON.stringify(f?.content ?? "", null, 2),
  }));
  const problems = files.map((f) => checkPath(f.path) || (Buffer.byteLength(f.content) > MAX_BYTES ? `${f.path} is too large.` : null)).filter(Boolean);
  for (const f of files) {
    if (f.path.endsWith(".json")) {
      try { f.content = JSON.stringify(JSON.parse(f.content), null, 2) + "\n"; } // same format as the repo, so the diff shows only real changes
      catch { problems.push(`${f.path} is not valid JSON.`); }
    }
  }
  if (!files.length) problems.push("The agent didn't propose any file changes. Try describing the change more concretely.");
  return json(200, { summary: String(plan.summary || ""), files, problems, canApprove: Boolean(process.env.GITHUB_TOKEN) && !problems.length });
};

export const config = { path: "/api/propose" };
