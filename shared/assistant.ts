import { CATEGORIES, PRODUCTS, productById } from "./catalog";
import { expandQuery, parseConstraints, requiredTypes, retrieve, tokenize } from "./search";
import type { AssistantReply, AssistantTurn, Constraints, Product } from "./types";

export const STARTER_SUGGESTIONS = [
  "Wireless earbuds for running under $100",
  "A gift for a hiker around $150",
  "Compare Atlas Over-Ear 700 and Pulse Pro ANC Buds",
  "Quiet things for a small bedroom",
];

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const SMALL_TALK = /^(hi|hello|hey|salam|thanks|thank you|ok|okay|cool|great|nice)\b[!. ]*$/i;
const REFINE_CHEAPER = /\b(cheaper|less expensive|lower price|more affordable|budget option)\b/i;
const FOLLOW_UP = /^(and|what about|how about|any|also|cheaper|show me more|more)\b/i;

/** Finds catalog products named in the text (for "compare A and B"). */
export function findNamedProducts(text: string): Product[] {
  const t = text.toLowerCase();
  const textTokens = tokenize(text);
  const hits: { p: Product; at: number; len: number }[] = [];
  for (const p of PRODUCTS) {
    const name = p.name.toLowerCase();
    const at = t.indexOf(name);
    if (at >= 0) {
      hits.push({ p, at, len: 100 });
      continue;
    }
    // Partial match on the distinctive words of the name (e.g. "atlas 700", "pulse pro").
    const words = tokenize(p.name).filter((w) => w.length > 1);
    const positions = words.map((w) => textTokens.indexOf(w)).filter((i) => i >= 0);
    if (words.length >= 2 && positions.length >= 2) hits.push({ p, at: 1000 + Math.min(...positions), len: positions.length });
  }
  // One product per mention: prefer exact names, then the most matched words.
  hits.sort((a, b) => a.at - b.at || b.len - a.len);
  const out: Product[] = [];
  const usedAt = new Set<number>();
  for (const h of hits) {
    if (usedAt.has(h.at)) continue;
    usedAt.add(h.at);
    if (!out.includes(h.p)) out.push(h.p);
  }
  return out.slice(0, 3);
}

function why(p: Product, c: Constraints, query: string): string {
  const q = new Set(expandQuery(tokenize(query)));
  const matched = p.tags.filter((tag) => tag.split(" ").some((w) => q.has(w.replace(/s$/, ""))) || c.mustHave.includes(tag));
  const highlight = matched.length ? matched.slice(0, 2).join(", ") : p.tags.slice(0, 2).join(", ");
  return `${highlight}; ${p.rating}★ from ${p.reviews.toLocaleString("en-US")} reviews`;
}

function describeConstraints(c: Constraints): string {
  const parts: string[] = [];
  if (c.categories.length) parts.push(c.categories.map((id) => CATEGORIES.find((x) => x.id === id)!.label.toLowerCase()).join(" / "));
  if (c.mustHave.length) parts.push(c.mustHave.filter((t) => t !== "budget").join(", "));
  if (c.minPrice != null && c.maxPrice != null) parts.push(`${money(c.minPrice)}–${money(c.maxPrice)}`);
  else if (c.maxPrice != null) parts.push(`under ${money(c.maxPrice)}`);
  else if (c.minPrice != null) parts.push(`over ${money(c.minPrice)}`);
  return parts.filter(Boolean).join(", ");
}

function compare(products: Product[]): AssistantReply {
  const [a, b] = products;
  const keys = [...new Set([...Object.keys(a.specs), ...Object.keys(b.specs)])].slice(0, 4);
  const lines = keys.map((k) => `• ${k.replace(/_/g, " ")}: ${a.specs[k] ?? "—"} vs ${b.specs[k] ?? "—"}`);
  const cheaper = a.price <= b.price ? a : b;
  const better = a.rating >= b.rating ? a : b;
  return {
    reply:
      `${a.name} (${money(a.price)}, ${a.rating}★) vs ${b.name} (${money(b.price)}, ${b.rating}★):\n` +
      lines.join("\n") +
      `\n\n${cheaper.name} saves you ${money(Math.abs(a.price - b.price))}` +
      (better !== cheaper ? `, while ${better.name} is rated higher by customers.` : ` and is also rated higher.`),
    productIds: [a.id, b.id],
    suggestions: [`Is ${a.name} worth it?`, `Something cheaper than ${cheaper.name}`],
    constraints: { categories: [...new Set([a.category, b.category])], mustHave: [] },
    mode: "demo",
  };
}

