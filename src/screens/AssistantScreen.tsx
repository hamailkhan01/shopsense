import { useEffect, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { STARTER_SUGGESTIONS } from "../../shared/assistant";
import { productById } from "../../shared/catalog";
import type { AssistantTurn, Product } from "../../shared/types";
import { askAssistant, type ReplySource } from "../client";
import { Chip, ProductThumb, Stars, money } from "../components/ui";
import { colors } from "../theme";

export type ChatMessage = AssistantTurn & { id: number; suggestions?: string[]; source?: ReplySource; mode?: string };

export function AssistantScreen({
  messages,
  setMessages,
  onOpen,
  onAdd,
}: {
  messages: ChatMessage[];
  setMessages: (fn: (m: ChatMessage[]) => ChatMessage[]) => void;
  onOpen: (p: Product) => void;
  onAdd: (p: Product) => void;
}) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  }, [messages.length, busy]);

  const send = async (text: string) => {
    const msg = text.trim();
    if (!msg || busy) return;
    setInput("");
    const history: AssistantTurn[] = messages.map(({ role, text: t, productIds }) => ({ role, text: t, productIds }));
    setMessages((m) => [...m, { id: Date.now(), role: "user", text: msg }]);
    setBusy(true);
    const r = await askAssistant(msg, history);
    setMessages((m) => [...m, { id: Date.now() + 1, role: "assistant", text: r.reply, productIds: r.productIds, suggestions: r.suggestions, source: r.source, mode: r.mode }]);
    setBusy(false);
  };

  const last = messages[messages.length - 1];
  const suggestions = last?.role === "assistant" ? last.suggestions ?? [] : messages.length === 0 ? STARTER_SUGGESTIONS : [];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, gap: 12 }} testID="chat-scroll">
        {messages.length === 0 && (
          <View style={s.intro}>
            <Text style={s.introTitle}>Your personal shopping assistant</Text>
            <Text style={s.introText}>
              Describe what you need in your own words. I search the catalog, respect your budget and only recommend products we actually stock.
            </Text>
          </View>
        )}
        {messages.map((m) =>
          m.role === "user" ? (
            <View key={m.id} style={[s.bubble, s.user]} testID="msg-user">
              <Text style={{ color: "#fff", fontSize: 15 }}>{m.text}</Text>
            </View>
          ) : (
            <View key={m.id} style={{ gap: 8 }}>
              <View style={[s.bubble, s.bot]} testID="msg-bot">
                <Text style={s.botText}>{m.text}</Text>
                <Text style={s.meta}>{m.source === "cloud" ? (m.mode === "demo" ? "API · rule-based demo" : `API · ${m.mode}`) : "on-device · rule-based demo"}</Text>
              </View>
              {(m.productIds ?? []).map((id) => {
                const p = productById.get(id);
                if (!p) return null;
                return (
                  <Pressable key={id} style={s.pcard} onPress={() => onOpen(p)} testID={`rec-${id}`} accessibilityRole="button">
                    <ProductThumb product={p} size={48} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.pname}>{p.name}</Text>
                      <Stars rating={p.rating} reviews={p.reviews} />
                    </View>
                    <View style={{ alignItems: "flex-end", gap: 6 }}>
                      <Text style={s.pprice}>{money(p.price)}</Text>
                      <Pressable onPress={() => onAdd(p)} style={s.add} accessibilityRole="button" accessibilityLabel={`Add ${p.name} to cart`} testID={`rec-add-${id}`}>
                        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>Add</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ),
        )}
        {busy && (
          <View style={[s.bubble, s.bot, { flexDirection: "row", alignItems: "center", gap: 8 }]}>
            <ActivityIndicator color={colors.brand} />
            <Text style={s.botText}>Searching the catalog…</Text>
          </View>
        )}
      </ScrollView>
      {suggestions.length > 0 && !busy && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8 }} style={{ flexGrow: 0 }}>
          {suggestions.map((q) => (
            <Chip key={q} label={q} onPress={() => send(q)} />
          ))}
        </ScrollView>
      )}
      <View style={s.inputRow}>
        <TextInput
          testID="chat-input"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => send(input)}
          placeholder="e.g. a gift for a runner under $100"
          placeholderTextColor={colors.muted}
          style={s.input}
          returnKeyType="send"
          maxLength={500}
          accessibilityLabel="Message the assistant"
        />
        <Pressable testID="chat-send" onPress={() => send(input)} style={[s.send, (!input.trim() || busy) && { opacity: 0.5 }]} disabled={!input.trim() || busy} accessibilityRole="button" accessibilityLabel="Send">
          <Text style={{ color: "#fff", fontWeight: "800" }}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  intro: { backgroundColor: colors.brandSoft, borderRadius: 16, padding: 16, gap: 6 },
  introTitle: { fontSize: 17, fontWeight: "800", color: colors.ink },
  introText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  bubble: { maxWidth: "88%", borderRadius: 16, padding: 12 },
  user: { alignSelf: "flex-end", backgroundColor: colors.brand, borderBottomRightRadius: 4 },
  bot: { alignSelf: "flex-start", backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line, borderBottomLeftRadius: 4 },
  botText: { fontSize: 15, color: colors.ink, lineHeight: 21 },
  meta: { fontSize: 11, color: colors.muted, marginTop: 6 },
  pcard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#fff", borderRadius: 14, padding: 10, borderWidth: 1, borderColor: colors.line, maxWidth: "92%" },
  pname: { fontSize: 14, fontWeight: "700", color: colors.ink },
  pprice: { fontSize: 15, fontWeight: "800", color: colors.ink },
  add: { backgroundColor: colors.brand, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 8 },
  inputRow: { flexDirection: "row", gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: "#fff" },
  input: { flex: 1, backgroundColor: colors.bg, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, color: colors.ink },
  send: { backgroundColor: colors.brand, borderRadius: 12, paddingHorizontal: 16, justifyContent: "center" },
});
