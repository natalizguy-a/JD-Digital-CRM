// GitHub contents API helpers for the Agents page. GITHUB_TOKEN: fine-grained, this repo only, Contents read/write.
export const REPO = () => process.env.GITHUB_REPO || "natalizguy-a/JD-Digital-CRM";
const API = "https://api.github.com";

// Paths the agents may change from the live app (enforced on the server).
export const ALLOWED_PREFIXES = ["web/src/content/", "web/public/", "docs/", "knowledge/"];
export const BLOCKED = ["web/public/_headers", "web/public/_redirects", "web/public/sw.js"];
const EXT = /\.(md|json|html|css|txt|svg)$/i;
export const MAX_BYTES = 100 * 1024;

export function checkPath(path) {
  if (typeof path !== "string" || !path || path.length > 200) return "Missing or too long path.";
  if (path.includes("..") || path.startsWith("/") || path.includes("\\") || /[^A-Za-z0-9._\-/]/.test(path)) return "Invalid path.";
  if (BLOCKED.includes(path)) return `${path} can't be changed from the Agents page.`;
  if (!ALLOWED_PREFIXES.some((p) => path.startsWith(p))) return `${path}: only these folders can be changed: ${ALLOWED_PREFIXES.join(", ")}`;
  if (!EXT.test(path)) return `${path}: only .md, .json, .html, .css, .txt and .svg files can be changed.`;
  return null;
}

const headers = () => ({
  authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  accept: "application/vnd.github+json",
  "x-github-api-version": "2022-11-28",
  "user-agent": "jd-digital-crm-agent-console",
});

export async function getFile(path) {
  const res = await fetch(`${API}/repos/${REPO()}/contents/${path}?ref=main`, { headers: headers() });
  if (res.status === 404) return { sha: null, content: "" };
  if (!res.ok) throw new Error(`GitHub read failed (${res.status}).`);
  const data = await res.json();
  return { sha: data.sha, content: Buffer.from(data.content || "", "base64").toString("utf8") };
}

export async function putFile(path, content, message) {
  const { sha } = await getFile(path);
  const res = await fetch(`${API}/repos/${REPO()}/contents/${path}`, {
    method: "PUT",
    headers: { ...headers(), "content-type": "application/json" },
    body: JSON.stringify({ message, content: Buffer.from(content, "utf8").toString("base64"), branch: "main", ...(sha ? { sha } : {}) }),
  });
  if (!res.ok) {
    let msg = "";
    try { msg = (await res.json()).message || ""; } catch {}
    throw new Error(`GitHub commit failed for ${path} (${res.status}). ${msg}`.trim());
  }
  const data = await res.json();
  return { path, commit: data.commit?.sha, url: data.commit?.html_url };
}
