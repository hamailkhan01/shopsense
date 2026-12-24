import { CATEGORIES, PRODUCTS } from "./catalog";
import type { Category, Constraints, Product } from "./types";

const STOP = new Set(
  "a an the and or for to of in on with my me i im i'm need want looking look some any something good best that is are it its can you show find get buy under below over above less more than cheap cheaper around about please which what who should would like".split(
    " ",
  ),
);

/** Words customers use, mapped to the words our catalog uses. */
const SYNONYMS: Record<string, string[]> = {
  hiker: ["hiking"], hike: ["hiking"], hikes: ["hiking"], trek: ["hiking"], trekking: ["hiking"],
  runner: ["running"], run: ["running"], jogging: ["running"], marathon: ["running"],
  flight: ["travel"], plane: ["travel"], trip: ["travel"], commuting: ["commute"],
  cat: ["pet"], dog: ["pet"], puppy: ["pet"], kitten: ["pet"],
  anc: ["noise", "cancelling"], canceling: ["cancelling"],
  rain: ["waterproof"], swim: ["waterproof"], swimming: ["waterproof"],
  student: ["students"], study: ["students"], college: ["students"],
  podcast: ["studio"], mixing: ["studio"], coding: ["programming"], developer: ["programming"],
  sleep: ["sleep", "bedroom"], allergy: ["allergies"],
};

/** Product types: if the customer names one, only products of that type qualify. */
const TYPES: Record<string, string[]> = {
  earbud: ["earbuds"], headphone: ["headphones", "earbuds"], speaker: ["speaker"],
  watch: ["smartwatch"], smartwatch: ["smartwatch"], tracker: ["fitness tracker"],
  laptop: ["laptop"], keyboard: ["keyboard"], mouse: ["mouse"], monitor: ["monitor"], ssd: ["ssd"],
  bulb: ["smart bulb"], doorbell: ["doorbell"], camera: ["camera"], purifier: ["air purifier"], vacuum: ["robot vacuum"],
  tent: ["tent"], stove: ["stove"], jacket: ["jacket"], headlamp: ["headlamp"], backpack: ["backpack"],
  dumbbell: ["weights"], weight: ["weights"], mat: ["mat"], rope: ["jump rope"], trainer: ["indoor training"],
};

export function expandQuery(tokens: string[]): string[] {
  return [...new Set(tokens.flatMap((t) => [t, ...(SYNONYMS[t] ?? [])]))];
}

export function requiredTypes(text: string): string[] {
  const toks = tokenize(text);
  return [...new Set(toks.flatMap((t) => TYPES[t] ?? []))];
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9$ -]/g, " ")
    .split(/[\s-]+/)
    .map((t) => (t.length > 3 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t))
    .filter((t) => t && !STOP.has(t) && !t.startsWith("$"));
}

function docText(p: Product) {
  return `${p.name} ${p.brand} ${p.category} ${p.tags.join(" ")} ${p.tags.join(" ")} ${p.description}`;
}

/** BM25 index over the catalog: retrieval step for the assistant (RAG over products). */
class Bm25 {
  private docs: { id: string; tf: Map<string, number>; len: number }[];
  private df = new Map<string, number>();
  private avgLen: number;
  constructor(products: Product[]) {
    this.docs = products.map((p) => {
      const toks = tokenize(docText(p));
      const tf = new Map<string, number>();
      for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
      for (const t of tf.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
      return { id: p.id, tf, len: toks.length };
    });
    this.avgLen = this.docs.reduce((s, d) => s + d.len, 0) / this.docs.length;
  }
  score(query: string[]): Map<string, number> {
    const N = this.docs.length;
    const out = new Map<string, number>();
    for (const d of this.docs) {
      let s = 0;
      for (const q of query) {
        const f = d.tf.get(q);
        if (!f) continue;
        const idf = Math.log(1 + (N - (this.df.get(q) ?? 0) + 0.5) / ((this.df.get(q) ?? 0) + 0.5));
        s += (idf * f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.len / this.avgLen)));
      }
      if (s > 0) out.set(d.id, s);
    }
    return out;
  }
}

const index = new Bm25(PRODUCTS);

