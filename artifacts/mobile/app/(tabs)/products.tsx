import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import ProductCard from "@/components/ProductCard";
import { CATEGORIES, ProductCategory } from "@/constants/products";
import { useStore } from "@/contexts/StoreContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

type FilterOption = ProductCategory | "All" | "Favourites";

export default function ProductsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { products, favoriteIds } = useStore();
  const params = useLocalSearchParams<{ search?: string }>();
  const [search, setSearch] = useState(params.search ?? "");
  const [activeCategory, setActiveCategory] = useState<FilterOption>("All");

  useEffect(() => {
    if (params.search) {
      setSearch(params.search);
    }
  }, [params.search]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        search.trim() === "" ||
        p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        activeCategory === "All"
          ? true
          : activeCategory === "Favourites"
          ? favoriteIds.has(p.id)
          : p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, activeCategory, favoriteIds]);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const favCount = favoriteIds.size;

  const allFilters: FilterOption[] = ["All", "Favourites", ...CATEGORIES];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Sticky Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 12, backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>
          Our Products
        </Text>

        {/* Search */}
        <View style={[styles.searchBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search products..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {allFilters.map((cat) => {
            const isActive = activeCategory === cat;
            const isFavFilter = cat === "Favourites";
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: isActive
                      ? isFavFilter
                        ? "#E53935"
                        : colors.primary
                      : colors.secondary,
                    borderColor: isActive
                      ? isFavFilter
                        ? "#E53935"
                        : colors.primary
                      : colors.border,
                  },
                ]}
                onPress={() => setActiveCategory(cat)}
              >
                {isFavFilter && (
                  <Feather
                    name="heart"
                    size={12}
                    color={isActive ? "#fff" : "#E53935"}
                  />
                )}
                <Text
                  style={[
                    styles.categoryChipText,
                    {
                      color: isActive
                        ? "#fff"
                        : isFavFilter
                        ? "#E53935"
                        : colors.secondaryForeground,
                    },
                  ]}
                >
                  {cat}
                  {isFavFilter && favCount > 0 ? ` (${favCount})` : ""}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Product Grid */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.grid,
          { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 },
        ]}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            style={{ width: CARD_WIDTH }}
            onPress={() =>
              router.push({
                pathname: "/product/[id]",
                params: { id: item.id },
              })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            {activeCategory === "Favourites" ? (
              <>
                <Feather name="heart" size={48} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No favourites yet
                </Text>
                <Text style={[styles.emptySubText, { color: colors.mutedForeground }]}>
                  Tap the heart icon on any product to save it here
                </Text>
              </>
            ) : (
              <>
                <Feather name="package" size={48} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No products found
                </Text>
              </>
            )}
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  categories: {
    gap: 8,
    paddingBottom: 4,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  grid: {
    padding: 16,
    gap: 12,
  },
  row: {
    gap: 12,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptySubText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
