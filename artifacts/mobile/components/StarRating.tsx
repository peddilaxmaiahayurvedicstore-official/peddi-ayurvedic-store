import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  onRate?: (rating: number) => void;
  color?: string;
  emptyColor?: string;
}

export default function StarRating({
  rating,
  maxStars = 5,
  size = 20,
  onRate,
  color = "#F5A623",
  emptyColor = "#DDD0B8",
}: StarRatingProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i < Math.round(rating);
        return onRate ? (
          <TouchableOpacity key={i} onPress={() => onRate(i + 1)} activeOpacity={0.7}>
            <Star filled={filled} size={size} color={color} emptyColor={emptyColor} />
          </TouchableOpacity>
        ) : (
          <Star key={i} filled={filled} size={size} color={color} emptyColor={emptyColor} />
        );
      })}
    </View>
  );
}

function Star({
  filled,
  size,
  color,
  emptyColor,
}: {
  filled: boolean;
  size: number;
  color: string;
  emptyColor: string;
}) {
  const s = size;
  const cx = s / 2;
  const cy = s / 2;

  return (
    <View style={{ width: s + 4, height: s + 4, alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          width: s,
          height: s,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: s,
            height: s,
            backgroundColor: filled ? color : emptyColor,
            transform: [{ rotate: "0deg" }],
          }}
        >
          {/* Using a simple square approach for cross-platform star */}
          <View
            style={{
              position: "absolute",
              width: s,
              height: s,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StarSVG size={s} filled={filled} color={color} emptyColor={emptyColor} />
          </View>
        </View>
      </View>
    </View>
  );
}

function StarSVG({
  size,
  filled,
  color,
  emptyColor,
}: {
  size: number;
  filled: boolean;
  color: string;
  emptyColor: string;
}) {
  return null;
}

// Simpler approach using text stars
export function StarDisplay({
  rating,
  maxStars = 5,
  size = 18,
  color = "#F5A623",
  emptyColor = "#DDD0B8",
  onRate,
}: StarRatingProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i < Math.round(rating);
        if (onRate) {
          return (
            <TouchableOpacity key={i} onPress={() => onRate(i + 1)} activeOpacity={0.7}>
              <StarChar filled={filled} size={size} color={color} emptyColor={emptyColor} />
            </TouchableOpacity>
          );
        }
        return (
          <StarChar key={i} filled={filled} size={size} color={color} emptyColor={emptyColor} />
        );
      })}
    </View>
  );
}

function StarChar({
  filled,
  size,
  color,
  emptyColor,
}: {
  filled: boolean;
  size: number;
  color: string;
  emptyColor: string;
}) {
  return (
    <View style={{ paddingHorizontal: 1 }}>
      <View
        style={{
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Star shape using border trick */}
        <View
          style={{
            width: size * 0.85,
            height: size * 0.85,
            backgroundColor: filled ? color : emptyColor,
            borderRadius: 2,
            transform: [{ rotate: "45deg" }],
          }}
        />
        <View
          style={{
            position: "absolute",
            width: size,
            height: size * 0.6,
            backgroundColor: filled ? color : emptyColor,
            borderRadius: 2,
          }}
        />
        <View
          style={{
            position: "absolute",
            width: size * 0.6,
            height: size,
            backgroundColor: filled ? color : emptyColor,
            borderRadius: 2,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
});
