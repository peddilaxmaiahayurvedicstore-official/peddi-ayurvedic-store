import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Alert,
  Dimensions,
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

import ReviewCard from "@/components/ReviewCard";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useStore } from "@/contexts/StoreContext";
import { useUser } from "@/contexts/UserContext";
import ProductCard from "@/components/ProductCard";

const WHATSAPP_LINK = "https://wa.me/9182329834";
const MAPS_LINK = "https://maps.app.goo.gl/rUNUGPr1JUwrUqWe9";
const { width } = Dimensions.get("window");

const LEGACY = [
  { icon: "award", label: "100+ Years", sub: "of Heritage" },
  { icon: "users", label: "Thousands", sub: "of Customers" },
  { icon: "heart", label: "Free", sub: "Consultation" },
  { icon: "truck", label: "Home", sub: "Delivery" },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { products, reviews, averageRating, getUserReview } = useStore();
  const { user } = useUser();

  const [searchQuery, setSearchQuery] = useState("");
  const [listening, setListening] = useState(false);
  const searchInputRef = useRef<TextInput>(null);

  const featured = products.slice(0, 6);
  const userKey = user?.email || user?.name || "";
  const userReview = userKey ? getUserReview(userKey) : undefined;

  const openWhatsApp = () => Linking.openURL(WHATSAPP_LINK);
  const openMaps = () => Linking.openURL(MAPS_LINK);

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          "🌿 *Peddi Laxmaiah Ayurvedic Store* — 100+ Years of Heritage\n\nPure Ayurvedic products for health, hair & skin. Free consultation available!\n\n📍 Kukatpally, Hyderabad\n📲 Order on WhatsApp: https://wa.me/9182329834",
        title: "Peddi Laxmaiah Ayurvedic Store",
      });
    } catch {}
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push({
        pathname: "/(tabs)/products",
        params: { search: searchQuery.trim() },
      });
    }
  };

  const handleMicPress = () => {
    if (Platform.OS === "web") {
      try {
        const SpeechRecognition =
          (window as any).webkitSpeechRecognition ||
          (window as any).SpeechRecognition;
        if (SpeechRecognition) {
          const recognition = new SpeechRecognition();
          recognition.lang = "en-IN";
          recognition.interimResults = false;
          setListening(true);
          recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setSearchQuery(transcript);
            setListening(false);
            router.push({
              pathname: "/(tabs)/products",
              params: { search: transcript },
            });
          };
          recognition.onend = () => setListening(false);
          recognition.onerror = () => setListening(false);
          recognition.start();
        } else {
          Alert.alert("Voice Search", "Voice search is not supported in this browser.");
        }
      } catch {
        Alert.alert("Voice Search", "Voice search unavailable.");
      }
    } else {
      Alert.alert(
        "Voice Search",
        "Voice search is available on the web version of the app."
      );
    }
  };

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const pct =
      reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, pct };
  });

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80,
      }}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 12, backgroundColor: colors.primary },
        ]}
      >
        <View style={styles.headerContent}>
          <Image
            source={require("../../assets/images/store_logo.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <View style={{ flex: 1, paddingLeft: 10 }}>
            {user ? (
              <Text style={styles.welcomeText} numberOfLines={1}>
                Hello, {user.name.split(" ")[0]}!
              </Text>
            ) : null}
            <Text style={styles.storeTagline} numberOfLines={1}>
              Peddi Laxmaiah Ayurvedic
            </Text>
          </View>
          <View style={styles.headerBtns}>
            <TouchableOpacity style={styles.headerIconBtn} onPress={handleShare}>
              <Feather name="share-2" size={18} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIconBtn} onPress={openWhatsApp}>
              <Feather name="message-circle" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Amazon-style Search Bar */}
        <View style={styles.searchWrapper}>
          <View style={[styles.searchBar, { backgroundColor: "#fff" }]}>
            <Feather name="search" size={17} color="#666" style={{ marginLeft: 12 }} />
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder="Search products, herbs, oils..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <TouchableOpacity
                onPress={() => setSearchQuery("")}
                style={styles.micBtn}
              >
                <Feather name="x" size={17} color="#666" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={handleMicPress} style={styles.micBtn}>
                <Feather
                  name={listening ? "activity" : "mic"}
                  size={17}
                  color={listening ? "#E53935" : "#666"}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Hero Image */}
        <View style={styles.heroImageContainer}>
          <Image
            source={require("../../assets/images/hero_banner.png")}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTagline}>
              Pure Ayurveda,{"\n"}Ancient Wisdom
            </Text>
            <TouchableOpacity style={styles.heroBtn} onPress={openWhatsApp}>
              <Feather name="message-circle" size={16} color={colors.primary} />
              <Text style={[styles.heroBtnText, { color: colors.primary }]}>
                Free Consultation
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Legacy Stats */}
      <View style={[styles.legacyRow, { backgroundColor: colors.secondary }]}>
        {LEGACY.map((item) => (
          <View key={item.label} style={styles.legacyItem}>
            <Feather name={item.icon as any} size={20} color={colors.primary} />
            <Text style={[styles.legacyLabel, { color: colors.foreground }]}>
              {item.label}
            </Text>
            <Text style={[styles.legacySub, { color: colors.mutedForeground }]}>
              {item.sub}
            </Text>
          </View>
        ))}
      </View>

      {/* Our Story */}
      <View style={[styles.section, { backgroundColor: colors.cream }]}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          Our Legacy
        </Text>
        <Text style={[styles.storyText, { color: colors.foreground }]}>
          Peddi Laxmaiah Ayurvedic Store carries over{" "}
          <Text style={{ fontFamily: "Inter_700Bold" }}>100 years</Text> of
          authentic Ayurvedic heritage. Founded by the renowned Ayurvedic
          practitioner{" "}
          <Text style={{ fontFamily: "Inter_700Bold" }}>Srinivas Rao</Text> at
          Dhan Bazar, Secunderabad, the store now continues its tradition of
          trust and natural healing under present ownership at Kukatpally,
          Hyderabad.
        </Text>
        {/* Shop Photo */}
        <View style={styles.shopPhotoContainer}>
          <Image
            source={require("../../assets/images/shop_photo.jpg")}
            style={styles.shopPhoto}
            resizeMode="cover"
          />
          <View style={[styles.shopPhotoLabel, { backgroundColor: colors.primary }]}>
            <Feather name="map-pin" size={12} color="#fff" />
            <Text style={styles.shopPhotoLabelText}>Our Store — Kukatpally, Hyderabad</Text>
          </View>
        </View>

        {/* Address with Maps button */}
        <TouchableOpacity
          style={[styles.addressCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={openMaps}
          activeOpacity={0.8}
        >
          <Feather name="map-pin" size={16} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.addressText, { color: colors.mutedForeground }]}>
              605A, Chaitanya Nagar, Vivekananda Nagar,{"\n"}
              Kukatpally, Hyderabad, Telangana 500072
            </Text>
          </View>
          <View style={[styles.directionsBtn, { backgroundColor: colors.primary }]}>
            <Feather name="navigation" size={12} color="#fff" />
            <Text style={styles.directionsBtnText}>Directions</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.mapsBtn, { backgroundColor: "#4285F4" }]}
          onPress={openMaps}
          activeOpacity={0.85}
        >
          <Feather name="map" size={16} color="#fff" />
          <Text style={styles.mapsBtnText}>Open in Google Maps</Text>
        </TouchableOpacity>
      </View>

      {/* Featured Products */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            Featured Products
          </Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/products")}>
            <Text style={[styles.seeAll, { color: colors.accent }]}>See All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.productsGrid}>
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              style={{ width: (width - 48) / 2 }}
              onPress={() =>
                router.push({
                  pathname: "/product/[id]",
                  params: { id: product.id },
                })
              }
            />
          ))}
        </View>
      </View>

      {/* Customer Reviews — Amazon-style */}
      <View style={[styles.reviewsSection, { backgroundColor: colors.secondary }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            Customer Reviews
          </Text>
          <TouchableOpacity
            style={[styles.writeReviewBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/add-review")}
          >
            <Feather name={userReview ? "edit-3" : "edit-3"} size={14} color="#fff" />
            <Text style={styles.writeReviewText}>
              {userReview ? "Edit Review" : "Rate Us"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Rating Distribution Card */}
        <View style={[styles.distributionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.distributionRow}>
            {/* Left: Average */}
            <View style={styles.avgBlock}>
              <Text style={[styles.avgNum, { color: colors.foreground }]}>
                {averageRating.toFixed(1)}
              </Text>
              <View style={styles.avgStars}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Text
                    key={i}
                    style={{
                      fontSize: 14,
                      color: i < Math.round(averageRating) ? "#F5A623" : colors.border,
                    }}
                  >
                    ★
                  </Text>
                ))}
              </View>
              <Text style={[styles.outOf5, { color: colors.mutedForeground }]}>
                out of 5
              </Text>
              <Text style={[styles.globalCount, { color: colors.mutedForeground }]}>
                {reviews.length} ratings
              </Text>
            </View>

            {/* Right: Bars */}
            <View style={styles.barsBlock}>
              {ratingCounts.map(({ star, pct }) => (
                <View key={star} style={styles.barRow}>
                  <Text style={[styles.barLabel, { color: colors.mutedForeground }]}>
                    {star}★
                  </Text>
                  <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.barFill,
                        { width: pct > 0 ? `${pct}%` : 2, backgroundColor: "#F5A623" },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barPct, { color: colors.mutedForeground }]}>
                    {pct}%
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.writeReviewFullBtn, { borderColor: colors.primary }]}
            onPress={() => router.push("/add-review")}
          >
            <Feather name="edit-3" size={15} color={colors.primary} />
            <Text style={[styles.writeReviewFullText, { color: colors.primary }]}>
              {userReview ? "Edit Your Review" : "Write a Product Review"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Horizontal review scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.reviewsScroll}
        >
          {reviews.slice(0, 10).map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
          <TouchableOpacity
            style={[styles.addReviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push("/add-review")}
          >
            <View style={[styles.addReviewIcon, { backgroundColor: colors.primary + "18" }]}>
              <Feather name="plus" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.addReviewTitle, { color: colors.foreground }]}>
              Share Your{"\n"}Experience
            </Text>
            <Text style={[styles.addReviewSub, { color: colors.mutedForeground }]}>
              Tap to review
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Delivery Info */}
      <View
        style={[
          styles.deliveryBanner,
          { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" },
        ]}
      >
        <Feather name="info" size={18} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.deliveryTitle, { color: colors.primary }]}>
            Home Delivery Available
          </Text>
          <Text style={[styles.deliveryText, { color: colors.mutedForeground }]}>
            Order via WhatsApp. Book your own delivery through Rapido or any
            delivery app. Payment via PhonePe or cash at store.
          </Text>
        </View>
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={[styles.ctaBtn, { backgroundColor: "#25D366" }]}
        onPress={openWhatsApp}
      >
        <Feather name="message-circle" size={20} color="#fff" />
        <Text style={styles.ctaBtnText}>Order via WhatsApp</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 0 },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  logoImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
  welcomeText: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    color: "rgba(255,255,255,0.9)",
  },
  storeTagline: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    marginTop: 1,
  },
  headerBtns: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  searchWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    height: 44,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#333",
    padding: 0,
  },
  micBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  heroImageContainer: {
    height: 168,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 12,
  },
  heroTagline: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    lineHeight: 32,
  },
  heroBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
  },
  heroBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  legacyRow: {
    flexDirection: "row",
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  legacyItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  legacyLabel: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
  },
  legacySub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  section: {
    padding: 20,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  storyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  shopPhotoContainer: {
    borderRadius: 14,
    overflow: "hidden",
    position: "relative",
  },
  shopPhoto: {
    width: "100%",
    height: 180,
  },
  shopPhotoLabel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  shopPhotoLabelText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  addressCard: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    marginTop: 4,
  },
  addressText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    flex: 1,
  },
  directionsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  directionsBtnText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  mapsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  mapsBtnText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  reviewsSection: {
    padding: 20,
    gap: 14,
  },
  writeReviewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
  },
  writeReviewText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  distributionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  distributionRow: {
    flexDirection: "row",
    gap: 16,
  },
  avgBlock: {
    alignItems: "center",
    gap: 4,
    minWidth: 70,
  },
  avgNum: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    lineHeight: 42,
  },
  avgStars: {
    flexDirection: "row",
    gap: 1,
  },
  outOf5: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  globalCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  barsBlock: {
    flex: 1,
    gap: 5,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  barLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    width: 22,
    textAlign: "right",
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 5,
    minWidth: 2,
  },
  barPct: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    width: 30,
  },
  writeReviewFullBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  writeReviewFullText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  reviewsScroll: {
    gap: 12,
    paddingBottom: 4,
  },
  addReviewCard: {
    width: 160,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 160,
  },
  addReviewIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  addReviewTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    lineHeight: 20,
  },
  addReviewSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  deliveryBanner: {
    margin: 20,
    marginTop: 4,
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  deliveryTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  deliveryText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    paddingVertical: 16,
    borderRadius: 14,
  },
  ctaBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
