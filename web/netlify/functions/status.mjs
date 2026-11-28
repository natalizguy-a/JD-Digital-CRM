// GET /api/status -> which features are configured (never the values).
export default async () =>
  new Response(JSON.stringify({ ai: Boolean(process.env.GROQ_API_KEY), approve: Boolean(process.env.GITHUB_TOKEN) }), {
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export const config = { path: "/api/status" };
