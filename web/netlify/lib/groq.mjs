// Shared helpers for the Netlify Functions. The Groq API key lives only in the GROQ_API_KEY env var.
// Groq exposes an OpenAI-compatible Chat Completions API: https://api.groq.com/openai/v1/chat/completions
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// Free-tier models on Groq (console.groq.com/docs/models). If one is retired or rate-limited, the next one is tried.
const LARGE = () => process.env.MODEL_LARGE || "openai/gpt-oss-120b";
const SMALL = () => process.env.MODEL_SMALL || "openai/gpt-oss-20b";
const FALLBACKS = ["openai/gpt-oss-120b", "llama-3.3-70b-versatile", "openai/gpt-oss-20b", "llama-3.1-8b-instant"];
export const modelFor = (tier) => (tier === "haiku" ? SMALL() : LARGE());
const chain = (first) => [first, ...FALLBACKS.filter((m) => m !== first)];

export const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export function cleanMessages(list) {
  if (!Array.isArray(list)) return null;
  const msgs = list
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;
  return msgs;
}

async function callOnce({ model, messages, stream, max_tokens, response_format }) {
  const extra = model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {};
  return fetch(GROQ_URL, {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GROQ_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model, messages, stream, max_tokens, temperature: 0.4, ...extra, ...(response_format ? { response_format } : {}) }),
  });
}

// Tries the requested model, then the fallbacks when a model is retired (400/404) or rate-limited (429/413).
async function callGroq({ model, messages, stream, max_tokens = 1400, response_format }) {
  let res;
  for (const m of chain(model)) {
    res = await callOnce({ model: m, messages, stream, max_tokens, response_format });
    if (res.ok || ![400, 404, 413, 429].includes(res.status)) break;
  }
  if (!res.ok) {
    let detail = "";
    try { detail = (await res.json()).error?.message || ""; } catch {}
    const err = new Error(
      res.status === 429 ? "The free Groq limit was reached for the moment. Wait about a minute and try again." :
      res.status === 401 ? "The GROQ_API_KEY in Netlify isn't valid. Create a new key at console.groq.com and update it." :
      `The AI service returned an error (${res.status}). ${detail}`.trim()
    );
    err.status = res.status;
    throw err;
  }
  return res;
}

export async function completeJson({ model, system, user, max_tokens = 900 }) {
  const res = await callGroq({ model, stream: false, max_tokens, response_format: { type: "json_object" },
    messages: [{ role: "system", content: system }, { role: "user", content: user }] });
  const data = await res.json();
  return JSON.parse(data.choices?.[0]?.message?.content || "{}");
}

// Streams plain text to the browser. Falls back to the small model once if the large one is rate-limited.
export function streamChat({ model, system, messages, prefix = "" }) {
  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      const send = (t) => controller.enqueue(enc.encode(t));
      try {
        if (prefix) send(prefix);
        const res = await callGroq({ model, stream: true, messages: [{ role: "system", content: system }, ...messages] });
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, i).trim();
            buf = buf.slice(i + 1);
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (payload === "[DONE]") continue;
            try {
              const t = JSON.parse(payload).choices?.[0]?.delta?.content;
              if (t) send(t);
            } catch {}
          }
        }
      } catch (e) {
        send(`\n\n⚠️ ${e.message}`);
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
