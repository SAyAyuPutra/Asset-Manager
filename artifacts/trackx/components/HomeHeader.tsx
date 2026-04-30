import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { formatINRFull } from "@/lib/format";
import type { Category } from "@/types";
import { RUPEES_PER_CIRCLE, TOTAL_CIRCLES } from "@/types";

interface Props {
  filledCount: number;
  search: string;
  onSearchChange: (v: string) => void;
  filterCategoryId: string | null;
  onFilterChange: (id: string | null) => void;
  categories: Category[];
  selectionMode: boolean;
  onToggleSelectionMode: () => void;
}

export default function HomeHeader({
  filledCount,
  search,
  onSearchChange,
  filterCategoryId,
  onFilterChange,
  categories,
  selectionMode,
  onToggleSelectionMode,
}: Props) {
  const c = useColors();
  const totalInvested = filledCount * RUPEES_PER_CIRCLE;
  const pct = (filledCount / TOTAL_CIRCLES) * 100;

  return (
    <View style={{ marginBottom: 12 }}>
      <View style={styles.titleRow}>
        <View>
          <Text style={[styles.brand, { color: c.mutedForeground }]}>
            TRACKX
          </Text>
          <Text style={[styles.amount, { color: c.foreground }]}>
            {formatINRFull(totalInvested)}
          </Text>
          <Text style={[styles.subtitle, { color: c.mutedForeground }]}>
            {filledCount.toLocaleString("en-IN")} of{" "}
            {TOTAL_CIRCLES.toLocaleString("en-IN")} circles ·{" "}
            {pct.toFixed(1)}%
          </Text>
        </View>
        <Pressable
          onPress={onToggleSelectionMode}
          style={({ pressed }) => [
            styles.modeBtn,
            {
              backgroundColor: selectionMode ? c.primary : c.card,
              borderColor: selectionMode ? c.primary : c.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Feather
            name={selectionMode ? "check-square" : "square"}
            size={16}
            color={selectionMode ? c.primaryForeground : c.foreground}
          />
          <Text
            style={[
              styles.modeBtnText,
              {
                color: selectionMode ? c.primaryForeground : c.foreground,
              },
            ]}
          >
            Select
          </Text>
        </Pressable>
      </View>

      <View style={[styles.progressTrack, { backgroundColor: c.muted }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: c.primary,
              width: `${Math.min(100, pct)}%`,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.searchRow,
          { backgroundColor: c.card, borderColor: c.border },
        ]}
      >
        <Feather name="search" size={16} color={c.mutedForeground} />
        <TextInput
          value={search}
          onChangeText={onSearchChange}
          placeholder="Search investments..."
          placeholderTextColor={c.mutedForeground}
          style={[styles.searchInput, { color: c.foreground }]}
        />
        {search.length > 0 && (
          <Pressable onPress={() => onSearchChange("")} hitSlop={8}>
            <Feather name="x-circle" size={16} color={c.mutedForeground} />
          </Pressable>
        )}
      </View>

      {categories.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
        >
          <FilterChip
            label="All"
            color={c.foreground}
            active={filterCategoryId === null}
            onPress={() => onFilterChange(null)}
          />
          {categories.map((cat) => (
            <FilterChip
              key={cat.id}
              label={cat.name}
              color={cat.color}
              active={filterCategoryId === cat.id}
              onPress={() =>
                onFilterChange(filterCategoryId === cat.id ? null : cat.id)
              }
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function FilterChip({
  label,
  color,
  active,
  onPress,
}: {
  label: string;
  color: string;
  active: boolean;
  onPress: () => void;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterChip,
        {
          backgroundColor: active ? color : c.card,
          borderColor: active ? color : c.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.filterChipText,
          { color: active ? "#ffffff" : c.foreground },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  brand: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 4,
  },
  amount: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 28,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 2,
  },
  modeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 13,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 14,
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    padding: 0,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterChipText: {
    fontFamily: "Inter_500Medium",
    fontWeight: "500",
    fontSize: 12,
  },
});
