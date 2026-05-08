import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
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

import { useStore } from "@/contexts/StoreContext";
import { useUser } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";

const MIN_WORDS = 20;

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
  const { addReview, updateReview, getUserReview } = useStore();
  const { user } = useUser();

  const userKey = user?.email || user?.name || "";
  const existingReview = userKey ? getUserReview(userKey) : undefined;
  const isEditing = !!existingReview;

  const [rating, setRating] = useState(existingReview?.rating ?? 0);
  const [title, setTitle] = useState(existingReview?.title ?? "");
  const [message, setMessage] = useState(existingReview?.message ?? "");
  const [photo, setPhoto] = useState<string | undefined>(existingReview?.photo);
  const [submitted, setSubmitted] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom + 16;

  const wordCount = message.trim().split(/\s+/).filter(Boolean).length;
  const wordsNeeded = Math.max(0, MIN_WORDS - wordCount);

  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow photo library access to add a photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert("Rating required", "Please select a star rating.");
      return;
    }
    if (!title.trim()) {
      Alert.alert("Title required", "Please add a headline for your review.");
      return;
    }
    if (wordsNeeded > 0) {
      Alert.alert(
        "Review too short",
        `Please write at least ${MIN_WORDS} words. You need ${wordsNeeded} more word${wordsNeeded !== 1 ? "s" : ""}.`
      );
      return;
    }

    const reviewData = {
      name: user?.name ?? "Anonymous",
      rating,
      title: title.trim(),
      message: message.trim(),
      photo,
    };

    if (isEditing && existingReview) {
      updateReview(existingReview.id, reviewData);
    } else {
      addReview(reviewData, userKey || undefined);
      await sendThankYouNotification(rating);
    }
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
            {isEditing ? "Review Updated!" : "Thank You!"}
          </Text>
          <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
            {isEditing
              ? "Your review has been updated successfully."
              : "Your review has been submitted. We truly appreciate your feedback!"}
          </Text>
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
        <Text style={styles.headerTitle}>
          {isEditing ? "Edit Your Review" : "Write a Review"}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding + 20 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* One-review notice */}
        {isEditing && (
          <View style={[styles.editBanner, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
            <Feather name="info" size={14} color={colors.primary} />
            <Text style={[styles.editBannerText, { color: colors.primary }]}>
              You have already reviewed. Editing will update your existing review.
            </Text>
          </View>
        )}

        {/* How would you rate? */}
        <View style={[styles.ratingSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.ratingQuestion, { color: colors.foreground }]}>
            How would you rate us?
          </Text>
          <View style={styles.starsRow}>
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

        {/* Photo upload */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            Add a Photo{" "}
            <Text style={[styles.optionalTag, { color: colors.mutedForeground }]}>(optional)</Text>
          </Text>
          {photo ? (
            <View style={styles.photoPreviewWrapper}>
              <Image source={{ uri: photo }} style={styles.photoPreview} resizeMode="cover" />
              <TouchableOpacity
                style={styles.removePhotoBtn}
                onPress={() => setPhoto(undefined)}
              >
                <Feather name="x" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.photoUploadBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
              onPress={handlePickPhoto}
            >
              <Feather name="camera" size={22} color={colors.mutedForeground} />
              <Text style={[styles.photoUploadText, { color: colors.mutedForeground }]}>
                Tap to add a photo
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Review Title */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            Headline your review *
          </Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground },
            ]}
            placeholder="What's most important to know?"
            placeholderTextColor={colors.mutedForeground}
            value={title}
            onChangeText={setTitle}
            maxLength={80}
            returnKeyType="next"
          />
          <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
            {title.length}/80
          </Text>
        </View>

        {/* Review Text */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Your Review *</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground },
            ]}
            placeholder="Tell us about your experience with our products or service. Share details that would help other customers..."
            placeholderTextColor={colors.mutedForeground}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={6}
            maxLength={500}
            textAlignVertical="top"
          />
          <View style={styles.wordCountRow}>
            {wordsNeeded > 0 ? (
              <Text style={[styles.wordCountWarning, { color: colors.destructive }]}>
                {wordsNeeded} more word{wordsNeeded !== 1 ? "s" : ""} required
              </Text>
            ) : (
              <Text style={[styles.wordCountOk, { color: colors.primary }]}>
                ✓ {wordCount} words
              </Text>
            )}
            <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
              {message.length}/500
            </Text>
          </View>
        </View>

        {/* Reviewer name (read-only) */}
        <View style={[styles.nameRow, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
          <Feather name="user" size={15} color={colors.primary} />
          <Text style={[styles.nameRowText, { color: colors.foreground }]}>
            Reviewing as{" "}
            <Text style={{ fontFamily: "Inter_700Bold" }}>{user?.name ?? "Anonymous"}</Text>
          </Text>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: colors.primary }]}
          onPress={handleSubmit}
        >
          <Feather name={isEditing ? "check" : "send"} size={18} color="#fff" />
          <Text style={styles.submitBtnText}>
            {isEditing ? "Update Review" : "Submit Review"}
          </Text>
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
  editBanner: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  editBannerText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  ratingSection: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 12,
  },
  ratingQuestion: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  starsRow: {
    flexDirection: "row",
    gap: 6,
  },
  starBtn: { padding: 4 },
  bigStar: { fontSize: 44 },
  ratingLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  field: { gap: 8 },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  optionalTag: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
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
    height: 130,
    paddingTop: 12,
  },
  charCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
  },
  wordCountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  wordCountWarning: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  wordCountOk: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  photoUploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  photoUploadText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  photoPreviewWrapper: {
    position: "relative",
    borderRadius: 12,
    overflow: "hidden",
  },
  photoPreview: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  removePhotoBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  nameRowText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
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
  successStar: { fontSize: 32 },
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
