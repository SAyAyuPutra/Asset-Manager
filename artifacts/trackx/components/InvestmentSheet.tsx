import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CategoryPicker from "@/components/CategoryPicker";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { formatINRFull, todayISO } from "@/lib/format";
import type { Investment } from "@/types";
import { RUPEES_PER_CIRCLE } from "@/types";

interface Props {
  visible: boolean;
  onClose: () => void;
  selectedCircles: number[];
  editing?: Investment | null;
  onSaved?: (id: string) => void;
}

export default function InvestmentSheet({
  visible,
  onClose,
  selectedCircles,
  editing,
  onSaved,
}: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { categories, addCategory, addInvestment, updateInvestment } = useApp();

  const [name, setName] = useState("");
  const [date, setDate] = useState(todayISO());
  const [count, setCount] = useState("0");
  const [categoryId, setCategoryId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [reference, setReference] = useState("");
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      setName(editing.name);
      setDate(editing.date);
      setCount(String(editing.circleNumbers.length));
      setCategoryId(editing.categoryId);
      setNotes(editing.notes ?? "");
      setReference(editing.referenceLink ?? "");
      setPhotoUri(editing.photoUri);
    } else {
      setName("");
      setDate(todayISO());
      setCount(String(selectedCircles.length || 1));
      setCategoryId(categories[0]?.id ?? "");
      setNotes("");
      setReference("");
      setPhotoUri(undefined);
    }
    setError(null);
  }, [visible, editing, selectedCircles, categories]);

  const numCircles = Math.max(0, parseInt(count, 10) || 0);
  const amount = numCircles * RUPEES_PER_CIRCLE;

  const finalCircles = useMemo(() => {
    if (editing) {
      // For edit, use existing circles unless count changed
      if (numCircles === editing.circleNumbers.length) {
        return editing.circleNumbers;
      }
      // User changed count: keep first N or extend
      if (numCircles < editing.circleNumbers.length) {
        return editing.circleNumbers.slice(0, numCircles);
      }
      return editing.circleNumbers;
    }
    if (selectedCircles.length === 0) return [];
    if (numCircles === selectedCircles.length) return selectedCircles;
    if (numCircles < selectedCircles.length) {
      return selectedCircles.slice(0, numCircles);
    }
    return selectedCircles;
  }, [editing, selectedCircles, numCircles]);

  const handlePickImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setError("Photo library permission required");
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.7,
        allowsEditing: false,
      });
      if (!res.canceled && res.assets[0]) {
        setPhotoUri(res.assets[0].uri);
      }
    } catch {
      setError("Could not open image picker");
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError("Asset name is required");
      return;
    }
    if (!categoryId) {
      setError("Please select a category");
      return;
    }
    if (finalCircles.length === 0) {
      setError("At least 1 circle is required");
      return;
    }

    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    if (editing) {
      updateInvestment(editing.id, {
        name: name.trim(),
        date,
        circleNumbers: finalCircles,
        categoryId,
        notes: notes.trim() || undefined,
        referenceLink: reference.trim() || undefined,
        photoUri,
      });
      onSaved?.(editing.id);
    } else {
      const inv = addInvestment({
        name: name.trim(),
        date,
        circleNumbers: finalCircles,
        categoryId,
        notes: notes.trim() || undefined,
        referenceLink: reference.trim() || undefined,
        photoUri,
      });
      if (inv) onSaved?.(inv.id);
    }
    onClose();
  };

  const handleAddCategory = (newName: string, color: string) => {
    const cat = addCategory(newName, color);
    setCategoryId(cat.id);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: c.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: c.background,
              paddingBottom: insets.bottom + 16,
              maxHeight: "92%",
            },
          ]}
        >
          <View style={styles.handle}>
            <View style={[styles.handleBar, { backgroundColor: c.border }]} />
          </View>

          <View style={styles.header}>
            <Text style={[styles.title, { color: c.foreground }]}>
              {editing ? "Edit Investment" : "New Investment"}
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
                padding: 4,
              })}
            >
              <Feather name="x" size={22} color={c.mutedForeground} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: c.secondary, borderColor: c.border },
              ]}
            >
              <View>
                <Text
                  style={[styles.summaryLabel, { color: c.secondaryForeground }]}
                >
                  Investment value
                </Text>
                <Text
                  style={[styles.summaryAmount, { color: c.primary }]}
                >
                  {formatINRFull(amount)}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text
                  style={[styles.summaryLabel, { color: c.secondaryForeground }]}
                >
                  Circles
                </Text>
                <Text style={[styles.summaryCount, { color: c.foreground }]}>
                  {numCircles}
                </Text>
              </View>
            </View>

            <Field label="Asset Name" colors={c}>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. HDFC Bank, Bitcoin, Plot in Pune"
                placeholderTextColor={c.mutedForeground}
                style={[
                  styles.input,
                  {
                    color: c.foreground,
                    backgroundColor: c.card,
                    borderColor: c.border,
                  },
                ]}
              />
            </Field>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Field label="Date" colors={c}>
                  <TextInput
                    value={date}
                    onChangeText={setDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={c.mutedForeground}
                    style={[
                      styles.input,
                      {
                        color: c.foreground,
                        backgroundColor: c.card,
                        borderColor: c.border,
                      },
                    ]}
                  />
                </Field>
              </View>
              <View style={{ width: 110 }}>
                <Field label="Circles" colors={c}>
                  <TextInput
                    value={count}
                    onChangeText={(v) => setCount(v.replace(/[^0-9]/g, ""))}
                    keyboardType="number-pad"
                    style={[
                      styles.input,
                      {
                        color: c.foreground,
                        backgroundColor: c.card,
                        borderColor: c.border,
                      },
                    ]}
                  />
                </Field>
              </View>
            </View>

            <Field label="Category" colors={c}>
              <CategoryPicker
                selectedId={categoryId}
                onSelect={setCategoryId}
                onAdd={handleAddCategory}
              />
            </Field>

            <Field label="Notes (optional)" colors={c}>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Add a note..."
                placeholderTextColor={c.mutedForeground}
                multiline
                numberOfLines={3}
                style={[
                  styles.input,
                  styles.multiline,
                  {
                    color: c.foreground,
                    backgroundColor: c.card,
                    borderColor: c.border,
                  },
                ]}
              />
            </Field>

            <Field label="Reference Link (optional)" colors={c}>
              <TextInput
                value={reference}
                onChangeText={setReference}
                placeholder="https://..."
                placeholderTextColor={c.mutedForeground}
                autoCapitalize="none"
                keyboardType="url"
                style={[
                  styles.input,
                  {
                    color: c.foreground,
                    backgroundColor: c.card,
                    borderColor: c.border,
                  },
                ]}
              />
            </Field>

            <Field label="Photo / Receipt (optional)" colors={c}>
              {photoUri ? (
                <View style={styles.photoWrap}>
                  <Image source={{ uri: photoUri }} style={styles.photo} />
                  <Pressable
                    onPress={() => setPhotoUri(undefined)}
                    style={[
                      styles.photoRemove,
                      { backgroundColor: c.destructive },
                    ]}
                  >
                    <Feather
                      name="x"
                      size={14}
                      color={c.destructiveForeground}
                    />
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={handlePickImage}
                  style={({ pressed }) => [
                    styles.photoBtn,
                    {
                      backgroundColor: c.card,
                      borderColor: c.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Feather name="image" size={18} color={c.mutedForeground} />
                  <Text
                    style={[styles.photoBtnText, { color: c.mutedForeground }]}
                  >
                    Attach photo
                  </Text>
                </Pressable>
              )}
            </Field>

            {error && (
              <View
                style={[
                  styles.errorBox,
                  { backgroundColor: c.destructive + "15" },
                ]}
              >
                <Feather name="alert-circle" size={14} color={c.destructive} />
                <Text style={[styles.errorText, { color: c.destructive }]}>
                  {error}
                </Text>
              </View>
            )}
          </ScrollView>

          <View
            style={[
              styles.footer,
              { borderTopColor: c.border, backgroundColor: c.background },
            ]}
          >
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveBtn,
                {
                  backgroundColor: c.primary,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather
                name="check"
                size={18}
                color={c.primaryForeground}
              />
              <Text style={[styles.saveBtnText, { color: c.primaryForeground }]}>
                {editing ? "Save Changes" : "Save Investment"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Field({
  label,
  colors,
  children,
}: {
  label: string;
  colors: ReturnType<typeof useColors>;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 0,
    paddingTop: 8,
  },
  handle: {
    alignItems: "center",
    paddingVertical: 6,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 20,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  summaryCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 18,
  },
  summaryLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  summaryAmount: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 22,
    marginTop: 2,
  },
  summaryCount: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 22,
    marginTop: 2,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  photoBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  photoWrap: {
    position: "relative",
    alignSelf: "flex-start",
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 10,
  },
  photoRemove: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  errorText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    flex: 1,
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  saveBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 16,
  },
});
