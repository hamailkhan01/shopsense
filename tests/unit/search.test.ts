import { describe, expect, it } from "vitest";
import { PRODUCTS } from "../../shared/catalog";
import { parseConstraints, retrieve, searchProducts } from "../../shared/search";

describe("parseConstraints", () => {
  it("reads budgets in different phrasings", () => {
    expect(parseConstraints("earbuds under $100").maxPrice).toBe(100);
    expect(parseConstraints("budget of 250").maxPrice).toBe(250);
    expect(parseConstraints("laptop over $1k").minPrice).toBe(1000);
    expect(parseConstraints("between $50 and $120")).toMatchObject({ minPrice: 50, maxPrice: 120 });
    const around = parseConstraints("a gift around $150");
    expect(around.minPrice).toBeLessThan(150);
    expect(around.maxPrice).toBeGreaterThan(150);
  });

  it("detects categories and must-have features", () => {
    const c = parseConstraints("waterproof wireless speaker for camping");
    expect(c.categories).toEqual(expect.arrayContaining(["audio", "outdoor"]));
    expect(c.mustHave).toEqual(expect.arrayContaining(["waterproof", "wireless"]));
  });
});

describe("searchProducts", () => {
  it("filters by category and price and sorts", () => {
    const r = searchProducts({ category: "audio", maxPrice: 100, sort: "price-asc" });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((p) => p.category === "audio" && p.price <= 100)).toBe(true);
    expect(r.map((p) => p.price)).toEqual([...r.map((p) => p.price)].sort((a, b) => a - b));
  });

  it("finds products by meaning words, including synonyms", () => {
    expect(searchProducts({ query: "something for my dog" }).map((p) => p.id)).toContain("ho-03");
    expect(searchProducts({ query: "headlamp" })[0].id).toBe("ou-04");
  });

  it("returns everything with no filters", () => {
    expect(searchProducts({}).length).toBe(PRODUCTS.length);
  });
});

describe("retrieve", () => {
  it("only returns the product type the customer named", () => {
    const r = retrieve("wireless earbuds under $100", parseConstraints("wireless earbuds under $100"));
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.product.tags.includes("earbuds"))).toBe(true);
  });

  it("never breaks a budget", () => {
    const r = retrieve("headphones under $120", parseConstraints("headphones under $120"));
    expect(r.every((x) => x.product.price <= 120)).toBe(true);
  });
});

describe("catalog", () => {
  it("has unique ids and sane data", () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
    for (const p of PRODUCTS) {
      expect(p.price).toBeGreaterThan(0);
      expect(p.rating).toBeGreaterThanOrEqual(1);
      expect(p.rating).toBeLessThanOrEqual(5);
    }
  });
});
