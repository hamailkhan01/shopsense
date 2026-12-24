import { Pressable, StyleSheet, Text, View, type PressableProps, type ViewStyle } from "react-native";
import { CATEGORIES } from "../../shared/catalog";
import type { Product } from "../../shared/types";
import { CATEGORY_TINT, colors } from "../theme";

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;

export function Button({ title, variant = "primary", style, small, ...rest }: PressableProps & { title: string; variant?: "primary" | "ghost"; style?: ViewStyle; small?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        variant === "primary" ? s.btnPrimary : s.btnGhost,
        pressed && { opacity: 0.85 },
        rest.disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <Text style={[s.btnText, small && { fontSize: 13 }, variant === "primary" ? { color: "#fff" } : { color: colors.brandDark }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, testID }: { label: string; active?: boolean; onPress?: () => void; testID?: string }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && { color: "#fff" }]}>{label}</Text>
    </Pressable>
  );
}

export function ProductThumb({ product, size = 64 }: { product: Product; size?: number }) {
  const icon = CATEGORIES.find((c) => c.id === product.category)?.icon ?? "🛍️";
  return (
    <View style={[s.thumb, { width: size, height: size, backgroundColor: CATEGORY_TINT[product.category] }]}>
      <Text style={{ fontSize: size * 0.45 }}>{icon}</Text>
    </View>
  );
}

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <Text style={s.stars}>
      ★ {rating.toFixed(1)}
      {reviews != null ? <Text style={{ color: colors.muted }}> ({reviews.toLocaleString("en-US")})</Text> : null}
    </Text>
  );
}

const s = StyleSheet.create({
  btn: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  btnPrimary: { backgroundColor: colors.brand },
  btnGhost: { backgroundColor: colors.brandSoft },
  btnText: { fontWeight: "700", fontSize: 15 },
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, backgroundColor: "#fff", borderWidth: 1, borderColor: colors.line, marginRight: 8 },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 13, color: colors.text, fontWeight: "600" },
  thumb: { borderRadius: 14, alignItems: "center", justifyContent: "center" },
  stars: { fontSize: 12, color: colors.warn, fontWeight: "700" },
});
