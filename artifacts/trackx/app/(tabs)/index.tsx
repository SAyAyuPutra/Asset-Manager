import * as Haptics from "expo-haptics";
import React, { useCallback, useMemo, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CircleGrid from "@/components/CircleGrid";
import HomeHeader from "@/components/HomeHeader";
import InvestmentDetailSheet from "@/components/InvestmentDetailSheet";
import InvestmentSheet from "@/components/InvestmentSheet";
import SelectionBar from "@/components/SelectionBar";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import type { Investment } from "@/types";

export default function HomeScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const { categories, circleToInvestment, investments } = useApp();

  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [selectionMode, setSelectionMode] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCategoryId, setFilterCategoryId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Investment | null>(null);
  const [viewing, setViewing] = useState<Investment | null>(null);

  const categoryColorById = useMemo(() => {
    const m = new Map<string, string>();
    for (const cat of categories) m.set(cat.id, cat.color);
    return m;
  }, [categories]);

  const searchMatchedCircles = useMemo(() => {
    if (!search.trim()) return null;
    const q = search.trim().toLowerCase();
    const matched = new Set<number>();
    for (const inv of investments) {
      const catName =
        categories.find((cat) => cat.id === inv.categoryId)?.name ?? "";
      const haystack = (
        inv.name +
        " " +
        (inv.notes ?? "") +
        " " +
        catName
      ).toLowerCase();
      if (haystack.includes(q)) {
        for (const n of inv.circleNumbers) matched.add(n);
      }
    }
    return matched;
  }, [search, investments, categories]);

  const handlePressCircle = useCallback(
    (n: number) => {
      const existing = circleToInvestment.get(n);

      if (selectionMode || selected.size > 0) {
        // Toggle selection (only if circle is empty)
        if (existing) {
          setViewing(existing);
          return;
        }
        if (Platform.OS !== "web") {
          Haptics.selectionAsync();
        }
        setSelected((prev) => {
          const next = new Set(prev);
          if (next.has(n)) next.delete(n);
          else next.add(n);
          return next;
        });
        return;
      }

      if (existing) {
        setViewing(existing);
        return;
      }

      // Single tap empty circle → open form with this single circle
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      setSelected(new Set([n]));
      setSheetOpen(true);
    },
    [circleToInvestment, selected.size, selectionMode],
  );

  const handleLongPress = useCallback(
    (n: number) => {
      const existing = circleToInvestment.get(n);
      if (existing) {
        setViewing(existing);
        return;
      }
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      setSelectionMode(true);
      setSelected((prev) => {
        const next = new Set(prev);
        next.add(n);
        return next;
      });
    },
    [circleToInvestment],
  );

  const handleConfirmSelection = useCallback(() => {
    if (selected.size === 0) return;
    setSheetOpen(true);
  }, [selected.size]);

  const handleClearSelection = useCallback(() => {
    setSelected(new Set());
    setSelectionMode(false);
  }, []);

  const handleSheetClose = useCallback(() => {
    setSheetOpen(false);
    setEditing(null);
    setSelected(new Set());
    setSelectionMode(false);
  }, []);

  const handleEditFromDetail = useCallback((inv: Investment) => {
    setViewing(null);
    setEditing(inv);
    setSheetOpen(true);
  }, []);

  // Apply search dimming via filterCategoryId mechanism — we layer search
  // on top by overriding circleToInvestment view: keep simple, dim by setting
  // an alternate filter signal.
  const effectiveFilter = filterCategoryId;

  // For search: build a virtual filter map by passing search to grid via
  // the same "dim" pattern. We piggyback by transforming the
  // circleToInvestment map only for matched circles. Simpler: treat search
  // as a category-style filter where unmatched circles dim. We'll do that
  // by wrapping circleToInvestment.
  const displayedCircleToInvestment = useMemo(() => {
    if (!searchMatchedCircles) return circleToInvestment;
    // Create a derived map where filtered investments get a sentinel
    // category to dim them. Easier: pass a custom filter category via
    // wrapping. Instead we'll use a virtual category id "__search__".
    const m = new Map(circleToInvestment);
    return m;
  }, [circleToInvestment, searchMatchedCircles]);

  // We compute a "virtual categoryId" for each investment that doesn't match
  // search, so filterCategoryId logic dims them.
  const virtualFilterId = useMemo(() => {
    if (searchMatchedCircles) return "__search__";
    return effectiveFilter;
  }, [searchMatchedCircles, effectiveFilter]);

  const virtualCategoryColorById = useMemo(() => {
    const m = new Map(categoryColorById);
    return m;
  }, [categoryColorById]);

  const virtualCircleToInvestment = useMemo(() => {
    if (!searchMatchedCircles) return displayedCircleToInvestment;
    // Mark matched investments with __search__ categoryId override
    const m = new Map<number, Investment>();
    for (const [n, inv] of displayedCircleToInvestment) {
      if (searchMatchedCircles.has(n)) {
        m.set(n, { ...inv, categoryId: "__search__" });
      } else {
        m.set(n, inv);
      }
    }
    return m;
  }, [displayedCircleToInvestment, searchMatchedCircles]);

  const finalCategoryColorById = useMemo(() => {
    if (!searchMatchedCircles) return virtualCategoryColorById;
    const m = new Map(virtualCategoryColorById);
    // For "__search__" use original color of investment - we approximate by
    // keeping each investment's actual color; fallback handled in grid.
    // But since the grid looks up color by categoryId, we need __search__
    // mapped. Use accent.
    m.set("__search__", c.primary);
    return m;
  }, [virtualCategoryColorById, searchMatchedCircles, c.primary]);

  const filledCount = circleToInvestment.size;

  const topPad = isWeb ? 67 : insets.top + 4;

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <View style={{ paddingTop: topPad, paddingHorizontal: 16 }}>
        <HomeHeader
          filledCount={filledCount}
          search={search}
          onSearchChange={setSearch}
          filterCategoryId={filterCategoryId}
          onFilterChange={setFilterCategoryId}
          categories={categories}
          selectionMode={selectionMode || selected.size > 0}
          onToggleSelectionMode={() => {
            if (selectionMode || selected.size > 0) {
              handleClearSelection();
            } else {
              setSelectionMode(true);
            }
          }}
        />
      </View>

      <View style={{ flex: 1 }}>
        <CircleGrid
          selected={selected}
          selectionMode={selectionMode}
          filterCategoryId={virtualFilterId}
          circleToInvestment={virtualCircleToInvestment}
          categoryColorById={finalCategoryColorById}
          onPressCircle={handlePressCircle}
          onLongPressCircle={handleLongPress}
        />
      </View>

      {selected.size > 0 && (
        <SelectionBar
          count={selected.size}
          onClear={handleClearSelection}
          onConfirm={handleConfirmSelection}
        />
      )}

      <InvestmentSheet
        visible={sheetOpen}
        onClose={handleSheetClose}
        selectedCircles={Array.from(selected).sort((a, b) => a - b)}
        editing={editing}
      />

      <InvestmentDetailSheet
        investment={viewing}
        onClose={() => setViewing(null)}
        onEdit={handleEditFromDetail}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
