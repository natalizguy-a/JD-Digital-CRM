// Offline tests of the Netlify Functions with fake Supabase, Groq and GitHub servers.
import assert from "node:assert";
process.env.GROQ_API_KEY = "test";
process.env.GITHUB_TOKEN = "test";
const users = { "tok-user": { id: "u1", email: "user@x.dev", role: "user" }, "tok-admin": { id: "a1", email: "admin@x.dev", role: "super_admin" } };
const commits = [];
let groqMode = "ok";
globalThis.fetch = async (url, init = {}) => {
  url = String(url);
  const auth = (init.headers?.authorization || "").replace("Bearer ", "");
  if (url.includes("/auth/v1/user")) return users[auth] ? new Response(JSON.stringify(users[auth])) : new Response("{}", { status: 401 });
  if (url.includes("/rest/v1/profiles")) return new Response(JSON.stringify(users[auth] ? [{ role: users[auth].role }] : []));
  if (url.includes("api.groq.com")) {
    const b = JSON.parse(init.body);
    if (groqMode === "retired" && b.model === "openai/gpt-oss-120b") return new Response('{"error":{"message":"decommissioned"}}', { status: 400 });
    if (!b.stream) return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ summary: "Change tip", files: [{ path: "web/src/content/copy.json", content: '{"a":1}' }, { path: "netlify.toml", content: "x" }] }) } }] }));
    return new Response(`data: {"choices":[{"delta":{"content":"hi from ${b.model}"}}]}\n\ndata: [DONE]\n`);
  }
  if (url.includes("api.github.com")) {
    if (!init.method || init.method === "GET") return new Response(JSON.stringify({ sha: "abc", content: Buffer.from('{"a":0}').toString("base64") }));
    commits.push({ url, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ commit: { sha: "c1", html_url: "https://github.com/x/commit/c1" } }));
  }
  if (url.includes("overpass")) {
    if (url.includes("overpass-api.de")) return new Response("busy", { status: 504 });
    return new Response(JSON.stringify({ elements: [{ type: "node", id: 7, tags: { name: "Fresh Pond Day Camp", "addr:street": "Huron Ave" } }, { type: "node", id: 8, tags: {} }] }));
  }
  throw new Error("unexpected fetch " + url);
};
const load = async (n) => (await import(`../netlify/functions/${n}.mjs`)).default;
const [ai, agents, propose, approve, file, find] = await Promise.all(["ai", "agents", "propose", "approve", "file", "find"].map(load));
const req = (body, token) => new Request("http://x/api/t", { method: "POST", headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });

// AI: needs sign-in
assert.equal((await ai(req({ task: "call_script", lead: { organization: "A" } }))).status, 401);
let r = await ai(req({ task: "call_script", lead: { organization: "A" } }, "tok-user"));
assert.equal(r.status, 200); assert.equal(await r.text(), "hi from openai/gpt-oss-120b");
assert.equal((await ai(req({ task: "hack", lead: {} }, "tok-user"))).status, 400);
// Agents page: super admin only
for (const fn of [agents, propose, approve, file]) assert.equal((await fn(req({}, "tok-user"))).status, 403, "normal user blocked");
r = await agents(req({ agent: "security-engineer", messages: [{ role: "user", content: "hi" }] }, "tok-admin"));
assert.equal(r.status, 200); await r.text();
// fallback
groqMode = "retired";
r = await agents(req({ agent: "orchestrator", messages: [{ role: "user", content: "hi" }] }, "tok-admin"));
assert.equal(await r.text(), "hi from llama-3.3-70b-versatile"); groqMode = "ok";
// propose: allow-list flags netlify.toml
r = await propose(req({ agent: "frontend-engineer", request: "change tip" }, "tok-admin"));
let p = await r.json();
assert.ok(p.problems.some((x) => x.includes("netlify.toml")) && p.canApprove === false);
// file: path traversal rejected
assert.equal((await file(req({ path: "../secrets.json" }, "tok-admin"))).status, 400);
assert.equal((await file(req({ path: "web/src/content/copy.json" }, "tok-admin"))).status, 200);
// approve: blocked paths, invalid JSON, then a good commit with sha
assert.equal((await approve(req({ files: [{ path: "netlify.toml", content: "x" }] }, "tok-admin"))).status, 400);
assert.equal((await approve(req({ files: [{ path: "web/public/_redirects", content: "x" }] }, "tok-admin"))).status, 400);
assert.equal((await approve(req({ files: [{ path: "web/src/content/copy.json", content: "{bad" }] }, "tok-admin"))).status, 400);
r = await approve(req({ summary: "Change tip", files: [{ path: "web/src/content/copy.json", content: '{"a":1}' }] }, "tok-admin"));
assert.equal(r.status, 200);
assert.equal(commits.length, 1); assert.equal(commits[0].body.sha, "abc"); assert.equal(commits[0].body.branch, "main");
assert.ok(commits[0].body.message.includes("approved by admin@x.dev"));
// find: signed-in only, mirror fallback, mapping, bad input
assert.equal((await find(req({ town: "Cambridge", category: "camps" }))).status, 401);
r = await find(req({ town: "Cambridge", category: "camps" }, "tok-user"));
p = await r.json();
assert.equal(r.status, 200); assert.equal(p.results.length, 1); assert.equal(p.results[0].osm_id, "node/7"); assert.equal(p.results[0].segment, "camp");
assert.equal((await find(req({ town: "Nowhere", category: "camps" }, "tok-user"))).status, 400);
// missing key
delete process.env.GROQ_API_KEY;
assert.equal((await ai(req({ task: "call_script", lead: { organization: "A" } }, "tok-user"))).status, 503);
console.log("All function tests passed.");
