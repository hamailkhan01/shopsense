import { StatusBar } from "expo-status-bar";
import { useCallback, useRef, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { PRODUCTS } from "./shared/catalog";
import type { Product } from "./shared/types";
import { ProductSheet } from "./src/components/ProductSheet";
import { AssistantScreen, type ChatMessage } from "./src/screens/AssistantScreen";
import { CartScreen, cartTotals, type Cart } from "./src/screens/CartScreen";
import { ShopScreen } from "./src/screens/ShopScreen";
import { colors } from "./src/theme";

type Tab = "shop" | "assistant" | "cart";
const REPO_URL = "https://github.com/hamailkhan01/shopsense";

function ShopSenseApp() {
  const [tab, setTab] = useState<Tab>("shop");
  const [cart, setCart] = useState<Cart>({});
  const [open, setOpen] = useState<Product | null>(null);
  const [messages, setMessagesState] = useState<ChatMessage[]>([]);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setMessages = useCallback((fn: (m: ChatMessage[]) => ChatMessage[]) => setMessagesState(fn), []);
  const add = useCallback((p: Product) => {
    setCart((c) => ({ ...c, [p.id]: Math.min((c[p.id] ?? 0) + 1, p.stock) }));
    setToast(`Added ${p.name}`);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1800);
  }, []);
  const setQty = useCallback((id: string, qty: number) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  }, []);
  const count = cartTotals(cart).count;

  return (
    <SafeAreaView style={s.app} edges={["top", "bottom"]}>
      <View style={s.header}>
        <Text style={s.logo}>
          Shop<Text style={{ color: colors.brand }}>Sense</Text>
        </Text>
        <Text style={s.headerSub}>{tab === "shop" ? `${PRODUCTS.length} products` : tab === "assistant" ? "AI shopping assistant" : "Your cart"}</Text>
      </View>
      <View style={{ flex: 1 }}>
        {tab === "shop" && <ShopScreen onOpen={setOpen} onAdd={add} />}
        {tab === "assistant" && <AssistantScreen messages={messages} setMessages={setMessages} onOpen={setOpen} onAdd={add} />}
        {tab === "cart" && <CartScreen cart={cart} setQty={setQty} clear={() => setCart({})} onShop={() => setTab("shop")} />}
      </View>
      {!!toast && (
        <View style={s.toast} pointerEvents="none" testID="toast">
          <Text style={{ color: "#fff", fontWeight: "600" }}>{toast}</Text>
        </View>
      )}
      <View style={s.tabs} accessibilityRole="tablist">
        {(
          [
            ["shop", "🛍️", "Shop"],
            ["assistant", "✨", "Assistant"],
            ["cart", "🛒", "Cart"],
          ] as const
        ).map(([id, icon, label]) => (
          <Pressable key={id} testID={`tab-${id}`} onPress={() => setTab(id)} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} accessibilityLabel={label}>
            <Text style={{ fontSize: 20 }}>{icon}</Text>
            <Text style={[s.tabLabel, tab === id && { color: colors.brand }]}>{label}</Text>
            {id === "cart" && count > 0 && (
              <View style={s.badge} testID="cart-badge">
                <Text style={s.badgeText}>{count}</Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>
      <ProductSheet product={open} onClose={() => setOpen(null)} onAdd={add} />
      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

/** On a wide browser window, show the app inside a phone frame next to a short project description. */
export default function App() {
  const { width } = useWindowDimensions();
  const wide = Platform.OS === "web" && width >= 960;
  if (!wide) {
    return (
      <SafeAreaProvider>
        <ShopSenseApp />
      </SafeAreaProvider>
    );
  }
  return (
    <SafeAreaProvider>
      <View style={s.desk}>
        <View style={s.pitch}>
          <Text style={s.pill}>React Native · Expo · AI assistant</Text>
          <Text style={s.h1}>
            A mobile store with a shopping assistant that <Text style={{ color: colors.brand }}>only recommends what you stock</Text>
          </Text>
          <Text style={s.lead}>
            ShopSense is a cross-platform app (iOS, Android and web from one codebase). Customers describe what they need, and the assistant searches the catalog, respects budget and product type, compares items and admits when nothing fits.
          </Text>
          {[
            "Retrieval over the product catalog (BM25) before any answer",
            "Budget, category and feature understanding, plus follow-ups like \"anything cheaper?\"",
            "Optional Claude or OpenAI mode, validated so it can't invent products",
            "Cart with stock limits, free-shipping threshold and demo checkout",
            "Serverless API (/api/products, /api/assistant) with tests and CI",
          ].map((f) => (
            <Text key={f} style={s.feature}>
              ✓ {f}
            </Text>
          ))}
          <Text style={s.small}>
            This is a portfolio demo with a fictional store. Try the Assistant tab on the phone. ·{" "}
            <Text style={{ color: colors.brand, fontWeight: "700" }} onPress={() => Linking.openURL(REPO_URL)}>
              View the code
            </Text>
          </Text>
        </View>
        <View style={s.phone}>
          <View style={s.screen}>
            <ShopSenseApp />
          </View>
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, backgroundColor: colors.bg },
  logo: { fontSize: 24, fontWeight: "900", color: colors.ink, letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: colors.muted },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: "#fff", paddingVertical: 6 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 4 },
  tabLabel: { fontSize: 12, fontWeight: "600", color: colors.muted, marginTop: 2 },
  badge: { position: "absolute", top: 0, right: "32%", backgroundColor: colors.brand, borderRadius: 999, minWidth: 18, height: 18, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  toast: { position: "absolute", bottom: 80, alignSelf: "center", backgroundColor: colors.ink, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999 },
  desk: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 64, padding: 32, backgroundColor: "#FBF6F2" },
  pitch: { maxWidth: 520, gap: 14 },
  pill: { alignSelf: "flex-start", backgroundColor: colors.brandSoft, color: colors.brandDark, fontWeight: "700", fontSize: 13, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, overflow: "hidden" },
  h1: { fontSize: 38, lineHeight: 46, fontWeight: "900", color: colors.ink, letterSpacing: -0.8 },
  lead: { fontSize: 17, lineHeight: 26, color: colors.text },
  feature: { fontSize: 15, color: colors.text },
  small: { fontSize: 13, color: colors.muted, marginTop: 8 },
  phone: { width: 400, height: 820, maxHeight: "94%", borderRadius: 48, backgroundColor: "#111827", padding: 12, shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 30, shadowOffset: { width: 0, height: 20 } },
  screen: { flex: 1, borderRadius: 38, overflow: "hidden", backgroundColor: colors.bg },
});
