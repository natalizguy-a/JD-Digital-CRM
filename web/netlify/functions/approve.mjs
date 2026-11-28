// POST /api/approve  { summary, files: [{ path, content }] }  (super_admin only)
// Commits the approved files to main with the GitHub contents API; Netlify then redeploys the live app.
import { json } from "../lib/groq.mjs";
import { guard } from "../lib/auth.mjs";
import { checkPath, putFile, MAX_BYTES } from "../lib/github.mjs";

export default async (req) => {
  const { caller, body, error } = await guard(req, { superAdmin: true, needAi: false, limit: 10 });
  if (error) return error;
  if (!process.env.GITHUB_TOKEN) return json(503, { error: "Approve is off: add GITHUB_TOKEN (fine-grained, this repo, Contents read/write) in Netlify.", code: "no_github" });
  const files = Array.isArray(body.files) ? body.files.slice(0, 2) : [];
  if (!files.length) return json(400, { error: "Nothing to commit." });
  for (const f of files) {
    const problem = checkPath(f?.path) || (typeof f.content !== "string" ? "Missing content." : Buffer.byteLength(f.content) > MAX_BYTES ? "File too large." : null);
    if (problem) return json(400, { error: problem });
    if (f.path.endsWith(".json")) { try { JSON.parse(f.content); } catch { return json(400, { error: `${f.path} is not valid JSON.` }); } }
  }
  const summary = String(body.summary || "Change approved in the Agents page").replace(/\s+/g, " ").slice(0, 120);
  try {
    const results = [];
    for (const f of files) results.push(await putFile(f.path, f.content, `Agents page: ${summary} (approved by ${caller.email})`));
    return json(200, { ok: true, results });
  } catch (e) {
    return json(502, { error: e.message });
  }
};

export const config = { path: "/api/approve" };
