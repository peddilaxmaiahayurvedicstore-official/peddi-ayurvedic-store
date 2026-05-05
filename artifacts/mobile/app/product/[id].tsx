import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CATEGORY_IMAGES } from "@/constants/categoryImages";
import { useStore } from "@/contexts/StoreContext";
import { useColors } from "@/hooks/useColors";

const WHATSAPP_BASE = "https://wa.me/9182329834";

const CATEGORY_COLORS: Record<string, string> = {
  Powders: "#A8D5A2",
  "Raw Materials": "#D4A76A",
  Oils: "#FFD89E",
  "Seeds & Herbs": "#C8E6C9",
  "Health Powders": "#BBDEFB",
  "Skin Care": "#F8BBD0",
};

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { products, isOutOfStock } = useStore();

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>
          Product not found
        </Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.primary }]}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const outOfStock = isOutOfStock(product.id);
  const categoryColor = CATEGORY_COLORS[product.category] ?? "#E8E0D4";
  const categoryImage = CATEGORY_IMAGES[product.category];

  const handleOrder = () => {
    const msg = `Hello! I would like to order:\n\n*${product.name}* (${product.quantity})\nPrice: ₹${product.price}\n\nPlease confirm availability.`;
    Linking.openURL(`${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`);
  };

  const handleConsult = () => {
    const msg = `Hello! I have a query about *${product.name}*. Can you please help?`;
    Linking.openURL(`${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `🌿 *${product.name}* (${product.quantity}) — ₹${product.price}\n\n${product.description}\n\nOrder from Peddi Laxmaiah Ayurvedic Store:\nhttps://wa.me/9182329834`,
        title: product.name,
      });
    } catch {}
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom + 16;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Back + Share row */}
        <View style={[styles.topRow, { paddingTop: topPadding + 8 }]}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.back()}
          >
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleShare}
          >
            <Feather name="share-2" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Image Hero */}
        <View style={[styles.imageHero, { backgroundColor: categoryColor + "55" }]}>
          <Image
            source={product.image ? { uri: product.image } : categoryImage}
            style={styles.productImage}
            resizeMode="cover"
          />
          {outOfStock && (
            <View style={styles.outOfStockOverlay}>
              <Text style={styles.outOfStockText}>Out of Stock</Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.productHeader}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <Text style={styles.categoryText}>{product.category}</Text>
            </View>
            <Text style={[styles.productName, { color: colors.foreground }]}>
              {product.name}
            </Text>
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: colors.primary }]}>
                ₹{product.price}
              </Text>
              <Text style={[styles.quantity, { color: colors.mutedForeground }]}>
                {product.quantity}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              About This Product
            </Text>
            <Text style={[styles.description, { color: colors.mutedForeground }]}>
              {product.description}
            </Text>
          </View>

          <View style={[styles.benefitsCard, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>
              Key Benefits
            </Text>
            {product.benefits.map((b, i) => (
              <View key={i} style={styles.benefitRow}>
                <Feather name="check-circle" size={16} color={colors.primary} />
                <Text style={[styles.benefitText, { color: colors.foreground }]}>{b}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.deliveryNote, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Feather name="truck" size={16} color={colors.mutedForeground} />
            <Text style={[styles.deliveryText, { color: colors.mutedForeground }]}>
              Home delivery available. Book Rapido or any delivery app from your side. Pay via PhonePe or at store.
            </Text>
          </View>

          {/* Share inline button */}
          <TouchableOpacity
            style={[styles.shareRow, { borderColor: colors.border, backgroundColor: colors.card }]}
            onPress={handleShare}
          >
            <Feather name="share-2" size={16} color={colors.primary} />
            <Text style={[styles.shareText, { color: colors.primary }]}>
              Share this product with friends & family
            </Text>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Fixed CTA */}
      <View style={[styles.fixedCta, { paddingBottom: bottomPadding, backgroundColor: colors.card, borderTopColor: colors.border }]}>
        {outOfStock ? (
          <View style={[styles.outOfStockCta, { backgroundColor: colors.muted }]}>
            <Feather name="x-circle" size={18} color={colors.mutedForeground} />
            <Text style={[styles.outOfStockCtaText, { color: colors.mutedForeground }]}>
              Currently Out of Stock — Check Back Soon
            </Text>
          </View>
        ) : (
          <View style={styles.ctaRow}>
            <TouchableOpacity
              style={[styles.consultBtn, { borderColor: colors.primary }]}
              onPress={handleConsult}
            >
              <Feather name="help-circle" size={18} color={colors.primary} />
              <Text style={[styles.consultBtnText, { color: colors.primary }]}>Ask</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.orderBtn, { backgroundColor: "#25D366" }]}
              onPress={handleOrder}
            >
              <Feather name="message-circle" size={20} color="#fff" />
              <Text style={styles.orderBtnText}>Order on WhatsApp</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  backLink: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  imageHero: {
    height: 260,
    position: "relative",
    overflow: "hidden",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  outOfStockText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    backgroundColor: "rgba(198,40,40,0.9)",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  content: { padding: 20, gap: 16 },
  productHeader: { gap: 8 },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#3E2800" },
  productName: { fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 30 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  price: { fontSize: 28, fontFamily: "Inter_700Bold" },
  quantity: { fontSize: 15, fontFamily: "Inter_400Regular" },
  divider: { height: 1 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  description: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  benefitsCard: {
    padding: 16,
    borderRadius: 14,
    gap: 10,
  },
  benefitRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  benefitText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  deliveryNote: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  deliveryText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  shareRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  shareText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  fixedCta: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  ctaRow: { flexDirection: "row", gap: 12 },
  consultBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 2,
  },
  consultBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  orderBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  orderBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  outOfStockCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
  },
  outOfStockCtaText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
