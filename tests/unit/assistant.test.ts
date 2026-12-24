import { describe, expect, it } from "vitest";
import { demoAssistant, findNamedProducts } from "../../shared/assistant";
import { productById } from "../../shared/catalog";
import type { AssistantTurn } from "../../shared/types";

const ids = (r: { productIds: string[] }) => r.productIds;

describe("demo assistant", () => {
  it("greets and offers starter questions", () => {
    const r = demoAssistant("hi");
    expect(r.productIds).toEqual([]);
    expect(r.suggestions.length).toBeGreaterThan(0);
  });

  it("recommends in-budget products of the requested type", () => {
    const r = demoAssistant("wireless earbuds for running under $100");
    expect(ids(r)).toContain("au-01");
    for (const id of ids(r)) expect(productById.get(id)!.price).toBeLessThanOrEqual(100);
  });

  it("handles 'anything cheaper?' using the conversation", () => {
    const first = demoAssistant("noise cancelling headphones");
    const history: AssistantTurn[] = [
      { role: "user", text: "noise cancelling headphones" },
      { role: "assistant", text: first.reply, productIds: first.productIds },
    ];
    const next = demoAssistant("Anything cheaper?", history);
    const prevMin = Math.min(...first.productIds.map((id) => productById.get(id)!.price));
    expect(next.productIds.length).toBeGreaterThan(0);
    // Either strictly cheaper picks, or an honest "this is already the cheapest" answer.
    const cheaper = next.productIds.every((id) => productById.get(id)!.price < prevMin);
    expect(cheaper || /already the cheapest/.test(next.reply)).toBe(true);
  });

  it("is honest when nothing fits the budget", () => {
    const r = demoAssistant("waterproof speaker under $20");
    expect(r.reply).toMatch(/Nothing in our catalog matches/);
    expect(ids(r)).toContain("au-05");
  });

  it("compares two named products", () => {
    const r = demoAssistant("Compare Atlas Over-Ear 700 and Pulse Pro ANC Buds");
    expect(ids(r)).toEqual(["au-03", "au-02"]);
    expect(r.reply).toMatch(/saves you \$80/);
  });

  it("understands 'around $X' and customer words like hiker", () => {
    const r = demoAssistant("A gift for a hiker around $150");
    expect(ids(r).length).toBeGreaterThan(0);
    for (const id of ids(r)) expect(productById.get(id)!.category).toBe("outdoor");
  });

  it("says so when the catalog has nothing relevant", () => {
    const r = demoAssistant("a new car tyre");
    expect(ids(r)).toEqual([]);
    expect(r.reply).toMatch(/couldn't find/);
  });

  it("finds products mentioned by partial name", () => {
    expect(findNamedProducts("is the atlas 700 better than pulse pro?").map((p) => p.id)).toEqual(["au-03", "au-02"]);
  });
});
