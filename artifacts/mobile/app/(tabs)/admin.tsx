import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useStore } from "@/contexts/StoreContext";
import { useColors } from "@/hooks/useColors";

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isAdminLoggedIn, adminLogin, adminLogout, products, toggleOutOfStock, isOutOfStock, updateProductImage } = useStore();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const handleLogin = () => {
    const ok = adminLogin(password);
    if (!ok) {
      setError("Incorrect password. Please try again.");
    } else {
      setError("");
      setPassword("");
    }
  };

  const handlePickImage = async (productId: string) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow photo library access to change product images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      updateProductImage(productId, result.assets[0].uri);
    }
  };

  if (!isAdminLoggedIn) {
    return (
      <View style={[styles.loginContainer, { backgroundColor: colors.background, paddingTop: topPadding + 40 }]}>
        <View style={[styles.loginCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.lockIcon, { backgroundColor: colors.primary + "18" }]}>
            <Feather name="lock" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.loginTitle, { color: colors.foreground }]}>
            Admin Login
          </Text>
          <Text style={[styles.loginSub, { color: colors.mutedForeground }]}>
            Enter your password to manage products
          </Text>

          <TextInput
            style={[
              styles.passwordInput,
              {
                backgroundColor: colors.muted,
                borderColor: error ? colors.destructive : colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="Enter password"
            placeholderTextColor={colors.mutedForeground}
            secureTextEntry
            value={password}
            onChangeText={(t) => { setPassword(t); setError(""); }}
            onSubmitEditing={handleLogin}
          />

          {error ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>
              {error}
            </Text>
          ) : null}

          <TouchableOpacity
            style={[styles.loginBtn, { backgroundColor: colors.primary }]}
            onPress={handleLogin}
          >
            <Text style={styles.loginBtnText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Admin Header */}
      <View style={[styles.adminHeader, { paddingTop: topPadding + 12, backgroundColor: colors.primary }]}>
        <Text style={styles.adminTitle}>Admin Panel</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={adminLogout}>
          <Feather name="log-out" size={18} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.listHeader, { color: colors.mutedForeground, backgroundColor: colors.muted }]}>
        {products.length} products — toggle Out of Stock or change photos
      </Text>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80,
        }}
        renderItem={({ item }) => {
          const outOfStock = isOutOfStock(item.id);
          return (
            <View style={[styles.productRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
              {/* Thumbnail */}
              <TouchableOpacity
                style={[styles.thumb, { backgroundColor: colors.muted }]}
                onPress={() => handlePickImage(item.id)}
              >
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.thumbImage} />
                ) : (
                  <Feather name="camera" size={20} color={colors.mutedForeground} />
                )}
                <View style={styles.editBadge}>
                  <Feather name="edit-2" size={10} color="#fff" />
                </View>
              </TouchableOpacity>

              {/* Info */}
              <View style={styles.productInfo}>
                <Text style={[styles.productName, { color: colors.foreground }]} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={[styles.productMeta, { color: colors.mutedForeground }]}>
                  {item.quantity} · ₹{item.price}
                </Text>
              </View>

              {/* Toggle */}
              <View style={styles.toggleArea}>
                {outOfStock && (
                  <Text style={[styles.stockLabel, { color: colors.destructive }]}>
                    Out
                  </Text>
                )}
                <Switch
                  value={outOfStock}
                  onValueChange={() => toggleOutOfStock(item.id)}
                  trackColor={{ false: colors.border, true: colors.destructive + "88" }}
                  thumbColor={outOfStock ? colors.destructive : colors.mutedForeground}
                />
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loginContainer: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  loginCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 14,
  },
  lockIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  loginTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  loginSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  passwordInput: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
  errorText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  loginBtn: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 4,
  },
  loginBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  adminHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  adminTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  logoutText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  listHeader: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    paddingHorizontal: 16,
    paddingVertical: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  thumbImage: {
    width: 52,
    height: 52,
    borderRadius: 10,
  },
  editBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    backgroundColor: "#1B5E20",
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: { flex: 1 },
  productName: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    lineHeight: 19,
  },
  productMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  toggleArea: {
    alignItems: "center",
    gap: 2,
  },
  stockLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
});
