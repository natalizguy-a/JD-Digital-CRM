// POST /api/file  { path }  (super_admin only) -> current content of an allow-listed file on main, for the diff view.
import { json } from "../lib/groq.mjs";
import { guard } from "../lib/auth.mjs";
import { checkPath, getFile } from "../lib/github.mjs";

export default async (req) => {
  const { body, error } = await guard(req, { superAdmin: true, needAi: false, limit: 60 });
  if (error) return error;
  const problem = checkPath(body.path);
  if (problem) return json(400, { error: problem });
  if (!process.env.GITHUB_TOKEN) return json(200, { content: null, note: "GITHUB_TOKEN not set: showing the proposal without a diff." });
  try { return json(200, { content: (await getFile(body.path)).content }); }
  catch (e) { return json(502, { error: e.message }); }
};

export const config = { path: "/api/file" };
