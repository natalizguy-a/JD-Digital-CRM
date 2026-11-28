// POST /api/agents  { agent, messages }  (super_admin only)
// Chat with one agent from .claude/agents, answering with its own instructions, skills, knowledge and model tier.
import TEAM from "../lib/generated/team-server.json" with { type: "json" };
import { cleanMessages, streamChat, modelFor, json } from "../lib/groq.mjs";
import { guard } from "../lib/auth.mjs";

export default async (req) => {
  const { body, error } = await guard(req, { superAdmin: true, limit: 60 });
  if (error) return error;
  const agent = TEAM.agents[body.agent];
  if (!agent) return json(400, { error: "Unknown agent." });
  const messages = cleanMessages(body.messages);
  if (!messages) return json(400, { error: "Send at least one message." });
  return streamChat({ model: modelFor(agent.model), system: agent.system, messages });
};

export const config = { path: "/api/agents" };
