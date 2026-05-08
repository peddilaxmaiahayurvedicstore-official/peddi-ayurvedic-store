import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CATEGORY_IMAGES } from "@/constants/categoryImages";
import { useStore } from "@/contexts/StoreContext";
import { useUser } from "@/contexts/UserContext";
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

type TabType = "details" | "explore" | "reviews";

function ExpandableRow({
  title,
  expanded,
  onToggle,
  children,
  colors,
}: {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  colors: any;
}) {
  return (
    <View style={[xStyles.expandSection, { borderColor: colors.border }]}>
      <TouchableOpacity style={xStyles.expandHeader} onPress={onToggle} activeOpacity={0.7}>
        <Text style={[xStyles.expandTitle, { color: colors.foreground }]}>{title}</Text>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.mutedForeground}
        />
      </TouchableOpacity>
      {expanded && <View style={xStyles.expandBody}>{children}</View>}
    </View>
  );
}

function RatingDistribution({ reviews, averageRating, colors }: { reviews: any[]; averageRating: number; colors: any }) {
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, pct };
  });

  return (
    <View style={[xStyles.distCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={xStyles.distRow}>
        <View style={xStyles.distAvgBlock}>
          <Text style={[xStyles.distAvgNum, { color: colors.foreground }]}>
            {averageRating.toFixed(1)}
          </Text>
          <View style={xStyles.distStars}>
            {Array.from({ length: 5 }, (_, i) => (
              <Text key={i} style={{ fontSize: 13, color: i < Math.round(averageRating) ? "#F5A623" : colors.border }}>
                ★
              </Text>
            ))}
          </View>
          <Text style={[xStyles.distSubLabel, { color: colors.mutedForeground }]}>out of 5</Text>
          <Text style={[xStyles.distSubLabel, { color: colors.mutedForeground }]}>
            {reviews.length} ratings
          </Text>
        </View>
        <View style={xStyles.distBarsBlock}>
          {ratingCounts.map(({ star, pct }) => (
            <View key={star} style={xStyles.distBarRow}>
              <Text style={[xStyles.distBarLabel, { color: colors.mutedForeground }]}>{star}★</Text>
              <View style={[xStyles.distBarTrack, { backgroundColor: colors.border }]}>
                <View
                  style={[xStyles.distBarFill, { width: pct > 0 ? `${pct}%` : 2, backgroundColor: "#F5A623" }]}
                />
              </View>
              <Text style={[xStyles.distBarPct, { color: colors.mutedForeground }]}>{pct}%</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    products,
    isOutOfStock,
    reviews,
    averageRating,
    getUserReview,
    toggleFavorite,
    isFavorite,
  } = useStore();
  const { user } = useUser();

  const [activeTab, setActiveTab] = useState<TabType>("details");
  const [expandedSection, setExpandedSection] = useState<string | null>("highlights");
  const [searchText, setSearchText] = useState("");

  const product = products.find((p) => p.id === id);
  const userKey = user?.email || user?.name || "";
  const userReview = userKey ? getUserReview(userKey) : undefined;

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
  const favorited = isFavorite(product.id);

  const discount =
    product.mrp && product.mrp > product.price
      ? Math.round((1 - product.price / product.mrp) * 100)
      : 0;

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom + 16;

  const handleOrder = () => {
    const priceStr = discount > 0
      ? `₹${product.price} (M.R.P. ₹${product.mrp}, ${discount}% off)`
      : `₹${product.price}`;
    const msg = `Hello! I would like to order:\n\n*${product.name}* (${product.quantity})\nPrice: ${priceStr}\n\nPlease confirm availability.`;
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

  const handleSearchSubmit = () => {
    if (searchText.trim()) {
      router.push({
        pathname: "/(tabs)/products",
        params: { search: searchText.trim() },
      });
    }
  };

  const toggleSection = (key: string) =>
    setExpandedSection((prev) => (prev === key ? null : key));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: topPadding, backgroundColor: colors.primary }]}>
        <TouchableOpacity style={styles.topBarIconBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={[styles.topBarSearch, { backgroundColor: "#fff" }]}>
          <Feather name="search" size={14} color="#888" />
          <TextInput
            style={styles.topBarSearchInput}
            placeholder="Search Peddi Ayurvedic Store"
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity style={styles.topBarIconBtn} onPress={handleShare}>
          <Feather name="share-2" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Product Image */}
        <View style={[styles.imageHero, { backgroundColor: categoryColor + "44" }]}>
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
          {discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>-{discount}%</Text>
            </View>
          )}
          <TouchableOpacity
            style={[styles.favoriteFloatBtn, { backgroundColor: "rgba(255,255,255,0.92)" }]}
            onPress={() => toggleFavorite(product.id)}
          >
            <Feather
              name="heart"
              size={20}
              color={favorited ? "#E53935" : "#999"}
              style={favorited ? styles.heartFilled : undefined}
            />
          </TouchableOpacity>
        </View>

        {/* Price + Name */}
        <View style={[styles.productInfoBlock, { backgroundColor: colors.card }]}>
          {/* Price section */}
          <View style={styles.priceSection}>
            <View style={styles.priceRow}>
              <Text style={[styles.currentPrice, { color: colors.primary }]}>
                ₹{product.price.toLocaleString()}
              </Text>
              {discount > 0 && (
                <View style={[styles.savingsBadge, { backgroundColor: "#E8F5E9" }]}>
                  <Text style={[styles.savingsBadgeText, { color: "#2E7D32" }]}>
                    {discount}% off
                  </Text>
                </View>
              )}
            </View>
            {product.mrp && product.mrp > product.price && (
              <View style={styles.mrpRow}>
                <Text style={[styles.mrpLabel, { color: colors.mutedForeground }]}>M.R.P.: </Text>
                <Text style={[styles.mrpPrice, { color: colors.mutedForeground }]}>
                  ₹{product.mrp.toLocaleString()}
                </Text>
                {discount > 0 && (
                  <Text style={[styles.youSave, { color: "#2E7D32" }]}>
                    {" "}· You save ₹{(product.mrp - product.price).toLocaleString()}
                  </Text>
                )}
              </View>
            )}
            <Text style={[styles.taxNote, { color: colors.mutedForeground }]}>
              Inclusive of all taxes
            </Text>
          </View>

          {/* Product name */}
          <Text style={[styles.productName, { color: colors.foreground }]}>
            {product.name}
          </Text>
          <Text style={[styles.productQuantity, { color: colors.mutedForeground }]}>
            Size: {product.quantity}
          </Text>

          {/* Rating row */}
          {reviews.length > 0 && (
            <TouchableOpacity
              style={styles.ratingRow}
              onPress={() => setActiveTab("reviews")}
            >
              <View style={styles.ratingStars}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Text
                    key={i}
                    style={{ fontSize: 14, color: i < Math.round(averageRating) ? "#F5A623" : colors.border }}
                  >
                    ★
                  </Text>
                ))}
              </View>
              <Text style={[styles.ratingCount, { color: "#146EB4" }]}>
                {averageRating.toFixed(1)} ({reviews.length})
              </Text>
              <Text style={[styles.ratingLink, { color: colors.mutedForeground }]}>
                See all reviews
              </Text>
            </TouchableOpacity>
          )}

          {/* Category badge + stock status */}
          <View style={styles.badgeRow}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <Text style={styles.categoryText}>{product.category}</Text>
            </View>
            <View
              style={[
                styles.stockBadge,
                { backgroundColor: outOfStock ? "#FFEBEE" : "#E8F5E9" },
              ]}
            >
              <Feather
                name={outOfStock ? "x-circle" : "check-circle"}
                size={12}
                color={outOfStock ? "#C62828" : "#2E7D32"}
              />
              <Text
                style={[
                  styles.stockText,
                  { color: outOfStock ? "#C62828" : "#2E7D32" },
                ]}
              >
                {outOfStock ? "Out of Stock" : "In Stock"}
              </Text>
            </View>
          </View>
        </View>

        {/* Tab bar */}
        <View style={[styles.tabBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {(["details", "explore", "reviews"] as TabType[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabBtn,
                activeTab === tab && [styles.activeTabBtn, { borderBottomColor: colors.primary }],
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  { color: activeTab === tab ? colors.primary : colors.mutedForeground },
                  activeTab === tab && styles.activeTabBtnText,
                ]}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── DETAILS TAB ── */}
        {activeTab === "details" && (
          <View style={[styles.tabContent, { backgroundColor: colors.background }]}>
            {/* Top highlights */}
            {product.highlights && product.highlights.length > 0 && (
              <ExpandableRow
                title="Top highlights"
                expanded={expandedSection === "highlights"}
                onToggle={() => toggleSection("highlights")}
                colors={colors}
              >
                <View style={[styles.highlightsTable, { borderColor: colors.border }]}>
                  {product.highlights.map((h, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.highlightRow,
                        { borderBottomColor: colors.border },
                        idx === product.highlights!.length - 1 && { borderBottomWidth: 0 },
                      ]}
                    >
                      <Text style={[styles.highlightLabel, { color: colors.mutedForeground }]}>
                        {h.label}
                      </Text>
                      <Text style={[styles.highlightValue, { color: colors.foreground }]}>
                        {h.value}
                      </Text>
                    </View>
                  ))}
                </View>
              </ExpandableRow>
            )}

            {/* About this product */}
            <ExpandableRow
              title="About this product"
              expanded={expandedSection === "about"}
              onToggle={() => toggleSection("about")}
              colors={colors}
            >
              <Text style={[styles.expandBodyText, { color: colors.foreground }]}>
                {product.description}
              </Text>
              {product.benefits.length > 0 && (
                <View style={styles.benefitsList}>
                  {product.benefits.map((b, i) => (
                    <View key={i} style={styles.benefitRow}>
                      <Feather name="check-circle" size={15} color={colors.primary} />
                      <Text style={[styles.benefitText, { color: colors.foreground }]}>{b}</Text>
                    </View>
                  ))}
                </View>
              )}
            </ExpandableRow>

            {/* How to use */}
            {product.howToUse && (
              <ExpandableRow
                title="How to use"
                expanded={expandedSection === "howtouse"}
                onToggle={() => toggleSection("howtouse")}
                colors={colors}
              >
                <Text style={[styles.expandBodyText, { color: colors.foreground }]}>
                  {product.howToUse}
                </Text>
              </ExpandableRow>
            )}

            {/* Ingredients */}
            {product.ingredients && (
              <ExpandableRow
                title="Ingredients"
                expanded={expandedSection === "ingredients"}
                onToggle={() => toggleSection("ingredients")}
                colors={colors}
              >
                <Text style={[styles.expandBodyText, { color: colors.foreground }]}>
                  {product.ingredients}
                </Text>
              </ExpandableRow>
            )}

            {/* Safety info */}
            {product.safetyInfo && (
              <ExpandableRow
                title="Safety Information"
                expanded={expandedSection === "safety"}
                onToggle={() => toggleSection("safety")}
                colors={colors}
              >
                <View style={[styles.safetyBox, { backgroundColor: "#FFF8E1", borderColor: "#FFE082" }]}>
                  <Feather name="alert-triangle" size={14} color="#F9A825" />
                  <Text style={[styles.safetyText, { color: "#5D4037" }]}>
                    {product.safetyInfo}
                  </Text>
                </View>
              </ExpandableRow>
            )}

            {/* Delivery note */}
            <View style={[styles.deliveryNote, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Feather name="truck" size={15} color={colors.mutedForeground} />
              <Text style={[styles.deliveryNoteText, { color: colors.mutedForeground }]}>
                Home delivery available. Book via Rapido or any delivery app. Pay via PhonePe or cash at store.
              </Text>
            </View>
          </View>
        )}

        {/* ── EXPLORE TAB ── */}
        {activeTab === "explore" && (
          <View style={[styles.tabContent, { backgroundColor: colors.background }]}>
            <Image
              source={product.image ? { uri: product.image } : categoryImage}
              style={styles.exploreImage}
              resizeMode="cover"
            />
            <View style={[styles.exploreCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.exploreName, { color: colors.primary }]}>{product.name}</Text>
              <Text style={[styles.exploreDesc, { color: colors.foreground }]}>
                {product.description}
              </Text>
              <View style={[styles.exploreDivider, { backgroundColor: colors.border }]} />
              <Text style={[styles.exploreSectionTitle, { color: colors.foreground }]}>
                Key Benefits
              </Text>
              {product.benefits.map((b, i) => (
                <View key={i} style={styles.benefitRow}>
                  <Feather name="check-circle" size={15} color={colors.primary} />
                  <Text style={[styles.benefitText, { color: colors.foreground }]}>{b}</Text>
                </View>
              ))}
            </View>

            <View style={[styles.exploreStoreCard, { backgroundColor: "#E8F5E9", borderColor: "#A5D6A7" }]}>
              <Text style={[styles.exploreStoreTitle, { color: "#1B5E20" }]}>
                🌿 Peddi Laxmaiah Ayurvedic Store
              </Text>
              <Text style={[styles.exploreStoreText, { color: "#2E7D32" }]}>
                Trusted for 100+ years · Authentic Ayurvedic products · Free consultation available
              </Text>
              <TouchableOpacity
                style={[styles.consultBtn, { borderColor: "#25D366" }]}
                onPress={handleConsult}
              >
                <Feather name="message-circle" size={14} color="#25D366" />
                <Text style={[styles.consultBtnText, { color: "#25D366" }]}>
                  Ask us about this product
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── REVIEWS TAB ── */}
        {activeTab === "reviews" && (
          <View style={[styles.tabContent, { backgroundColor: colors.background }]}>
            <RatingDistribution reviews={reviews} averageRating={averageRating} colors={colors} />

            {/* Write / Edit Review button */}
            <TouchableOpacity
              style={[styles.writeReviewBtn, { borderColor: colors.primary }]}
              onPress={() => router.push("/add-review")}
            >
              <Feather name="edit-3" size={16} color={colors.primary} />
              <Text style={[styles.writeReviewBtnText, { color: colors.primary }]}>
                {userReview ? "Edit Your Review" : "Write a Customer Review"}
              </Text>
            </TouchableOpacity>

            {reviews.length === 0 && (
              <View style={[styles.noReviews, { backgroundColor: colors.muted }]}>
                <Text style={[styles.noReviewsText, { color: colors.mutedForeground }]}>
                  No reviews yet. Be the first!
                </Text>
              </View>
            )}

            {/* Review list */}
            {reviews.map((review) => (
              <View
                key={review.id}
                style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={styles.reviewHeader}>
                  <View style={[styles.reviewAvatar, { backgroundColor: colors.primary + "20" }]}>
                    <Text style={[styles.reviewAvatarText, { color: colors.primary }]}>
                      {review.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View>
                    <Text style={[styles.reviewerName, { color: colors.foreground }]}>
                      {review.name}
                    </Text>
                    <Text style={[styles.reviewDate, { color: colors.mutedForeground }]}>
                      {new Date(review.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </Text>
                  </View>
                </View>
                <View style={styles.reviewStarsRow}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Text key={i} style={{ fontSize: 14, color: i < review.rating ? "#F5A623" : colors.border }}>
                      ★
                    </Text>
                  ))}
                  {review.title && (
                    <Text style={[styles.reviewTitle, { color: colors.foreground }]}>
                      {" "}{review.title}
                    </Text>
                  )}
                </View>
                {review.photo && (
                  <Image
                    source={{ uri: review.photo }}
                    style={styles.reviewPhoto}
                    resizeMode="cover"
                  />
                )}
                <Text style={[styles.reviewMessage, { color: colors.mutedForeground }]}>
                  {review.message}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Fixed bottom CTA */}
      <View
        style={[
          styles.fixedCta,
          { paddingBottom: bottomPadding, backgroundColor: colors.card, borderTopColor: colors.border },
        ]}
      >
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
              style={[styles.askBtn, { borderColor: colors.primary }]}
              onPress={handleConsult}
            >
              <Feather name="help-circle" size={18} color={colors.primary} />
              <Text style={[styles.askBtnText, { color: colors.primary }]}>Ask</Text>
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

const xStyles = StyleSheet.create({
  expandSection: {
    borderBottomWidth: 1,
  },
  expandHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  expandTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  expandBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  distCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  distRow: {
    flexDirection: "row",
    gap: 16,
  },
  distAvgBlock: {
    alignItems: "center",
    gap: 3,
    minWidth: 70,
  },
  distAvgNum: {
    fontSize: 34,
    fontFamily: "Inter_700Bold",
  },
  distStars: {
    flexDirection: "row",
    gap: 1,
  },
  distSubLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  distBarsBlock: {
    flex: 1,
    gap: 5,
  },
  distBarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  distBarLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    width: 22,
    textAlign: "right",
  },
  distBarTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  distBarFill: {
    height: "100%",
    borderRadius: 5,
    minWidth: 2,
  },
  distBarPct: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    width: 30,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  backLink: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 10,
    gap: 8,
  },
  topBarIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  topBarSearch: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    height: 36,
    paddingHorizontal: 10,
    gap: 6,
  },
  topBarSearchInput: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "#333",
    padding: 0,
  },
  imageHero: {
    height: 280,
    position: "relative",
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
  discountBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#C62828",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  discountBadgeText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  favoriteFloatBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  heartFilled: {},
  productInfoBlock: {
    padding: 16,
    gap: 10,
  },
  priceSection: {
    gap: 3,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  currentPrice: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
  },
  savingsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  savingsBadgeText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  mrpRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  mrpLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  mrpPrice: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textDecorationLine: "line-through",
  },
  youSave: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  taxNote: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  productName: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    lineHeight: 28,
  },
  productQuantity: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ratingStars: {
    flexDirection: "row",
    gap: 1,
  },
  ratingCount: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    textDecorationLine: "underline",
  },
  ratingLink: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#3E2800",
  },
  stockBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  stockText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTabBtn: {
    borderBottomWidth: 2,
  },
  tabBtnText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  activeTabBtnText: {
    fontFamily: "Inter_700Bold",
  },
  tabContent: {
    minHeight: 300,
  },
  highlightsTable: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden",
  },
  highlightRow: {
    flexDirection: "row",
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  highlightLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  highlightValue: {
    flex: 1.5,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  expandBodyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  benefitsList: {
    gap: 6,
    marginTop: 8,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  benefitText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  safetyBox: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  safetyText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  deliveryNote: {
    flexDirection: "row",
    gap: 10,
    margin: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  deliveryNoteText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  exploreImage: {
    width: "100%",
    height: 260,
  },
  exploreCard: {
    margin: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  exploreName: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  exploreDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  exploreDivider: {
    height: 1,
  },
  exploreSectionTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  exploreStoreCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  exploreStoreTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  exploreStoreText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  consultBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 4,
  },
  consultBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  writeReviewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  writeReviewBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  noReviews: {
    alignItems: "center",
    padding: 24,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  noReviewsText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  reviewCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  reviewAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewAvatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  reviewerName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  reviewDate: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  reviewStarsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  reviewTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  reviewPhoto: {
    width: "100%",
    height: 180,
    borderRadius: 8,
  },
  reviewMessage: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  fixedCta: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  ctaRow: {
    flexDirection: "row",
    gap: 12,
  },
  askBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
  },
  askBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  orderBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  orderBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  outOfStockCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
  },
  outOfStockCtaText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
});
