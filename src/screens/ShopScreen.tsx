import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { CATEGORIES } from "../../shared/catalog";
import { searchProducts, type SearchOptions } from "../../shared/search";
import type { Category, Product } from "../../shared/types";
import { Chip, ProductThumb, Stars, money } from "../components/ui";
import { colors } from "../theme";

const SORTS: { id: NonNullable<SearchOptions["sort"]>; label: string }[] = [
  { id: "rating", label: "Top rated" },
  { id: "price-asc", label: "Price ↑" },
  { id: "price-desc", label: "Price ↓" },
];

export function ShopScreen({ onOpen, onAdd }: { onOpen: (p: Product) => void; onAdd: (p: Product) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | undefined>();
  const [sort, setSort] = useState<NonNullable<SearchOptions["sort"]> | undefined>();

  const results = useMemo(
    () => searchProducts({ query, category, sort: sort ?? (query.trim() ? "relevance" : "rating") }),
    [query, category, sort],
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={s.searchWrap}>
        <TextInput
          testID="search-input"
          value={query}
          onChangeText={setQuery}
          placeholder="Search products, e.g. waterproof speaker"
          placeholderTextColor={colors.muted}
          style={s.search}
          returnKeyType="search"
          accessibilityLabel="Search products"
        />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
          <Chip label="All" active={!category} onPress={() => setCategory(undefined)} testID="cat-all" />
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={`${c.icon} ${c.label}`} active={category === c.id} onPress={() => setCategory(category === c.id ? undefined : c.id)} testID={`cat-${c.id}`} />
          ))}
        </ScrollView>
        <View style={s.sortRow}>
          <Text style={s.count} testID="result-count">
            {results.length} {results.length === 1 ? "product" : "products"}
          </Text>
          <View style={{ flexDirection: "row" }}>
            {SORTS.map((o) => (
              <Pressable key={o.id} onPress={() => setSort(sort === o.id ? undefined : o.id)} style={s.sortBtn} accessibilityRole="button">
                <Text style={[s.sortText, sort === o.id && { color: colors.brand }]}>{o.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
      <FlatList
        data={results}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 12 }}
        ListEmptyComponent={<Text style={s.empty}>No products match. Try another word or ask the assistant.</Text>}
        renderItem={({ item }) => (
          <Pressable testID={`product-${item.id}`} style={s.card} onPress={() => onOpen(item)} accessibilityRole="button" accessibilityLabel={item.name}>
            <ProductThumb product={item} size={56} />
            <Text style={s.brand}>{item.brand}</Text>
            <Text style={s.name} numberOfLines={2}>
              {item.name}
            </Text>
            <Stars rating={item.rating} reviews={item.reviews} />
            <View style={s.priceRow}>
              <Text style={s.price}>{money(item.price)}</Text>
              <Pressable testID={`add-${item.id}`} onPress={() => onAdd(item)} style={s.addBtn} accessibilityRole="button" accessibilityLabel={`Add ${item.name} to cart`}>
                <Text style={s.addText}>+</Text>
              </Pressable>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  searchWrap: { paddingHorizontal: 16, paddingTop: 12 },
  search: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, color: colors.ink },
  chips: { paddingHorizontal: 16, paddingVertical: 12 },
  sortRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingBottom: 8 },
  count: { color: colors.muted, fontSize: 13 },
  sortBtn: { marginLeft: 12 },
  sortText: { fontSize: 13, color: colors.text, fontWeight: "600" },
  card: { flex: 1, backgroundColor: colors.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: colors.line, gap: 4 },
  brand: { fontSize: 11, color: colors.muted, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 6 },
  name: { fontSize: 14, fontWeight: "700", color: colors.ink, minHeight: 36 },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
  price: { fontSize: 16, fontWeight: "800", color: colors.ink },
  addBtn: { backgroundColor: colors.brand, width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  addText: { color: "#fff", fontSize: 20, fontWeight: "700", lineHeight: 22 },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40 },
});
