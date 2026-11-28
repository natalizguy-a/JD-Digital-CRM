// POST /api/ai  { task, lead, activities? }  (any signed-in user)
// Writes a call script, first email, proposal outline or next best action for one lead. Streams plain text.
import { streamChat, modelFor, json } from "../lib/groq.mjs";
import { guard } from "../lib/auth.mjs";

const BASE = `You are the sales assistant inside JD Digital Marketing's CRM. JD Digital Marketing (Cambridge, MA) offers Google Ads, Meta lead generation, social media management, SEO and marketing analytics. Offers: quick marketing audit (1 week); interim marketing manager (monthly); paid-acquisition sprint (6 weeks); enrollment campaign for camps / after-care / private schools (6–8 weeks before the deadline); local visibility package (Google Business Profile, reviews, local ads); analytics & dashboard setup.
Rules: use ONLY the facts in the lead data; if something is unknown, write [placeholder] for Natalie to fill. Never invent results, prices, names or statistics. Be specific, short and human. Answer in the language of the lead notes if they are in Hebrew, otherwise English. Use Markdown.`;

const TASKS = {
  call_script: "Write a 60–90 second phone call script: permission-based opener with the reason for calling, 2 discovery questions, one specific observation from the lead data, the smallest yes to ask for (audit or 15-minute call), and 3 short objection answers (no budget / we have someone / send info).",
  first_email: "Write a first cold email (under 120 words) to the decision-maker: subject line, one specific observation, one idea, a soft ask for a 15-minute call. End with the CAN-SPAM footer: 'Natalie, JD Digital Marketing · [business postal address] · Reply \"no thanks\" and I won't follow up.'",
  linkedin_note: "Write a LinkedIn connection note under 280 characters, personal and specific, no pitch in the first line.",
  proposal: "Write a one-page proposal outline: the problem we saw, a 3-step plan, deliverables with dates (relative weeks), proof placeholder [similar result], price placeholder [from rate card], start date, next step. Choose the best offer for this segment.",
  next_action: "Act as a funnel coach. Given the stage, score, activities and next step, say the single next best action, when to do it, the channel, and a one-line message. Then list what would move this lead to the next stage.",
};

export default async (req) => {
  const { caller, body, error } = await guard(req, { limit: 40 });
  if (error) return error;
  const task = TASKS[body.task];
  if (!task) return json(400, { error: "Unknown task." });
  if (!body.lead || typeof body.lead !== "object") return json(400, { error: "Lead data is required." });
  const lead = JSON.stringify(body.lead).slice(0, 4000);
  const acts = JSON.stringify((body.activities || []).slice(0, 10)).slice(0, 3000);
  return streamChat({
    model: modelFor(body.task === "linkedin_note" ? "haiku" : "sonnet"),
    system: BASE,
    messages: [{ role: "user", content: `${task}\n\nLead data:\n${lead}\n\nRecent activities:\n${acts}\n\n(Requested by ${caller.email})` }],
  });
};

export const config = { path: "/api/ai" };
