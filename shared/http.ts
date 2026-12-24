import { assistantReply } from "./ai";
import { PRODUCTS, productById } from "./catalog";
import { searchProducts, type SearchOptions } from "./search";
import type { AssistantTurn, Category } from "./types";

/** Framework-free request handlers (Web Request -> Response). Used by the Vercel functions and the tests. */

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" },
  });
const error = (status: number, code: string, message: string) => json({ error: { code, message } }, status);

const CATEGORY_IDS = new Set(["audio", "wearables", "computing", "home", "outdoor", "fitness"]);
const SORTS = new Set(["relevance", "price-asc", "price-desc", "rating"]);

export function handleProducts(req: Request): Response {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (id) {
    const p = productById.get(id);
    return p ? json({ data: p }) : error(404, "not_found", "No product with that id.");
  }
  const opts: SearchOptions = {};
  const q = url.searchParams.get("q");
  if (q) opts.query = q.slice(0, 200);
  const cat = url.searchParams.get("category");
  if (cat) {
    if (!CATEGORY_IDS.has(cat)) return error(400, "validation_error", "Unknown category.");
    opts.category = cat as Category;
  }
  for (const key of ["maxPrice", "minPrice"] as const) {
    const v = url.searchParams.get(key);
    if (v != null) {
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0) return error(400, "validation_error", `${key} must be a positive number.`);
      opts[key] = n;
    }
  }
  const sort = url.searchParams.get("sort");
  if (sort) {
    if (!SORTS.has(sort)) return error(400, "validation_error", "sort must be relevance, price-asc, price-desc or rating.");
    opts.sort = sort as SearchOptions["sort"];
  }
  const results = searchProducts(opts);
  return json({ data: results, meta: { total: results.length, catalogSize: PRODUCTS.length } });
}

export async function handleAssistant(req: Request, env: Record<string, string | undefined>, fetchImpl?: typeof fetch): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST" } });
  if (req.method !== "POST") return error(405, "method_not_allowed", "Use POST.");
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error(400, "invalid_json", "Body must be JSON.");
  }
  const b = body as { message?: unknown; history?: unknown };
  if (typeof b.message !== "string" || !b.message.trim()) return error(400, "validation_error", "message is required.");
  if (b.message.length > 500) return error(400, "validation_error", "message must be 500 characters or fewer.");
  const history: AssistantTurn[] = Array.isArray(b.history)
    ? (b.history as AssistantTurn[])
        .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.text === "string")
        .slice(-10)
        .map((h) => ({ role: h.role, text: h.text.slice(0, 1000), productIds: Array.isArray(h.productIds) ? h.productIds.filter((x) => typeof x === "string").slice(0, 5) : undefined }))
    : [];
  const reply = await assistantReply(b.message.trim(), history, env, fetchImpl);
  return json({ data: reply });
}