/**
 * Rule-based shopping assistant used when no AI key is configured (and as the fallback).
 * Same retrieval step as the AI path: only products that exist in the catalog can be recommended.
 */
export function demoAssistant(message: string, history: AssistantTurn[] = []): AssistantReply {
  const text = message.trim();
  if (!text || SMALL_TALK.test(text)) {
    return {
      reply: "Hi! I'm the ShopSense assistant. Tell me what you need, your budget and how you'll use it, and I'll pick products from our catalog.",
      productIds: [],
      suggestions: STARTER_SUGGESTIONS,
      constraints: { categories: [], mustHave: [] },
      mode: "demo",
    };
  }

  if (/\b(compare|vs\.?|versus|difference between)\b/i.test(text)) {
    const named = findNamedProducts(text);
    if (named.length >= 2) return compare(named);
  }

  const lastUser = [...history].reverse().find((h) => h.role === "user");
  const lastBot = [...history].reverse().find((h) => h.role === "assistant" && h.productIds?.length);
  let c = parseConstraints(text);
  let query = text;

  const isFollowUp = FOLLOW_UP.test(text) || REFINE_CHEAPER.test(text);
  if (isFollowUp && lastUser) {
    const prev = parseConstraints(lastUser.text);
    c = {
      categories: c.categories.length ? c.categories : prev.categories,
      mustHave: [...new Set([...prev.mustHave, ...c.mustHave])],
      maxPrice: c.maxPrice ?? prev.maxPrice,
      minPrice: c.minPrice ?? prev.minPrice,
    };
    query = `${lastUser.text} ${text}`;
  }
  if (REFINE_CHEAPER.test(text) && lastBot?.productIds?.length) {
    const prices = lastBot.productIds.map((id) => productById.get(id)?.price ?? Infinity);
    c.maxPrice = Math.min(c.maxPrice ?? Infinity, Math.min(...prices) - 1);
  }

  const types = requiredTypes(query);
  let results = retrieve(query, c, 3, types);
  let note = "";
  if (!results.length && REFINE_CHEAPER.test(text) && lastBot?.productIds?.length) {
    const cheapest = lastBot.productIds.map((id) => productById.get(id)!).sort((a, b) => a.price - b.price)[0];
    return {
      reply: `${cheapest.name} at ${money(cheapest.price)} is already the cheapest option that fits what you asked for. I could look at a different type of product if you're flexible.`,
      productIds: [cheapest.id],
      suggestions: ["Show me something for the outdoors", "Budget gifts under $50"],
      constraints: c,
      mode: "demo",
    };
  }
  if (!results.length && (c.maxPrice != null || c.mustHave.length)) {
    // Be honest: nothing fits every requirement. Show the closest options and say what was relaxed.
    const relaxed: Constraints = { categories: c.categories, mustHave: [] };
    const closest = retrieve(query, relaxed, 6, types)
      .sort((a, b) => (c.maxPrice != null ? a.product.price - b.product.price : b.score - a.score))
      .slice(0, 3);
    if (closest.length) {
      note = `Nothing in our catalog matches all of that (${describeConstraints(c)}). The closest options are:`;
      results = closest;
    }
  }

  if (!results.length) {
    return {
      reply: "I couldn't find anything in our catalog for that. We stock audio, wearables, computing, smart home, outdoor and fitness gear. Could you tell me a bit more about what it's for?",
      productIds: [],
      suggestions: STARTER_SUGGESTIONS.slice(0, 3),
      constraints: c,
      mode: "demo",
    };
  }

  const picks = results.map((r) => r.product);
  const intro = note || (describeConstraints(c) ? `Here are my top picks for ${describeConstraints(c)}:` : "Here are my top picks:");
  const lines = picks.map((p, i) => `${i + 1}. ${p.name} (${money(p.price)}) — ${why(p, c, query)}`);
  const best = picks[0];
  const outro = picks.length > 1 ? `\n\nIf I had to choose one: ${best.name}.` : "";
  return {
    reply: `${intro}\n${lines.join("\n")}${outro}`,
    productIds: picks.map((p) => p.id),
    suggestions: [
      "Anything cheaper?",
      picks.length > 1 ? `Compare ${picks[0].name} and ${picks[1].name}` : `Tell me more about ${best.name}`,
      "Show me something for the outdoors",
    ],
    constraints: c,
    mode: "demo",
  };
}
