import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LAST_PROFILE_KEY, UserProfile, useUser } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";

export default function SignInScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn } = useUser();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nameError, setNameError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastProfile, setLastProfile] = useState<UserProfile | null>(null);
  const [showForm, setShowForm] = useState(false);

  const topPadding = Platform.OS === "web" ? 40 : insets.top + 16;
  const bottomPadding = Platform.OS === "web" ? 40 : insets.bottom + 20;

  useEffect(() => {
    AsyncStorage.getItem(LAST_PROFILE_KEY).then((val) => {
      if (val) {
        setLastProfile(JSON.parse(val));
      } else {
        setShowForm(true);
      }
    });
  }, []);

  const handleQuickContinue = async () => {
    if (!lastProfile) return;
    setLoading(true);
    try {
      await signIn(lastProfile);
      router.replace("/(tabs)");
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    if (!name.trim()) {
      setNameError("Please enter your name to continue.");
      return;
    }
    setNameError("");
    setLoading(true);
    try {
      await signIn({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
      });
      router.replace("/(tabs)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPadding, paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo + Branding */}
        <View style={styles.brandSection}>
          <View style={[styles.logoWrapper, { borderColor: colors.primary + "30" }]}>
            <Image
              source={require("../assets/images/store_logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={[styles.storeName, { color: colors.primary }]}>
            Peddi Laxmaiah{"\n"}Ayurvedic Store
          </Text>
          <View style={[styles.badgeRow, { backgroundColor: colors.secondary }]}>
            <Feather name="award" size={13} color={colors.accent} />
            <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>
              100+ Years of Authentic Ayurveda
            </Text>
          </View>
        </View>

        {/* Quick Continue Card (if last profile exists) */}
        {lastProfile && !showForm && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.primary + "30" },
            ]}
          >
            <View style={[styles.quickHeader, { backgroundColor: colors.primary + "12" }]}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>
                  {lastProfile.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                  Welcome back!
                </Text>
                <Text style={[styles.cardSub, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {lastProfile.name}
                  {lastProfile.email ? ` · ${lastProfile.email}` : ""}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.continueBtn,
                { backgroundColor: loading ? colors.primary + "88" : colors.primary },
              ]}
              onPress={handleQuickContinue}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <Text style={styles.continueBtnText}>Signing in…</Text>
              ) : (
                <>
                  <Feather name="log-in" size={18} color="#fff" />
                  <Text style={styles.continueBtnText}>
                    Continue as {lastProfile.name.split(" ")[0]}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchAccountBtn}
              onPress={() => setShowForm(true)}
            >
              <Text style={[styles.switchAccountText, { color: colors.mutedForeground }]}>
                Use a different account
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Sign-in Form */}
        {showForm && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.googleIcon, { backgroundColor: "#fff", borderColor: colors.border }]}>
                <Text style={styles.googleG}>G</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                  Sign in to continue
                </Text>
                <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                  Save favourites & share your reviews
                </Text>
              </View>
            </View>

            {/* Name */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Full Name <Text style={{ color: colors.destructive }}>*</Text>
              </Text>
              <View
                style={[
                  styles.inputRow,
                  {
                    backgroundColor: colors.muted,
                    borderColor: nameError ? colors.destructive : colors.border,
                  },
                ]}
              >
                <Feather name="user" size={16} color={colors.mutedForeground} />
                <TextInput
                  style={[styles.inputText, { color: colors.foreground }]}
                  placeholder="Enter your full name"
                  placeholderTextColor={colors.mutedForeground}
                  value={name}
                  onChangeText={(t) => {
                    setName(t);
                    setNameError("");
                  }}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
              </View>
              {nameError ? (
                <Text style={[styles.errorText, { color: colors.destructive }]}>
                  {nameError}
                </Text>
              ) : null}
            </View>

            {/* Email */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Email Address{" "}
                <Text style={[styles.optionalTag, { color: colors.mutedForeground }]}>
                  (optional)
                </Text>
              </Text>
              <View
                style={[
                  styles.inputRow,
                  { backgroundColor: colors.muted, borderColor: colors.border },
                ]}
              >
                <Feather name="mail" size={16} color={colors.mutedForeground} />
                <TextInput
                  style={[styles.inputText, { color: colors.foreground }]}
                  placeholder="your@email.com"
                  placeholderTextColor={colors.mutedForeground}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Phone */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                WhatsApp Number{" "}
                <Text style={[styles.optionalTag, { color: colors.mutedForeground }]}>
                  (optional)
                </Text>
              </Text>
              <View
                style={[
                  styles.inputRow,
                  { backgroundColor: colors.muted, borderColor: colors.border },
                ]}
              >
                <Feather name="phone" size={16} color={colors.mutedForeground} />
                <TextInput
                  style={[styles.inputText, { color: colors.foreground }]}
                  placeholder="+91 98765 43210"
                  placeholderTextColor={colors.mutedForeground}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  returnKeyType="done"
                  onSubmitEditing={handleContinue}
                />
              </View>
            </View>

            {/* Continue Button */}
            <TouchableOpacity
              style={[
                styles.continueBtn,
                { backgroundColor: loading ? colors.primary + "88" : colors.primary },
              ]}
              onPress={handleContinue}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <Text style={styles.continueBtnText}>Signing in…</Text>
              ) : (
                <>
                  <Text style={styles.continueBtnText}>Continue</Text>
                  <Feather name="arrow-right" size={18} color="#fff" />
                </>
              )}
            </TouchableOpacity>

            {lastProfile && (
              <TouchableOpacity
                style={styles.switchAccountBtn}
                onPress={() => setShowForm(false)}
              >
                <Text style={[styles.switchAccountText, { color: colors.mutedForeground }]}>
                  ← Back to quick sign-in
                </Text>
              </TouchableOpacity>
            )}

            {/* Privacy note */}
            <View style={styles.privacyRow}>
              <Feather name="shield" size={13} color={colors.mutedForeground} />
              <Text style={[styles.privacyText, { color: colors.mutedForeground }]}>
                Your information is stored securely on your device only
              </Text>
            </View>
          </View>
        )}

        {/* Features preview */}
        <View style={styles.featuresRow}>
          {[
            { icon: "heart", label: "Save Favourites" },
            { icon: "star", label: "Write Reviews" },
            { icon: "bell", label: "Get Updates" },
          ].map((f) => (
            <View key={f.label} style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary + "15" }]}>
                <Feather name={f.icon as any} size={18} color={colors.primary} />
              </View>
              <Text style={[styles.featureLabel, { color: colors.mutedForeground }]}>
                {f.label}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    alignItems: "center",
    gap: 24,
  },
  brandSection: {
    alignItems: "center",
    gap: 10,
  },
  logoWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 100,
    height: 100,
  },
  storeName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    lineHeight: 30,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  card: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    gap: 16,
  },
  quickHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 14,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 4,
  },
  googleIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  googleG: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: "#4285F4",
  },
  cardTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  cardSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  field: { gap: 6 },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  optionalTag: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  inputText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  errorText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  continueBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 4,
  },
  continueBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  switchAccountBtn: {
    alignItems: "center",
    paddingVertical: 4,
  },
  switchAccountText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
  },
  privacyText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    flex: 1,
    textAlign: "center",
  },
  featuresRow: {
    flexDirection: "row",
    gap: 16,
    justifyContent: "center",
  },
  featureItem: {
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  featureLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
});
