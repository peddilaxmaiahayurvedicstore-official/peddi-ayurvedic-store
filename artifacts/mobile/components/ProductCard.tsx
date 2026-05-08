import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { Product } from "@/constants/products";
import { CATEGORY_IMAGES } from "@/constants/categoryImages";
import { useStore } from "@/contexts/StoreContext";

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  style?: object;
}

const CATEGORY_COLORS: Record<string, string> = {
  Powders: "#A8D5A2",
  "Raw Materials": "#D4A76A",
  Oils: "#FFD89E",
  "Seeds & Herbs": "#C8E6C9",
  "Health Powders": "#BBDEFB",
  "Skin Care": "#F8BBD0",
};

export default function ProductCard({ product, onPress, style }: ProductCardProps) {
  const colors = useColors();
  const { isOutOfStock, isFavorite, toggleFavorite } = useStore();
  const outOfStock = isOutOfStock(product.id);
  const fav = isFavorite(product.id);
  const categoryColor = CATEGORY_COLORS[product.category] ?? "#E8E0D4";
  const categoryImage = CATEGORY_IMAGES[product.category];

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.imageContainer}>
        <Image
          source={product.image ? { uri: product.image } : categoryImage}
          style={styles.productImage}
          resizeMode="cover"
        />
        {outOfStock && (
          <View style={styles.outOfStockBadge}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
        {/* Favourite Heart Button */}
        <TouchableOpacity
          style={[
            styles.favBtn,
            { backgroundColor: fav ? "rgba(229,57,53,0.9)" : "rgba(255,255,255,0.88)" },
          ]}
          onPress={() => toggleFavorite(product.id)}
          activeOpacity={0.8}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Feather name="heart" size={14} color={fav ? "#fff" : "#888"} />
        </TouchableOpacity>
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={[styles.quantity, { color: colors.mutedForeground }]}>
          {product.quantity}
        </Text>
        <View style={styles.footer}>
          <View style={styles.priceBlock}>
            <Text style={[styles.price, { color: colors.primary }]}>
              ₹{product.price}
            </Text>
            {product.mrp && product.mrp > product.price && (
              <Text style={[styles.mrp, { color: colors.mutedForeground }]}>
                ₹{product.mrp}
              </Text>
            )}
          </View>
          {product.mrp && product.mrp > product.price ? (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>
                {Math.round((1 - product.price / product.mrp) * 100)}% off
              </Text>
            </View>
          ) : (
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor + "CC" }]}>
              <Text style={[styles.categoryText, { color: "#3E2800" }]}>
                {product.category}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    height: 130,
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  outOfStockBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(198, 40, 40, 0.9)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  outOfStockText: {
    color: "#fff",
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  favBtn: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    padding: 12,
    gap: 4,
  },
  name: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 18,
  },
  quantity: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  priceBlock: {
    gap: 1,
  },
  price: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  mrp: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textDecorationLine: "line-through",
  },
  discountBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: "center",
  },
  discountText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    color: "#2E7D32",
  },
  categoryBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
});
