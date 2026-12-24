import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { productById } from "../../shared/catalog";
import { Button, ProductThumb, money } from "../components/ui";
import { colors } from "../theme";

export type Cart = Record<string, number>;
export const FREE_SHIPPING_FROM = 75;
export const SHIPPING_FEE = 6;

export function cartTotals(cart: Cart) {
  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ product: productById.get(id)!, qty }))
    .filter((l) => l.product && l.qty > 0);
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return { lines, subtotal, shipping, total: subtotal + shipping, count: lines.reduce((s, l) => s + l.qty, 0) };
}

export function CartScreen({ cart, setQty, clear, onShop }: { cart: Cart; setQty: (id: string, qty: number) => void; clear: () => void; onShop: () => void }) {
  const [order, setOrder] = useState<{ number: string; total: number } | null>(null);
  const t = cartTotals(cart);

  if (order) {
    return (
      <View style={s.center} testID="order-confirmed">
        <Text style={{ fontSize: 44 }}>✅</Text>
        <Text style={s.title}>Order placed</Text>
        <Text style={s.muted}>
          Order {order.number} · {money(order.total)}
        </Text>
        <Text style={[s.muted, { textAlign: "center", marginTop: 8 }]}>This is a demo store, so no payment was taken and nothing will ship.</Text>
        <Button title="Keep shopping" onPress={() => { setOrder(null); onShop(); }} style={{ marginTop: 16, alignSelf: "stretch" }} />
      </View>
    );
  }

  if (!t.lines.length) {
    return (
      <View style={s.center}>
        <Text style={{ fontSize: 44 }}>🛒</Text>
        <Text style={s.title}>Your cart is empty</Text>
        <Text style={s.muted}>Browse the shop or ask the assistant for ideas.</Text>
        <Button title="Start shopping" onPress={onShop} style={{ marginTop: 16, alignSelf: "stretch" }} />
      </View>
    );
  }

  const left = FREE_SHIPPING_FROM - t.subtotal;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        {left > 0 && (
          <View style={s.banner}>
            <Text style={{ color: colors.brandDark, fontWeight: "600" }}>Add {money(left)} more for free shipping</Text>
          </View>
        )}
        {t.lines.map(({ product: p, qty }) => (
          <View key={p.id} style={s.line} testID={`cart-line-${p.id}`}>
            <ProductThumb product={p} size={52} />
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{p.name}</Text>
              <Text style={s.muted}>{money(p.price)} each</Text>
            </View>
            <View style={s.qty}>
              <Pressable onPress={() => setQty(p.id, qty - 1)} style={s.qbtn} accessibilityRole="button" accessibilityLabel={`Decrease ${p.name}`}>
                <Text style={s.qtxt}>−</Text>
              </Pressable>
              <Text style={s.qnum} testID={`qty-${p.id}`}>
                {qty}
              </Text>
              <Pressable onPress={() => setQty(p.id, qty + 1)} style={s.qbtn} accessibilityRole="button" accessibilityLabel={`Increase ${p.name}`} disabled={qty >= p.stock}>
                <Text style={s.qtxt}>+</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={s.summary}>
        <Row label="Subtotal" value={money(t.subtotal)} />
        <Row label="Shipping" value={t.shipping ? money(t.shipping) : "Free"} />
        <Row label="Total" value={money(t.total)} bold testID="cart-total" />
        <Button
          title={`Checkout · ${money(t.total)}`}
          testID="checkout"
          onPress={() => {
            setOrder({ number: `SS-${Math.floor(100000 + Math.random() * 900000)}`, total: t.total });
            clear();
          }}
          style={{ marginTop: 10 }}
        />
      </View>
    </View>
  );
}

function Row({ label, value, bold, testID }: { label: string; value: string; bold?: boolean; testID?: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
      <Text style={[s.muted, bold && { color: colors.ink, fontWeight: "800", fontSize: 16 }]}>{label}</Text>
      <Text testID={testID} style={[{ color: colors.ink }, bold && { fontWeight: "800", fontSize: 16 }]}>
        {value}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 6 },
  title: { fontSize: 20, fontWeight: "800", color: colors.ink },
  muted: { color: colors.muted, fontSize: 14 },
  banner: { backgroundColor: colors.brandSoft, padding: 12, borderRadius: 12 },
  line: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#fff", padding: 12, borderRadius: 14, borderWidth: 1, borderColor: colors.line },
  name: { fontSize: 15, fontWeight: "700", color: colors.ink },
  qty: { flexDirection: "row", alignItems: "center", gap: 6 },
  qbtn: { width: 30, height: 30, borderRadius: 8, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line },
  qtxt: { fontSize: 18, fontWeight: "700", color: colors.ink },
  qnum: { minWidth: 20, textAlign: "center", fontWeight: "700", color: colors.ink },
  summary: { padding: 16, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: "#fff" },
});
