import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  Platform,
  ScrollView,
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

const { width } = Dimensions.get("window");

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

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, signOut, updateProfile } = useUser();
  const { products, reviews, getUserReview, favoriteIds, isFavorite } = useStore();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom + 80;

  const userKey = user?.email || user?.name || "";
  const userReview = getUserReview(userKey);

  const favoriteProducts = products.filter((p) => isFavorite(p.id)).slice(0, 6);

  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [editName, setEditName] = useState(user?.name ?? "");
  const [editEmail, setEditEmail] = useState(user?.email ?? "");
  const [editPhone, setEditPhone] = useState(user?.phone ?? "");
  const [signOutConfirm, setSignOutConfirm] = useState(false);

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }
    await updateProfile({
      name: editName.trim(),
      email: editEmail.trim(),
      phone: editPhone.trim() || undefined,
    });
    setEditProfileVisible(false);
  };

  const handleSignOut = async () => {
    setSignOutConfirm(false);
    await signOut();
  };

  if (!user) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Edit Profile Modal */}
      <Modal
        visible={editProfileVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditProfileVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setEditProfileVisible(false)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalField}>
              <Text style={[styles.modalLabel, { color: colors.foreground }]}>Name *</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                value={editName}
                onChangeText={setEditName}
                placeholder="Full name"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>
            <View style={styles.modalField}>
              <Text style={[styles.modalLabel, { color: colors.foreground }]}>Email</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="your@email.com"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <View style={styles.modalField}>
              <Text style={[styles.modalLabel, { color: colors.foreground }]}>Phone</Text>
              <TextInput
                style={[styles.modalInput, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="+91 98765 43210"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="phone-pad"
              />
            </View>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              onPress={handleSaveProfile}
            >
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Sign Out Confirm Modal */}
      <Modal
        visible={signOutConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setSignOutConfirm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.confirmIconWrap, { backgroundColor: colors.primary + "15" }]}>
              <Feather name="log-out" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.foreground, textAlign: "center" }]}>
              Sign Out?
            </Text>
            <Text style={[styles.confirmSub, { color: colors.mutedForeground }]}>
              You can sign back in quickly with your saved profile.
            </Text>
            <View style={styles.confirmBtns}>
              <TouchableOpacity
                style={[styles.cancelBtn, { borderColor: colors.border, backgroundColor: colors.muted }]}
                onPress={() => setSignOutConfirm(false)}
              >
                <Text style={[styles.cancelBtnText, { color: colors.foreground }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.signOutBtn, { backgroundColor: colors.primary }]}
                onPress={handleSignOut}
              >
                <Text style={styles.signOutBtnText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPadding + 12, backgroundColor: colors.primary }]}>
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <View style={styles.avatarLg}>
                <Text style={styles.avatarLgText}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View>
                <Text style={styles.userName}>{user.name}</Text>
                {user.email ? (
                  <Text style={styles.userEmail}>{user.email}</Text>
                ) : null}
                {user.phone ? (
                  <View style={styles.phoneRow}>
                    <Feather name="phone" size={11} color="rgba(255,255,255,0.7)" />
                    <Text style={styles.userPhone}>{user.phone}</Text>
                  </View>
                ) : null}
              </View>
            </View>
            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={() => {
                setEditName(user.name);
                setEditEmail(user.email ?? "");
                setEditPhone(user.phone ?? "");
                setEditProfileVisible(true);
              }}
            >
              <Feather name="edit-2" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* My Review */}
        <View style={[styles.section, { backgroundColor: colors.background }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Feather name="star" size={16} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>My Review</Text>
            </View>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/add-review")}
            >
              <Feather name={userReview ? "edit-3" : "plus"} size={13} color="#fff" />
              <Text style={styles.actionBtnText}>
                {userReview ? "Edit Review" : "Write a Review"}
              </Text>
            </TouchableOpacity>
          </View>

          {userReview ? (
            <View style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.reviewTopRow}>
                <View style={styles.reviewStars}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Text
                      key={i}
                      style={{ fontSize: 16, color: i < userReview.rating ? "#F5A623" : colors.border }}
                    >
                      ★
                    </Text>
                  ))}
                  <Text style={[styles.reviewRatingText, { color: colors.mutedForeground }]}>
                    {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][userReview.rating]}
                  </Text>
                </View>
                <Text style={[styles.reviewDate, { color: colors.mutedForeground }]}>
                  {formatDate(userReview.date)}
                </Text>
              </View>
              {userReview.title && (
                <Text style={[styles.reviewTitle, { color: colors.foreground }]}>
                  {userReview.title}
                </Text>
              )}
              <Text style={[styles.reviewMessage, { color: colors.mutedForeground }]}>
                "{userReview.message}"
              </Text>
            </View>
          ) : (
            <View style={[styles.emptyBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
              <Feather name="star" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                You haven't reviewed yet. Share your experience!
              </Text>
            </View>
          )}
        </View>

        {/* My Favourites */}
        <View style={[styles.section, { backgroundColor: colors.background }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Feather name="heart" size={16} color="#E53935" />
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                My Favourites
              </Text>
            </View>
            {favoriteIds.size > 0 && (
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/products")}
              >
                <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
              </TouchableOpacity>
            )}
          </View>

          {favoriteProducts.length > 0 ? (
            <View style={styles.favoritesGrid}>
              {favoriteProducts.map((product) => {
                const img = CATEGORY_IMAGES[product.category];
                return (
                  <TouchableOpacity
                    key={product.id}
                    style={[styles.favoriteItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() =>
                      router.push({ pathname: "/product/[id]", params: { id: product.id } })
                    }
                  >
                    <Image
                      source={product.image ? { uri: product.image } : img}
                      style={styles.favoriteImage}
                      resizeMode="cover"
                    />
                    <View style={styles.favoriteInfo}>
                      <Text style={[styles.favoriteName, { color: colors.foreground }]} numberOfLines={2}>
                        {product.name}
                      </Text>
                      <Text style={[styles.favoritePrice, { color: colors.primary }]}>
                        ₹{product.price}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View style={[styles.emptyBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
              <Feather name="heart" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No favourites yet. Tap the ♥ on any product to save it.
              </Text>
            </View>
          )}
        </View>

        {/* Order History placeholder */}
        <View style={[styles.section, { backgroundColor: colors.background }]}>
          <View style={styles.sectionTitleRow}>
            <Feather name="clock" size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Order History</Text>
          </View>
          <View style={[styles.emptyBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Feather name="shopping-bag" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Orders placed via WhatsApp are shown here once we add order tracking.
            </Text>
            <TouchableOpacity
              style={[styles.whatsappBtn, { backgroundColor: "#25D366" }]}
              onPress={() => router.push("/(tabs)/consult")}
            >
              <Feather name="message-circle" size={14} color="#fff" />
              <Text style={styles.whatsappBtnText}>Contact via WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Account Section */}
        <View style={[styles.section, { backgroundColor: colors.background }]}>
          <View style={styles.sectionTitleRow}>
            <Feather name="settings" size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Account</Text>
          </View>

          <View style={[styles.accountCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity
              style={styles.accountRow}
              onPress={() => {
                setEditName(user.name);
                setEditEmail(user.email ?? "");
                setEditPhone(user.phone ?? "");
                setEditProfileVisible(true);
              }}
            >
              <Feather name="user" size={18} color={colors.primary} />
              <Text style={[styles.accountRowText, { color: colors.foreground }]}>Edit Profile</Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
            <TouchableOpacity
              style={styles.accountRow}
              onPress={() => router.push("/add-review")}
            >
              <Feather name="edit-3" size={18} color={colors.primary} />
              <Text style={[styles.accountRowText, { color: colors.foreground }]}>
                {userReview ? "Edit My Review" : "Write a Review"}
              </Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
            <TouchableOpacity
              style={styles.accountRow}
              onPress={() => setSignOutConfirm(true)}
            >
              <Feather name="log-out" size={18} color="#E53935" />
              <Text style={[styles.accountRowText, { color: "#E53935" }]}>Sign Out</Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: 20 },
  headerContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  avatarLg: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },
  avatarLgText: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  userName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  userEmail: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  userPhone: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
  },
  editProfileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  section: {
    padding: 20,
    gap: 12,
    borderBottomWidth: 8,
    borderBottomColor: "#F0EDE6",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  actionBtnText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  reviewCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  reviewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  reviewStars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  reviewRatingText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginLeft: 6,
  },
  reviewDate: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  reviewTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  reviewMessage: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    fontStyle: "italic",
  },
  emptyBox: {
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  favoritesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  favoriteItem: {
    width: (width - 50) / 3,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  favoriteImage: {
    width: "100%",
    height: 80,
  },
  favoriteInfo: {
    padding: 8,
    gap: 2,
  },
  favoriteName: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    lineHeight: 15,
  },
  favoritePrice: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  whatsappBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 4,
  },
  whatsappBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  accountCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  accountRowText: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  rowDivider: {
    height: 1,
    marginLeft: 46,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalBox: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    gap: 14,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  modalField: { gap: 6 },
  modalLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  confirmIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 4,
  },
  confirmSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },
  confirmBtns: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  signOutBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  signOutBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
