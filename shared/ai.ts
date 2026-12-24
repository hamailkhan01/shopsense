import { productById } from "./catalog";
import { demoAssistant } from "./assistant";
import { parseConstraints, retrieve } from "./search";
import type { AssistantReply, AssistantTurn } from "./types";

type Env = Record<string, string | undefined>;

export function aiMode(env: Env): "anthropic" | "openai" | "demo" {
  const pref = env.AI_PROVIDER?.toLowerCase();
  if (pref === "openai" && env.OPENAI_API_KEY) return "openai";
  if (pref === "anthropic" && env.ANTHROPIC_API_KEY) return "anthropic";
  if (env.ANTHROPIC_API_KEY) return "anthropic";
  if (env.OPENAI_API_KEY) return "openai";
  return "demo";
}

const SYSTEM = `You are the shopping assistant for ShopSense, an online store.
Recommend ONLY products from the CANDIDATES list (by id). Never invent products, prices or specs.
If nothing fits, say so honestly and suggest how the customer could adjust the request.
Reply with JSON only: {"reply": string (max 90 words, plain text, may use numbered lines), "productIds": string[] (0-3 ids from CANDIDATES, best first), "suggestions": string[] (2-3 short follow-up questions the customer might ask)}`;

/**
 * Retrieval-augmented recommendation: retrieve candidates from the catalog, let the model choose and explain,
 * then validate its answer. Any failure falls back to the rule-based assistant, so the shopper always gets a reply.
 */
export async function assistantReply(message: string, history: AssistantTurn[], env: Env, fetchImpl: typeof fetch = fetch): Promise<AssistantReply> {
  const mode = aiMode(env);
  const fallback = demoAssistant(message, history);
  if (mode === "demo") return fallback;

  const c = parseConstraints(message);
  const candidates = retrieve(`${history.filter((h) => h.role === "user").slice(-1)[0]?.text ?? ""} ${message}`, { categories: [], mustHave: [] }, 10)
    .map((r) => r.product)
    .filter((p, i, arr) => arr.indexOf(p) === i);
  for (const id of fallback.productIds) {
    const p = productById.get(id);
    if (p && !candidates.includes(p)) candidates.push(p);
  }
  const context = candidates
    .map((p) => `- id=${p.id} | ${p.name} by ${p.brand} | $${p.price} | ${p.rating}★ (${p.reviews} reviews) | stock ${p.stock} | tags: ${p.tags.join(", ")} | ${p.description}`)
    .join("\n");
  const convo = history.slice(-6).map((h) => `${h.role === "user" ? "Customer" : "Assistant"}: ${h.text}`).join("\n");
  const user = `CANDIDATES:\n${context || "(none)"}\n\nCONVERSATION SO FAR:\n${convo || "(none)"}\n\nCUSTOMER: ${message}`;

  try {
    const raw =
      mode === "anthropic"
        ? await callAnthropic(SYSTEM, user, env, fetchImpl)
        : await callOpenAI(SYSTEM, user, env, fetchImpl);
    const json = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    const ids: string[] = Array.isArray(json.productIds) ? json.productIds.filter((id: unknown) => typeof id === "string" && candidates.some((p) => p.id === id)).slice(0, 3) : [];
    if (typeof json.reply !== "string" || !json.reply.trim()) throw new Error("empty reply");
    return {
      reply: json.reply.trim().slice(0, 900),
      productIds: ids,
      suggestions: Array.isArray(json.suggestions) ? json.suggestions.filter((s: unknown) => typeof s === "string").slice(0, 3) : fallback.suggestions,
      constraints: c,
      mode,
    };
  } catch {
    return fallback;
  }
}

async function callAnthropic(system: string, user: string, env: Env, f: typeof fetch): Promise<string> {
  const res = await f("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: env.ANTHROPIC_MODEL || "claude-haiku-5-5", max_tokens: 600, system, messages: [{ role: "user", content: user }] }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`anthropic ${res.status}`);
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  return data.content?.find((b) => b.type === "text")?.text ?? "";
}

async function callOpenAI(system: string, user: string, env: Env, f: typeof fetch): Promise<string> {
  const res = await f("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${env.OPENAI_API_KEY}` },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`openai ${res.status}`);
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? "";
}
