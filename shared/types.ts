export type Category = "audio" | "wearables" | "computing" | "home" | "outdoor" | "fitness";

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  rating: number;
  reviews: number;
  stock: number;
  tags: string[];
  description: string;
  specs: Record<string, string>;
}

export interface Constraints {
  maxPrice?: number;
  minPrice?: number;
  categories: Category[];
  mustHave: string[];
}

export interface AssistantTurn {
  role: "user" | "assistant";
  text: string;
  productIds?: string[];
}

export interface AssistantReply {
  reply: string;
  productIds: string[];
  suggestions: string[];
  constraints: Constraints;
  mode: "demo" | "anthropic" | "openai";
}
