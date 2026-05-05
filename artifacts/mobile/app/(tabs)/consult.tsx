import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const WHATSAPP_LINK = "https://wa.me/9182329834";
const PHONE = "9182329834";

const FAQ = [
  {
    q: "Is consultation free?",
    a: "Yes! All consultations are completely free. Simply message us on WhatsApp with your query and we'll respond with the best Ayurvedic advice.",
  },
  {
    q: "How do I order a product?",
    a: "Click 'Order on WhatsApp' on any product page. Tell us the product name and quantity — we'll confirm availability and share payment details.",
  },
  {
    q: "How is home delivery arranged?",
    a: "We prepare your order and you book a Rapido or any delivery partner from your side. Product charges are paid via PhonePe or at the store.",
  },
  {
    q: "Do you ship outside Hyderabad?",
    a: "Contact us on WhatsApp for delivery options to other cities or states. We'll guide you on the best way to get your products.",
  },
  {
    q: "Are your products 100% natural?",
    a: "Absolutely. All our products are authentic, natural Ayurvedic formulations with no harmful chemicals — just as prepared for 100+ years.",
  },
];

export default function ConsultScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const openWhatsApp = (msg?: string) => {
    const url = msg
      ? `${WHATSAPP_LINK}?text=${encodeURIComponent(msg)}`
      : WHATSAPP_LINK;
    Linking.openURL(url);
  };

  const callStore = () => Linking.openURL(`tel:${PHONE}`);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80,
      }}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPadding + 12, backgroundColor: colors.primary }]}>
        <Text style={styles.headerTitle}>Free Consultation</Text>
        <Text style={styles.headerSub}>
          Ask us anything about Ayurvedic remedies — it's completely free
        </Text>
      </View>

      {/* WhatsApp CTA */}
      <View style={styles.ctaSection}>
        <TouchableOpacity
          style={[styles.waCta, { backgroundColor: "#25D366" }]}
          onPress={() =>
            openWhatsApp(
              "Hello! I'd like a free Ayurvedic consultation. My query is: "
            )
          }
        >
          <Feather name="message-circle" size={24} color="#fff" />
          <View>
            <Text style={styles.waCtaTitle}>Chat on WhatsApp</Text>
            <Text style={styles.waCtaSub}>Instant free consultation</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.callCta, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={callStore}
        >
          <Feather name="phone" size={20} color={colors.primary} />
          <Text style={[styles.callCtaText, { color: colors.primary }]}>
            Call: +91 91823 29834
          </Text>
        </TouchableOpacity>
      </View>

      {/* Store Info */}
      <View style={[styles.section, { backgroundColor: colors.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          Visit Our Store
        </Text>

        {/* Shop Photo */}
        <View style={styles.shopPhotoWrap}>
          <Image
            source={require("../../assets/images/shop_photo.jpg")}
            style={styles.shopPhoto}
            resizeMode="cover"
          />
          <View style={[styles.shopBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.shopBadgeText}>📍 Kukatpally, Hyderabad</Text>
          </View>
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.infoRow}>
            <Feather name="map-pin" size={18} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoLabel, { color: colors.foreground }]}>
                Current Location
              </Text>
              <Text style={[styles.infoValue, { color: colors.mutedForeground }]}>
                605A, Chaitanya Nagar, Vivekananda Nagar,{"\n"}Kukatpally,
                Hyderabad, Telangana 500072
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <Feather name="clock" size={18} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoLabel, { color: colors.foreground }]}>
                Store Hours
              </Text>
              <Text style={[styles.infoValue, { color: colors.mutedForeground }]}>
                Mon – Sat: 9:00 AM – 8:00 PM{"\n"}Sunday: 10:00 AM – 5:00 PM
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.infoRow}>
            <Feather name="smartphone" size={18} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoLabel, { color: colors.foreground }]}>
                WhatsApp / Call
              </Text>
              <Text style={[styles.infoValue, { color: colors.mutedForeground }]}>
                +91 91823 29834
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Legacy Note */}
      <View style={[styles.legacyNote, { backgroundColor: colors.primary + "12", borderColor: colors.primary + "30" }]}>
        <Feather name="award" size={20} color={colors.primary} />
        <Text style={[styles.legacyNoteText, { color: colors.foreground }]}>
          With over{" "}
          <Text style={{ fontFamily: "Inter_700Bold", color: colors.primary }}>
            100 years of Ayurvedic heritage
          </Text>
          , Peddi Laxmaiah Ayurvedic Store offers time-tested natural remedies.
          Our consultation is always free — guided by generations of wisdom.
        </Text>
      </View>

      {/* FAQ */}
      <View style={styles.faqSection}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          Frequently Asked
        </Text>
        {FAQ.map((item, i) => (
          <View
            key={i}
            style={[styles.faqItem, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Text style={[styles.faqQ, { color: colors.foreground }]}>
              {item.q}
            </Text>
            <Text style={[styles.faqA, { color: colors.mutedForeground }]}>
              {item.a}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: 24,
    paddingBottom: 28,
    gap: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  headerSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 21,
  },
  ctaSection: {
    padding: 20,
    gap: 12,
  },
  waCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderRadius: 16,
  },
  waCtaTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  waCtaSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
  },
  callCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  callCtaText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    padding: 20,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  shopPhotoWrap: {
    borderRadius: 14,
    overflow: "hidden",
    position: "relative",
  },
  shopPhoto: {
    width: "100%",
    height: 180,
  },
  shopBadge: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  shopBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row",
    gap: 14,
    padding: 16,
    alignItems: "flex-start",
  },
  infoLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  legacyNote: {
    margin: 20,
    marginTop: 4,
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  legacyNoteText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
  },
  faqSection: {
    padding: 20,
    paddingTop: 4,
    gap: 10,
  },
  faqItem: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  faqQ: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  faqA: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
});
