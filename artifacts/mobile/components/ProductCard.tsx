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

const CATEGORY_ICONS: Record<string, string> = {
  Powders: "wind",
  "Raw Materials": "package",
  Oils: "droplet",
  "Seeds & Herbs": "feather",
  "Health Powders": "activity",
  "Skin Care": "star",
};

export default function ProductCard({ product, onPress, style }: ProductCardProps) {
  const colors = useColors();
  const { isOutOfStock } = useStore();
  const outOfStock = isOutOfStock(product.id);
  const categoryColor = CATEGORY_COLORS[product.category] ?? "#E8E0D4";
  const categoryIcon = (CATEGORY_ICONS[product.category] ?? "box") as any;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.imageContainer, { backgroundColor: categoryColor + "55" }]}>
        {product.image ? (
          <Image
            source={{ uri: product.image }}
            style={styles.productImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.placeholderIcon, { backgroundColor: categoryColor + "88" }]}>
            <Feather name={categoryIcon} size={28} color="#5D4037" />
          </View>
        )}
        {outOfStock && (
          <View style={styles.outOfStockBadge}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={[styles.quantity, { color: colors.mutedForeground }]}>
          {product.quantity}
        </Text>
        <View style={styles.footer}>
          <Text style={[styles.price, { color: colors.primary }]}>
            ₹{product.price}
          </Text>
          <View style={[styles.categoryBadge, { backgroundColor: categoryColor + "88" }]}>
            <Text style={[styles.categoryText, { color: "#3E2800" }]}>
              {product.category}
            </Text>
          </View>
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
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  placeholderIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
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
  price: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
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
