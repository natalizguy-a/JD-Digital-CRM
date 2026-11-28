# Groq API notes

OpenAI-compatible: POST https://api.groq.com/openai/v1/chat/completions, Bearer GROQ_API_KEY, stream: true (SSE `data:` lines, `[DONE]`). Free tier has per-minute and per-day limits; handle 429 with a friendly message and a fallback model.

Source: https://console.groq.com/docs (read 2026-11-27).
