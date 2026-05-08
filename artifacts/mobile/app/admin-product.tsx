import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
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

import { CATEGORIES, ProductCategory, ProductHighlight } from "@/constants/products";
import { useStore } from "@/contexts/StoreContext";
import { useColors } from "@/hooks/useColors";

export default function AdminProductScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { products, updateProduct, addCustomProduct, updateProductImage } = useStore();

  const isEditing = !!id;
  const product = id ? products.find((p) => p.id === id) : undefined;

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom + 20;

  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<ProductCategory>(product?.category ?? "Powders");
  const [quantity, setQuantity] = useState(product?.quantity ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [mrp, setMrp] = useState(product?.mrp?.toString() ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [howToUse, setHowToUse] = useState(product?.howToUse ?? "");
  const [ingredients, setIngredients] = useState(product?.ingredients ?? "");
  const [safetyInfo, setSafetyInfo] = useState(product?.safetyInfo ?? "");
  const [benefits, setBenefits] = useState<string[]>(
    product?.benefits && product.benefits.length > 0 ? product.benefits : [""]
  );
  const [highlights, setHighlights] = useState<ProductHighlight[]>(
    product?.highlights ?? []
  );
  const [imageUri, setImageUri] = useState<string | null>(product?.image ?? null);

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please allow photo library access.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const addBenefit = () => setBenefits((prev) => [...prev, ""]);
  const updateBenefit = (i: number, val: string) =>
    setBenefits((prev) => prev.map((b, idx) => (idx === i ? val : b)));
  const removeBenefit = (i: number) =>
    setBenefits((prev) => prev.filter((_, idx) => idx !== i));

  const addHighlight = () => setHighlights((prev) => [...prev, { label: "", value: "" }]);
  const updateHighlight = (i: number, field: "label" | "value", val: string) =>
    setHighlights((prev) =>
      prev.map((h, idx) => (idx === i ? { ...h, [field]: val } : h))
    );
  const removeHighlight = (i: number) =>
    setHighlights((prev) => prev.filter((_, idx) => idx !== i));

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter a product name.");
      return;
    }
    if (!quantity.trim()) {
      Alert.alert("Quantity required", "Please enter product size/quantity.");
      return;
    }
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      Alert.alert("Invalid price", "Please enter a valid selling price.");
      return;
    }
    const mrpNum = mrp.trim() ? parseFloat(mrp) : undefined;
    if (mrp.trim() && (isNaN(mrpNum!) || mrpNum! <= 0)) {
      Alert.alert("Invalid MRP", "Please enter a valid M.R.P. or leave it empty.");
      return;
    }

    const cleanBenefits = benefits.map((b) => b.trim()).filter(Boolean);
    const cleanHighlights = highlights.filter((h) => h.label.trim() && h.value.trim());

    const data = {
      name: name.trim(),
      category,
      quantity: quantity.trim(),
      price: priceNum,
      mrp: mrpNum,
      description: description.trim() || `${name.trim()} — an authentic Ayurvedic product.`,
      howToUse: howToUse.trim() || undefined,
      ingredients: ingredients.trim() || undefined,
      safetyInfo: safetyInfo.trim() || undefined,
      benefits: cleanBenefits.length > 0 ? cleanBenefits : ["Natural", "Authentic", "Ayurvedic"],
      highlights: cleanHighlights.length > 0 ? cleanHighlights : undefined,
    };

    if (isEditing && id) {
      updateProduct(id, data);
      if (imageUri && imageUri !== product?.image) {
        updateProductImage(id, imageUri);
      }
      Alert.alert("Saved", "Product updated successfully.");
    } else {
      const newId = addCustomProduct({ ...data, image: imageUri });
      if (imageUri) {
        updateProductImage(newId, imageUri);
      }
      Alert.alert("Added", "New product added successfully.");
    }

    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 8, backgroundColor: colors.primary },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? "Edit Product" : "Add New Product"}
        </Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveHeaderBtn}>
          <Text style={styles.saveHeaderBtnText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding + 20 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Image Picker */}
        <View style={styles.imagePicker}>
          <TouchableOpacity
            style={[styles.imageArea, { backgroundColor: colors.muted, borderColor: colors.border }]}
            onPress={handlePickImage}
          >
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.productImage} resizeMode="cover" />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Feather name="camera" size={32} color={colors.mutedForeground} />
                <Text style={[styles.imagePlaceholderText, { color: colors.mutedForeground }]}>
                  Tap to add photo
                </Text>
              </View>
            )}
          </TouchableOpacity>
          {imageUri && (
            <TouchableOpacity
              style={styles.removeImageBtn}
              onPress={() => setImageUri(null)}
            >
              <Text style={[styles.removeImageText, { color: colors.destructive }]}>
                Remove photo
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Basic Info Section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Basic Information</Text>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Product Name *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
              placeholder="e.g. Bhringraj Powder"
              placeholderTextColor={colors.mutedForeground}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryChips}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: category === cat ? colors.primary : colors.muted,
                      borderColor: category === cat ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: category === cat ? "#fff" : colors.foreground },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.rowFields}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>Size / Qty *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                placeholder="e.g. 250g"
                placeholderTextColor={colors.mutedForeground}
                value={quantity}
                onChangeText={setQuantity}
              />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>Price (₹) *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                placeholder="e.g. 299"
                placeholderTextColor={colors.mutedForeground}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                M.R.P. (₹){" "}
                <Text style={[styles.optTag, { color: colors.mutedForeground }]}>opt</Text>
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                placeholder="e.g. 399"
                placeholderTextColor={colors.mutedForeground}
                value={mrp}
                onChangeText={setMrp}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
              placeholder="Brief product description..."
              placeholderTextColor={colors.mutedForeground}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Benefits */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>Key Benefits</Text>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: colors.primary + "18" }]}
              onPress={addBenefit}
            >
              <Feather name="plus" size={14} color={colors.primary} />
              <Text style={[styles.addBtnText, { color: colors.primary }]}>Add</Text>
            </TouchableOpacity>
          </View>
          {benefits.map((b, i) => (
            <View key={i} style={styles.listItemRow}>
              <Feather name="check-circle" size={14} color={colors.primary} style={{ marginTop: 13 }} />
              <TextInput
                style={[styles.input, { flex: 1, backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                placeholder={`Benefit ${i + 1}`}
                placeholderTextColor={colors.mutedForeground}
                value={b}
                onChangeText={(v) => updateBenefit(i, v)}
              />
              {benefits.length > 1 && (
                <TouchableOpacity
                  style={[styles.removeItemBtn, { backgroundColor: "#FFEBEE" }]}
                  onPress={() => removeBenefit(i)}
                >
                  <Feather name="x" size={14} color="#C62828" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Highlights */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>Top Highlights</Text>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: colors.primary + "18" }]}
              onPress={addHighlight}
            >
              <Feather name="plus" size={14} color={colors.primary} />
              <Text style={[styles.addBtnText, { color: colors.primary }]}>Add</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
            e.g. Brand → Peddi Laxmaiah Store, Skin Type → All
          </Text>
          {highlights.map((h, i) => (
            <View key={i} style={styles.highlightItemRow}>
              <View style={styles.highlightInputs}>
                <TextInput
                  style={[styles.input, { flex: 1, backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                  placeholder="Label"
                  placeholderTextColor={colors.mutedForeground}
                  value={h.label}
                  onChangeText={(v) => updateHighlight(i, "label", v)}
                />
                <TextInput
                  style={[styles.input, { flex: 1.5, backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
                  placeholder="Value"
                  placeholderTextColor={colors.mutedForeground}
                  value={h.value}
                  onChangeText={(v) => updateHighlight(i, "value", v)}
                />
              </View>
              <TouchableOpacity
                style={[styles.removeItemBtn, { backgroundColor: "#FFEBEE" }]}
                onPress={() => removeHighlight(i)}
              >
                <Feather name="x" size={14} color="#C62828" />
              </TouchableOpacity>
            </View>
          ))}
          {highlights.length === 0 && (
            <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
              No highlights added yet.
            </Text>
          )}
        </View>

        {/* Product Details */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Product Details</Text>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              How to Use{" "}
              <Text style={[styles.optTag, { color: colors.mutedForeground }]}>optional</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
              placeholder="Usage instructions..."
              placeholderTextColor={colors.mutedForeground}
              value={howToUse}
              onChangeText={setHowToUse}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Ingredients{" "}
              <Text style={[styles.optTag, { color: colors.mutedForeground }]}>optional</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
              placeholder="List of ingredients..."
              placeholderTextColor={colors.mutedForeground}
              value={ingredients}
              onChangeText={setIngredients}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Safety Information{" "}
              <Text style={[styles.optTag, { color: colors.mutedForeground }]}>optional</Text>
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, borderColor: colors.border, color: colors.foreground }]}
              placeholder="e.g. For external use only"
              placeholderTextColor={colors.mutedForeground}
              value={safetyInfo}
              onChangeText={setSafetyInfo}
            />
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          onPress={handleSave}
        >
          <Feather name={isEditing ? "check" : "plus-circle"} size={18} color="#fff" />
          <Text style={styles.saveBtnText}>
            {isEditing ? "Save Changes" : "Add Product"}
          </Text>
        </TouchableOpacity>

        {isEditing && product?.isCustom && (
          <Text style={[styles.deleteNote, { color: colors.mutedForeground }]}>
            To remove this product, use the Admin Products tab.
          </Text>
        )}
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
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  saveHeaderBtn: {
    backgroundColor: "rgba(255,255,255,0.22)",
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
  },
  saveHeaderBtnText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  content: {
    padding: 16,
    gap: 16,
  },
  imagePicker: {
    alignItems: "center",
    gap: 8,
  },
  imageArea: {
    width: 140,
    height: 140,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    alignItems: "center",
    gap: 8,
  },
  imagePlaceholderText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  removeImageBtn: {
    paddingVertical: 4,
  },
  removeImageText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  field: { gap: 6 },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  optTag: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  textArea: {
    height: 100,
    paddingTop: 11,
  },
  rowFields: {
    flexDirection: "row",
    gap: 8,
  },
  categoryChips: {
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  addBtnText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  listItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  highlightItemRow: {
    gap: 6,
  },
  highlightInputs: {
    flexDirection: "row",
    gap: 6,
  },
  removeItemBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    alignSelf: "center",
  },
  hintText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
    marginTop: -6,
  },
  emptyHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingVertical: 8,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
  },
  saveBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  deleteNote: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
