import { Feather } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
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

import { useStore } from "@/contexts/StoreContext";
import { useUser } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";

async function sendThankYouNotification(rating: number) {
  if (Platform.OS === "web") return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Thank you for your review! 🌿",
        body:
          rating >= 4
            ? "We are glad you loved our products. Your feedback means the world to us!"
            : "Thank you for your honest feedback. We will keep improving!",
      },
      trigger: null,
    });
  } catch {}
}

export default function AddReviewScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addReview } = useStore();
  const { user } = useUser();

  const [name, setName] = useState(user?.name ?? "");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom + 16;

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }
    if (rating === 0) {
      Alert.alert("Rating required", "Please select a star rating.");
      return;
    }
    if (!message.trim()) {
      Alert.alert("Review required", "Please write your review.");
      return;
    }
    addReview({ name: name.trim(), rating, message: message.trim() });
    await sendThankYouNotification(rating);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={[styles.successContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.successCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.successIcon, { backgroundColor: colors.primary + "18" }]}>
            <Text style={{ fontSize: 48 }}>🌿</Text>
          </View>
          <Text style={[styles.successTitle, { color: colors.primary }]}>
            Thank You!
          </Text>
          <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
            Your review has been submitted. We truly appreciate your feedback!
          </Text>
          {/* Stars display */}
          <View style={styles.successStars}>
            {Array.from({ length: 5 }, (_, i) => (
              <Text key={i} style={[styles.successStar, { color: i < rating ? "#F5A623" : colors.border }]}>
                ★
              </Text>
            ))}
          </View>
          <TouchableOpacity
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.back()}
          >
            <Text style={styles.doneBtnText}>Back to Store</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPadding + 8, backgroundColor: colors.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Write a Review</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding + 20 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Intro */}
        <View style={[styles.introBox, { backgroundColor: colors.secondary }]}>
          <Text style={{ fontSize: 28 }}>🌿</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.introTitle, { color: colors.primary }]}>
              Share Your Experience
            </Text>
            <Text style={[styles.introSub, { color: colors.mutedForeground }]}>
              Your feedback helps others discover authentic Ayurvedic products
            </Text>
          </View>
        </View>

        {/* Name */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Your Name *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
            placeholder="Enter your name"
            placeholderTextColor={colors.mutedForeground}
            value={name}
            onChangeText={setName}
            maxLength={40}
          />
          {user?.name && name === user.name && (
            <View style={styles.autoFillBadge}>
              <Feather name="check-circle" size={12} color={colors.primary} />
              <Text style={[styles.autoFillText, { color: colors.primary }]}>
                Auto-filled from your profile
              </Text>
            </View>
          )}
        </View>

        {/* Star Rating */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Your Rating *</Text>
          <View style={[styles.starPicker, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            {Array.from({ length: 5 }, (_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => setRating(i + 1)}
                activeOpacity={0.7}
                style={styles.starBtn}
              >
                <Text style={[styles.bigStar, { color: i < rating ? "#F5A623" : colors.border }]}>
                  ★
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={[styles.ratingLabel, { color: colors.primary }]}>
              {["", "Poor", "Fair", "Good", "Very Good", "Excellent!"][rating]}
            </Text>
          )}
        </View>

        {/* Message */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Your Review *</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground },
            ]}
            placeholder="Tell us about your experience with our products or service..."
            placeholderTextColor={colors.mutedForeground}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={5}
            maxLength={300}
            textAlignVertical="top"
          />
          <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
            {message.length}/300
          </Text>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: colors.primary }]}
          onPress={handleSubmit}
        >
          <Feather name="send" size={18} color="#fff" />
          <Text style={styles.submitBtnText}>Submit Review</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: { padding: 6 },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  content: { padding: 20, gap: 20 },
  introBox: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  introTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  introSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  field: { gap: 8 },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  textArea: {
    height: 110,
    paddingTop: 12,
  },
  charCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
  },
  autoFillBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  autoFillText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  starPicker: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  starBtn: { padding: 4 },
  bigStar: {
    fontSize: 42,
  },
  ratingLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    marginTop: 2,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 4,
  },
  submitBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  successContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  successCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 12,
  },
  successIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  successTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  successSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },
  successStars: {
    flexDirection: "row",
    gap: 4,
    marginVertical: 4,
  },
  successStar: {
    fontSize: 32,
  },
  doneBtn: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 8,
  },
  doneBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