const CATEGORY_WORDS: Record<Category, string[]> = {
  audio: ["audio", "headphone", "headphones", "earbud", "earbuds", "speaker", "music", "sound"],
  wearables: ["watch", "smartwatch", "tracker", "band", "wearable", "wearables"],
  computing: ["laptop", "keyboard", "mouse", "monitor", "ssd", "computer", "computing", "storage"],
  home: ["home", "bulb", "doorbell", "camera", "purifier", "vacuum", "smart home"],
  outdoor: ["tent", "camping", "camp", "stove", "jacket", "headlamp", "backpack", "outdoor", "hike", "hiking", "hiker", "hikers", "trek", "trekking"],
  fitness: ["fitness", "gym", "dumbbell", "dumbbells", "yoga", "weights", "trainer", "workout", "massage"],
};

/** Extracts budget and category hints from a free-text request. */
export function parseConstraints(text: string): Constraints {
  const t = text.toLowerCase();
  const c: Constraints = { categories: [], mustHave: [] };
  const num = String.raw`\$?\s*(\d+(?:[.,]\d+)?)\s*(k)?`;
  const toNum = (v: string, k?: string) => Number(v.replace(",", "")) * (k ? 1000 : 1);
  const between = t.match(new RegExp(String.raw`between\s+${num}\s+(?:and|-|to)\s+${num}`));
  if (between) {
    c.minPrice = toNum(between[1], between[2]);
    c.maxPrice = toNum(between[3], between[4]);
  } else {
    const around = t.match(new RegExp(String.raw`(?:around|about|roughly|approximately|~)\s*${num}`));
    if (around) {
      const v = toNum(around[1], around[2]);
      c.minPrice = Math.round(v * 0.65);
      c.maxPrice = Math.round(v * 1.3);
    }
    const max = t.match(new RegExp(String.raw`(?:under|below|less than|max(?:imum)?|up to|budget(?: of| is)?|no more than|<)\s*${num}`));
    if (max && !around) c.maxPrice = toNum(max[1], max[2]);
    const min = t.match(new RegExp(String.raw`(?:over|above|more than|at least|>)\s*${num}`));
    if (min && !around) c.minPrice = toNum(min[1], min[2]);
  }
  for (const cat of CATEGORIES) {
    if (CATEGORY_WORDS[cat.id].some((w) => new RegExp(`\\b${w}\\b`).test(t))) c.categories.push(cat.id);
  }
  for (const tag of ["waterproof", "wireless", "noise cancelling", "lightweight", "long battery", "gps", "ergonomic", "quiet", "budget", "portable"]) {
    const words = tag.split(" ");
    if (words.every((w) => t.includes(w.slice(0, Math.max(4, w.length - 2))))) c.mustHave.push(tag);
  }
  return c;
}

export interface SearchOptions {
  query?: string;
  category?: Category;
  maxPrice?: number;
  minPrice?: number;
  sort?: "relevance" | "price-asc" | "price-desc" | "rating";
  limit?: number;
}

export function searchProducts(opts: SearchOptions): Product[] {
  const q = expandQuery(tokenize(opts.query ?? ""));
  const scores = q.length ? index.score(q) : null;
  let list = PRODUCTS.filter((p) => {
    if (opts.category && p.category !== opts.category) return false;
    if (opts.maxPrice != null && p.price > opts.maxPrice) return false;
    if (opts.minPrice != null && p.price < opts.minPrice) return false;
    if (scores && !scores.has(p.id)) return false;
    return true;
  });
  const sort = opts.sort ?? (scores ? "relevance" : "rating");
  list = [...list].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    return (scores!.get(b.id) ?? 0) - (scores!.get(a.id) ?? 0) || b.rating - a.rating;
  });
  return opts.limit ? list.slice(0, opts.limit) : list;
}

/** Ranks products for the assistant: relevance + small rating bonus, honouring hard constraints. */
export function retrieve(query: string, c: Constraints, k = 6, types: string[] = requiredTypes(query)): { product: Product; score: number }[] {
  const q = expandQuery(tokenize(query));
  const scores = index.score(q);
  return PRODUCTS.filter((p) => {
    if (types.length && !types.some((ty) => p.tags.includes(ty))) return false;
    if (c.maxPrice != null && p.price > c.maxPrice) return false;
    if (c.minPrice != null && p.price < c.minPrice) return false;
    if (c.categories.length && !c.categories.includes(p.category)) return false;
    if (c.mustHave.some((tag) => !p.tags.includes(tag) && tag !== "budget")) return false;
    return true;
  })
    .map((product) => ({ product, score: (scores.get(product.id) ?? 0) + product.rating * 0.15 + (c.categories.includes(product.category) ? 0.5 : 0) }))
    .filter((r) => r.score > 0.9 || (c.categories.length > 0 && c.categories.includes(r.product.category)))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
