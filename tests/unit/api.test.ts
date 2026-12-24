import { describe, expect, it, vi } from "vitest";
import { assistantReply } from "../../shared/ai";
import { handleAssistant, handleProducts } from "../../shared/http";

const post = (body: unknown) => new Request("http://x/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });

describe("GET /api/products", () => {
  it("searches with filters", async () => {
    const res = handleProducts(new Request("http://x/api/products?q=speaker&maxPrice=100"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.every((p: { price: number }) => p.price <= 100)).toBe(true);
    expect(body.meta.total).toBe(body.data.length);
  });

  it("returns one product by id, 404 for unknown", async () => {
    expect((await handleProducts(new Request("http://x/api/products?id=au-01")).json()).data.name).toBe("Pulse Air Buds");
    expect(handleProducts(new Request("http://x/api/products?id=nope")).status).toBe(404);
  });

  it("rejects bad input with a clear error", async () => {
    expect(handleProducts(new Request("http://x/api/products?category=cars")).status).toBe(400);
    expect(handleProducts(new Request("http://x/api/products?maxPrice=-5")).status).toBe(400);
    expect(handleProducts(new Request("http://x/api/products?sort=random")).status).toBe(400);
  });
});

describe("POST /api/assistant", () => {
  it("answers in demo mode with no AI key", async () => {
    const res = await handleAssistant(post({ message: "yoga mat" }), {});
    expect(res.status).toBe(200);
    const { data } = await res.json();
    expect(data.mode).toBe("demo");
    expect(data.productIds).toContain("fi-02");
  });

  it("validates the request", async () => {
    expect((await handleAssistant(post({}), {})).status).toBe(400);
    expect((await handleAssistant(post({ message: "x".repeat(501) }), {})).status).toBe(400);
    expect((await handleAssistant(post("not json"), {})).status).toBe(400);
    expect((await handleAssistant(new Request("http://x/api/assistant"), {})).status).toBe(405);
  });
});

describe("AI mode (mocked provider)", () => {
  const env = { ANTHROPIC_API_KEY: "test" };
  const reply = (text: string) => vi.fn(async () => new Response(JSON.stringify({ content: [{ type: "text", text }] }), { status: 200 }));

  it("keeps only product ids that really exist among the candidates", async () => {
    const f = reply(JSON.stringify({ reply: "Try these.", productIds: ["au-01", "made-up-99"], suggestions: ["Cheaper?"] }));
    const r = await assistantReply("wireless earbuds for running", [], env, f as unknown as typeof fetch);
    expect(r.mode).toBe("anthropic");
    expect(r.productIds).toEqual(["au-01"]);
    expect(f).toHaveBeenCalledOnce();
  });

  it("falls back to the rule-based assistant if the provider fails", async () => {
    const f = vi.fn(async () => new Response("down", { status: 503 }));
    const r = await assistantReply("yoga mat", [], env, f as unknown as typeof fetch);
    expect(r.mode).toBe("demo");
    expect(r.productIds).toContain("fi-02");
  });

  it("falls back if the provider returns something that isn't JSON", async () => {
    const r = await assistantReply("yoga mat", [], env, reply("Sure! I recommend the mat.") as unknown as typeof fetch);
    expect(r.mode).toBe("demo");
  });
});
