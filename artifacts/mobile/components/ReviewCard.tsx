import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Review } from "@/contexts/StoreContext";
import { useColors } from "@/hooks/useColors";

interface ReviewCardProps {
  review: Review;
  style?: object;
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function StarRow({ rating }: { rating: number }) {
  return (
    <View style={styles.starRow}>
      {Array.from({ length: 5 }, (_, i) => (
        <Text key={i} style={[styles.star, { color: i < rating ? "#F5A623" : "#DDD0B8" }]}>
          ★
        </Text>
      ))}
    </View>
  );
}

export default function ReviewCard({ review, style }: ReviewCardProps) {
  const colors = useColors();
  const initial = review.name.charAt(0).toUpperCase();

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={[styles.name, { color: colors.foreground }]}>{review.name}</Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>
            {formatDate(review.date)}
          </Text>
        </View>
        <StarRow rating={review.rating} />
      </View>
      <Text style={[styles.message, { color: colors.mutedForeground }]}>
        "{review.message}"
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
    width: 280,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  headerInfo: { flex: 1 },
  name: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  date: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  starRow: {
    flexDirection: "row",
  },
  star: {
    fontSize: 16,
  },
  message: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    fontStyle: "italic",
  },
});
