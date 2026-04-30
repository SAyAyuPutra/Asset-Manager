import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Alert,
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

import { CATEGORY_COLORS } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { formatINR } from "@/lib/format";
import type { Category } from "@/types";
import { RUPEES_PER_CIRCLE } from "@/types";

export default function CategoriesScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const {
    categories,
    investments,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useApp();

  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState<string>(CATEGORY_COLORS[0]);

  const stats = useMemo(() => {
    const m = new Map<string, number>();
    for (const inv of investments) {
      m.set(
        inv.categoryId,
        (m.get(inv.categoryId) ?? 0) + inv.circleNumbers.length,
      );
    }
    return m;
  }, [investments]);

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setEditName(cat.name);
    setEditColor(cat.color);
  };

  const openCreate = () => {
    setCreating(true);
    setEditName("");
    setEditColor(CATEGORY_COLORS[0]);
  };

  const closeModal = () => {
    setEditing(null);
    setCreating(false);
  };

  const handleSave = () => {
    if (!editName.trim()) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (creating) {
      addCategory(editName.trim(), editColor);
    } else if (editing) {
      updateCategory(editing.id, { name: editName.trim(), color: editColor });
    }
    closeModal();
  };

  const handleDelete = (cat: Category) => {
    const used = stats.get(cat.id) ?? 0;
    const message =
      used > 0
        ? `"${cat.name}" has ${used} circle${used === 1 ? "" : "s"} invested. Deleting will also remove those investments and free the circles.`
        : `Delete "${cat.name}"?`;
    const doDelete = () => {
      deleteCategory(cat.id);
      closeModal();
    };
    if (Platform.OS === "web") {
      doDelete();
    } else {
      Alert.alert("Delete category?", message, [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: doDelete },
      ]);
    }
  };

  const topPad = isWeb ? 67 : insets.top + 8;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad,
          paddingHorizontal: 16,
          paddingBottom: isWeb ? 100 : insets.bottom + 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.eyebrow, { color: c.mutedForeground }]}>
              MANAGE
            </Text>
            <Text style={[styles.title, { color: c.foreground }]}>
              Categories
            </Text>
          </View>
          <Pressable
            onPress={openCreate}
            style={({ pressed }) => [
              styles.addBtn,
              {
                backgroundColor: c.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Feather name="plus" size={16} color={c.primaryForeground} />
            <Text style={[styles.addBtnText, { color: c.primaryForeground }]}>
              New
            </Text>
          </Pressable>
        </View>

        <View style={{ gap: 10 }}>
          {categories.map((cat) => {
            const circles = stats.get(cat.id) ?? 0;
            const amount = circles * RUPEES_PER_CIRCLE;
            return (
              <Pressable
                key={cat.id}
                onPress={() => openEdit(cat)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: c.card,
                    borderColor: c.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View
                  style={[styles.colorBlock, { backgroundColor: cat.color }]}
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={[styles.rowName, { color: c.foreground }]}
                    numberOfLines={1}
                  >
                    {cat.name}
                  </Text>
                  <Text
                    style={[styles.rowMeta, { color: c.mutedForeground }]}
                  >
                    {circles}{" "}
                    {circles === 1 ? "circle" : "circles"} ·{" "}
                    {formatINR(amount)}
                  </Text>
                </View>
                <Feather
                  name="chevron-right"
                  size={18}
                  color={c.mutedForeground}
                />
              </Pressable>
            );
          })}
          {categories.length === 0 && (
            <View
              style={[
                styles.empty,
                { backgroundColor: c.card, borderColor: c.border },
              ]}
            >
              <Feather name="layers" size={28} color={c.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: c.foreground }]}>
                No categories yet
              </Text>
              <Text style={[styles.emptyText, { color: c.mutedForeground }]}>
                Create one to start organizing your investments.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={!!editing || creating}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={[styles.backdrop, { backgroundColor: c.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeModal} />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: c.background,
                paddingBottom: insets.bottom + 16,
              },
            ]}
          >
            <View style={styles.handle}>
              <View style={[styles.handleBar, { backgroundColor: c.border }]} />
            </View>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: c.foreground }]}>
                {creating ? "New Category" : "Edit Category"}
              </Text>
            </View>

            <View style={{ paddingHorizontal: 20 }}>
              <Text style={[styles.label, { color: c.mutedForeground }]}>
                Name
              </Text>
              <TextInput
                value={editName}
                onChangeText={setEditName}
                placeholder="e.g. Stocks"
                placeholderTextColor={c.mutedForeground}
                style={[
                  styles.input,
                  {
                    color: c.foreground,
                    backgroundColor: c.card,
                    borderColor: c.border,
                  },
                ]}
                autoFocus
              />

              <Text style={[styles.label, { color: c.mutedForeground }]}>
                Color
              </Text>
              <View style={styles.colorGrid}>
                {CATEGORY_COLORS.map((color) => {
                  const selected = color === editColor;
                  return (
                    <Pressable
                      key={color}
                      onPress={() => setEditColor(color)}
                      style={[
                        styles.colorSwatch,
                        {
                          backgroundColor: color,
                          borderColor: selected
                            ? c.foreground
                            : "transparent",
                          borderWidth: selected ? 3 : 0,
                        },
                      ]}
                    />
                  );
                })}
              </View>

              <View style={styles.modalActions}>
                {editing && !creating && (
                  <Pressable
                    onPress={() => handleDelete(editing)}
                    style={({ pressed }) => [
                      styles.deleteBtn,
                      {
                        backgroundColor: c.muted,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Feather
                      name="trash-2"
                      size={16}
                      color={c.destructive}
                    />
                  </Pressable>
                )}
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
                  <Text
                    style={[
                      styles.saveBtnText,
                      { color: c.primaryForeground },
                    ]}
                  >
                    {creating ? "Add Category" : "Save Changes"}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 18,
  },
  eyebrow: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 11,
    letterSpacing: 1.6,
    marginBottom: 4,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 28,
    letterSpacing: -0.5,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 13,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  colorBlock: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  rowName: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 15,
  },
  rowMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 15,
    marginTop: 6,
  },
  emptyText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  handle: { alignItems: "center", paddingVertical: 6 },
  handleBar: { width: 40, height: 4, borderRadius: 2 },
  modalHeader: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  modalTitle: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 20,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    marginBottom: 8,
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  deleteBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  saveBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 15,
  },
});
