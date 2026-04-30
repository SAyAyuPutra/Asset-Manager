import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { CATEGORY_COLORS } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";

interface Props {
  selectedId: string;
  onSelect: (id: string) => void;
  onAdd: (name: string, color: string) => void;
}

export default function CategoryPicker({ selectedId, onSelect, onAdd }: Props) {
  const c = useColors();
  const { categories } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState<string>(CATEGORY_COLORS[0]);

  const handleAdd = () => {
    if (!newName.trim()) return;
    onAdd(newName.trim(), newColor);
    setNewName("");
    setNewColor(CATEGORY_COLORS[0]);
    setShowAdd(false);
  };

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
      >
        {categories.map((cat) => {
          const selected = cat.id === selectedId;
          return (
            <Pressable
              key={cat.id}
              onPress={() => onSelect(cat.id)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: selected ? cat.color : c.card,
                  borderColor: selected ? cat.color : c.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.dot,
                  { backgroundColor: selected ? "#ffffff" : cat.color },
                ]}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: selected ? "#ffffff" : c.foreground },
                ]}
              >
                {cat.name}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => setShowAdd(true)}
          style={({ pressed }) => [
            styles.chip,
            styles.addChip,
            {
              backgroundColor: c.card,
              borderColor: c.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Feather name="plus" size={14} color={c.foreground} />
          <Text style={[styles.chipText, { color: c.foreground }]}>New</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={showAdd}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAdd(false)}
      >
        <View style={[styles.backdrop, { backgroundColor: c.overlay }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setShowAdd(false)}
          />
          <View style={[styles.dialog, { backgroundColor: c.background }]}>
            <Text style={[styles.dialogTitle, { color: c.foreground }]}>
              New Category
            </Text>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder="Category name"
              placeholderTextColor={c.mutedForeground}
              style={[
                styles.dialogInput,
                {
                  color: c.foreground,
                  backgroundColor: c.card,
                  borderColor: c.border,
                },
              ]}
              autoFocus
            />
            <Text style={[styles.dialogLabel, { color: c.mutedForeground }]}>
              Color
            </Text>
            <View style={styles.colorGrid}>
              {CATEGORY_COLORS.map((color) => {
                const selected = color === newColor;
                return (
                  <Pressable
                    key={color}
                    onPress={() => setNewColor(color)}
                    style={[
                      styles.colorSwatch,
                      {
                        backgroundColor: color,
                        borderColor: selected ? c.foreground : "transparent",
                        borderWidth: selected ? 3 : 0,
                      },
                    ]}
                  />
                );
              })}
            </View>
            <View style={styles.dialogActions}>
              <Pressable
                onPress={() => setShowAdd(false)}
                style={({ pressed }) => [
                  styles.dialogBtn,
                  {
                    backgroundColor: c.muted,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.dialogBtnText, { color: c.foreground }]}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleAdd}
                style={({ pressed }) => [
                  styles.dialogBtn,
                  {
                    backgroundColor: c.primary,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dialogBtnText,
                    { color: c.primaryForeground },
                  ]}
                >
                  Add
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  addChip: {
    borderStyle: "dashed",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    fontFamily: "Inter_500Medium",
    fontWeight: "500",
    fontSize: 13,
  },
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  dialog: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    padding: 20,
  },
  dialogTitle: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 18,
    marginBottom: 14,
  },
  dialogInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    marginBottom: 16,
  },
  dialogLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  dialogActions: {
    flexDirection: "row",
    gap: 10,
  },
  dialogBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  dialogBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 14,
  },
});
