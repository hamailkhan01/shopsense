import { Platform } from "react-native";
import { demoAssistant } from "../shared/assistant";
import type { AssistantReply, AssistantTurn } from "../shared/types";

/**
 * Where the API lives. On the web build it is the same origin (/api/...).
 * On a phone (Expo Go), set EXPO_PUBLIC_API_URL to your deployed URL.
 */
const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? (Platform.OS === "web" ? "" : "");

export type ReplySource = "cloud" | "on-device";

export async function askAssistant(message: string, history: AssistantTurn[]): Promise<AssistantReply & { source: ReplySource }> {
  if (Platform.OS !== "web" && !API_BASE) {
    return { ...demoAssistant(message, history), source: "on-device" };
  }
  try {
    const res = await fetch(`${API_BASE}/api/assistant`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message, history }),
      signal: AbortSignal.timeout(25_000),
    });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.includes("application/json")) throw new Error(`API ${res.status}`);
    const body = (await res.json()) as { data: AssistantReply };
    return { ...body.data, source: "cloud" };
  } catch {
    // No API reachable (local dev, offline): the same engine runs on the device.
    return { ...demoAssistant(message, history), source: "on-device" };
  }
}
