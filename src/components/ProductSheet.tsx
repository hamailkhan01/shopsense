import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Product } from "../../shared/types";
import { colors } from "../theme";
import { Button, ProductThumb, Stars, money } from "./ui";

export function ProductSheet({ product, onClose, onAdd }: { product: Product | null; onClose: () => void; onAdd: (p: Product) => void }) {
  return (
    <Modal visible={!!product} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Close" />
      {product && (
        <View style={s.sheet} testID="product-sheet">
          <View style={s.handle} />
          <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 8 }}>
            <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
              <ProductThumb product={product} size={76} />
              <View style={{ flex: 1 }}>
                <Text style={s.brand}>{product.brand}</Text>
                <Text style={s.name}>{product.name}</Text>
                <Stars rating={product.rating} reviews={product.reviews} />
              </View>
            </View>
            <Text style={s.desc}>{product.description}</Text>
            <View style={s.specs}>
              {Object.entries(product.specs).map(([k, v]) => (
                <View key={k} style={s.specRow}>
                  <Text style={s.specKey}>{k.replace(/_/g, " ")}</Text>
                  <Text style={s.specVal}>{v}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {product.tags.map((t) => (
                <Text key={t} style={s.tag}>
                  {t}
                </Text>
              ))}
            </View>
            <Text style={[s.stock, product.stock < 10 && { color: colors.warn }]}>{product.stock < 10 ? `Only ${product.stock} left` : "In stock"}</Text>
          </ScrollView>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 8 }}>
            <Text style={s.price}>{money(product.price)}</Text>
            <Button title="Add to cart" testID="sheet-add" style={{ flex: 1 }} onPress={() => { onAdd(product); onClose(); }} />
          </View>
        </View>
      )}
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(17,24,39,0.45)" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: "80%", width: "100%", maxWidth: 480, alignSelf: "center" },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.line, alignSelf: "center", marginBottom: 12 },
  brand: { fontSize: 12, color: colors.muted, textTransform: "uppercase", letterSpacing: 0.5 },
  name: { fontSize: 20, fontWeight: "800", color: colors.ink },
  desc: { fontSize: 15, color: colors.text, lineHeight: 22 },
  specs: { backgroundColor: colors.bg, borderRadius: 12, padding: 12, gap: 6 },
  specRow: { flexDirection: "row", justifyContent: "space-between" },
  specKey: { color: colors.muted, fontSize: 13 },
  specVal: { color: colors.ink, fontSize: 13, fontWeight: "600" },
  tag: { fontSize: 12, color: colors.brandDark, backgroundColor: colors.brandSoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  stock: { fontSize: 13, color: colors.good, fontWeight: "600" },
  price: { fontSize: 24, fontWeight: "800", color: colors.ink },
});
