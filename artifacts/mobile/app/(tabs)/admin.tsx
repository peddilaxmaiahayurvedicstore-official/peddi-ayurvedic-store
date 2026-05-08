import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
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
import { useUser } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";

type AdminTab = "products" | "reviews";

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

export default function AdminScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    isAdminLoggedIn,
    adminLogin,
    adminLogout,
    products,
    toggleOutOfStock,
    isOutOfStock,
    updateProductImage,
    removeCustomProduct,
    reviews,
    deleteReview,
  } = useStore();
  const { user, signOut } = useUser();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [showPassword, setShowPassword] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; type: "review" | "product" } | null>(null);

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

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "review") {
      deleteReview(deleteTarget.id);
    } else {
      removeCustomProduct(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  if (!isAdminLoggedIn) {
    return (
      <View
        style={[
          styles.loginContainer,
          { backgroundColor: colors.background, paddingTop: topPadding + 40 },
        ]}
      >
        <View
          style={[
            styles.loginCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.lockIcon, { backgroundColor: colors.primary + "18" }]}>
            <Feather name="lock" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.loginTitle, { color: colors.foreground }]}>
            Admin Login
          </Text>
          <Text style={[styles.loginSub, { color: colors.mutedForeground }]}>
            Enter your password to manage products & reviews
          </Text>

          <View style={styles.passwordRow}>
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
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                setError("");
              }}
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
              style={[styles.eyeBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
              onPress={() => setShowPassword((v) => !v)}
            >
              <Feather
                name={showPassword ? "eye-off" : "eye"}
                size={18}
                color={colors.mutedForeground}
              />
            </TouchableOpacity>
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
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
      {/* Delete Confirmation Modal */}
      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.modalIconWrap, { backgroundColor: "#FFEBEE" }]}>
              <Feather name="trash-2" size={24} color="#C62828" />
            </View>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {deleteTarget?.type === "product" ? "Remove Product" : "Delete Review"}
            </Text>
            <Text style={[styles.modalBody, { color: colors.mutedForeground }]}>
              {deleteTarget?.type === "product"
                ? `Remove "${deleteTarget?.name}" from the store?`
                : `Remove review by "${deleteTarget?.name}"?`}
              {"\n"}This cannot be undone.
            </Text>
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { borderColor: colors.border, backgroundColor: colors.muted }]}
                onPress={() => setDeleteTarget(null)}
              >
                <Text style={[styles.modalCancelText, { color: colors.foreground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalDeleteBtn} onPress={confirmDelete}>
                <Feather name="trash-2" size={14} color="#fff" />
                <Text style={styles.modalDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Admin Header */}
      <View
        style={[
          styles.adminHeader,
          { paddingTop: topPadding + 12, backgroundColor: colors.primary },
        ]}
      >
        <View>
          <Text style={styles.adminTitle}>Admin Panel</Text>
          {user && (
            <Text style={styles.adminSubtitle}>Signed in as {user.name}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={adminLogout}>
          <Feather name="log-out" size={18} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Segment Control */}
      <View style={[styles.segmentBar, { backgroundColor: colors.muted, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[
            styles.segment,
            activeTab === "products" && { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => setActiveTab("products")}
        >
          <Feather
            name="grid"
            size={15}
            color={activeTab === "products" ? colors.primary : colors.mutedForeground}
          />
          <Text
            style={[
              styles.segmentText,
              { color: activeTab === "products" ? colors.primary : colors.mutedForeground },
            ]}
          >
            Products ({products.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.segment,
            activeTab === "reviews" && { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => setActiveTab("reviews")}
        >
          <Feather
            name="star"
            size={15}
            color={activeTab === "reviews" ? colors.primary : colors.mutedForeground}
          />
          <Text
            style={[
              styles.segmentText,
              { color: activeTab === "reviews" ? colors.primary : colors.mutedForeground },
            ]}
          >
            Reviews ({reviews.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Products Tab */}
      {activeTab === "products" && (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80,
          }}
          ListHeaderComponent={
            <TouchableOpacity
              style={[styles.addProductBtn, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}
              onPress={() => router.push("/admin-product")}
            >
              <Feather name="plus-circle" size={18} color={colors.primary} />
              <Text style={[styles.addProductBtnText, { color: colors.primary }]}>
                Add New Product
              </Text>
            </TouchableOpacity>
          }
          renderItem={({ item }) => {
            const outOfStock = isOutOfStock(item.id);
            return (
              <View
                style={[
                  styles.productRow,
                  { backgroundColor: colors.card, borderBottomColor: colors.border },
                ]}
              >
                {/* Image thumbnail */}
                <TouchableOpacity
                  style={[styles.thumb, { backgroundColor: colors.muted }]}
                  onPress={() => handlePickImage(item.id)}
                >
                  {item.image ? (
                    <Image source={{ uri: item.image }} style={styles.thumbImage} />
                  ) : (
                    <Feather name="camera" size={20} color={colors.mutedForeground} />
                  )}
                  <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
                    <Feather name="edit-2" size={10} color="#fff" />
                  </View>
                </TouchableOpacity>

                {/* Product info */}
                <View style={styles.productInfo}>
                  <Text
                    style={[styles.productName, { color: colors.foreground }]}
                    numberOfLines={2}
                  >
                    {item.name}
                  </Text>
                  <View style={styles.priceMeta}>
                    <Text style={[styles.productPrice, { color: colors.primary }]}>
                      ₹{item.price}
                    </Text>
                    {item.mrp && item.mrp > item.price && (
                      <Text style={[styles.productMrp, { color: colors.mutedForeground }]}>
                        ₹{item.mrp}
                      </Text>
                    )}
                  </View>
                  <Text style={[styles.productMeta, { color: colors.mutedForeground }]}>
                    {item.quantity} · {item.category}
                    {item.isCustom ? " · Custom" : ""}
                  </Text>
                </View>

                {/* Actions */}
                <View style={styles.actionArea}>
                  {/* Edit button */}
                  <TouchableOpacity
                    style={[styles.editBtn, { backgroundColor: colors.primary + "18" }]}
                    onPress={() =>
                      router.push({ pathname: "/admin-product", params: { id: item.id } })
                    }
                  >
                    <Feather name="edit-3" size={15} color={colors.primary} />
                  </TouchableOpacity>

                  {/* Out of stock toggle */}
                  {outOfStock && (
                    <Text style={[styles.stockLabel, { color: colors.destructive }]}>Out</Text>
                  )}
                  <Switch
                    value={outOfStock}
                    onValueChange={() => toggleOutOfStock(item.id)}
                    trackColor={{ false: colors.border, true: colors.destructive + "88" }}
                    thumbColor={outOfStock ? colors.destructive : colors.mutedForeground}
                  />

                  {/* Delete (only for custom products) */}
                  {item.isCustom && (
                    <TouchableOpacity
                      style={[styles.deleteBtn, { backgroundColor: "#FFEBEE" }]}
                      onPress={() =>
                        setDeleteTarget({ id: item.id, name: item.name, type: "product" })
                      }
                    >
                      <Feather name="trash-2" size={15} color="#C62828" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Reviews Tab */}
      {activeTab === "reviews" && (
        <FlatList
          data={reviews}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80,
          }}
          ListEmptyComponent={
            <View style={styles.emptyReviews}>
              <Feather name="star" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No customer reviews yet
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.reviewRow,
                { backgroundColor: colors.card, borderBottomColor: colors.border },
              ]}
            >
              <View style={[styles.reviewAvatar, { backgroundColor: colors.primary + "20" }]}>
                <Text style={[styles.reviewAvatarText, { color: colors.primary }]}>
                  {item.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.reviewContent}>
                <View style={styles.reviewTopRow}>
                  <Text style={[styles.reviewName, { color: colors.foreground }]}>
                    {item.name}
                  </Text>
                  <Text style={[styles.reviewDate, { color: colors.mutedForeground }]}>
                    {formatDate(item.date)}
                  </Text>
                </View>
                <View style={styles.reviewStars}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Text
                      key={i}
                      style={[
                        styles.reviewStar,
                        { color: i < item.rating ? "#F5A623" : colors.border },
                      ]}
                    >
                      ★
                    </Text>
                  ))}
                  {item.title && (
                    <Text style={[styles.reviewTitle, { color: colors.foreground }]}>
                      {" "}{item.title}
                    </Text>
                  )}
                </View>
                <Text
                  style={[styles.reviewMessage, { color: colors.mutedForeground }]}
                  numberOfLines={3}
                >
                  "{item.message}"
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.deleteBtn, { backgroundColor: "#FFEBEE" }]}
                onPress={() =>
                  setDeleteTarget({ id: item.id, name: item.name, type: "review" })
                }
              >
                <Feather name="trash-2" size={16} color="#C62828" />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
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
  loginTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  loginSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  passwordRow: {
    flexDirection: "row",
    width: "100%",
    gap: 8,
    alignItems: "center",
  },
  passwordInput: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  eyeBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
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
  loginBtnText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#fff" },
  adminHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  adminTitle: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  adminSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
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
  logoutText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },
  segmentBar: {
    flexDirection: "row",
    padding: 6,
    gap: 4,
    borderBottomWidth: 1,
  },
  segment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  segmentText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  addProductBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    margin: 12,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  addProductBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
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
    flexShrink: 0,
  },
  thumbImage: { width: 52, height: 52, borderRadius: 10 },
  editBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: { flex: 1 },
  productName: { fontSize: 14, fontFamily: "Inter_500Medium", lineHeight: 19 },
  priceMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  productPrice: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  productMrp: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textDecorationLine: "line-through",
  },
  productMeta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  actionArea: {
    alignItems: "center",
    gap: 4,
    flexShrink: 0,
  },
  editBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  stockLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  reviewAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  reviewAvatarText: { fontSize: 17, fontFamily: "Inter_700Bold" },
  reviewContent: { flex: 1, gap: 3 },
  reviewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  reviewName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  reviewDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  reviewStars: { flexDirection: "row", alignItems: "center" },
  reviewStar: { fontSize: 14 },
  reviewTitle: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    marginLeft: 4,
  },
  reviewMessage: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
    fontStyle: "italic",
    marginTop: 2,
  },
  emptyReviews: {
    alignItems: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalBox: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  modalBody: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },
  modalBtns: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  modalCancelText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  modalDeleteBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "#C62828",
  },
  modalDeleteText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
