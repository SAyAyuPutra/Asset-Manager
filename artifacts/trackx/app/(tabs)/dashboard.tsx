import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import InvestmentDetailSheet from "@/components/InvestmentDetailSheet";
import InvestmentSheet from "@/components/InvestmentSheet";
import PieChart from "@/components/PieChart";
import Stat from "@/components/Stat";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { buildInvestmentsCSV } from "@/lib/csv";
import { formatDate, formatINR, formatINRFull } from "@/lib/format";
import type { Investment } from "@/types";
import { RUPEES_PER_CIRCLE, TOTAL_CIRCLES } from "@/types";

export default function DashboardScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { investments, categories, circleToInvestment } = useApp();

  const [viewing, setViewing] = useState<Investment | null>(null);
  const [editing, setEditing] = useState<Investment | null>(null);

  const filledCount = circleToInvestment.size;
  const totalInvested = filledCount * RUPEES_PER_CIRCLE;
  const remaining = (TOTAL_CIRCLES - filledCount) * RUPEES_PER_CIRCLE;
  const pct = (filledCount / TOTAL_CIRCLES) * 100;

  const categoryStats = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; color: string; circles: number }
    >();
    for (const cat of categories) {
      map.set(cat.id, {
        id: cat.id,
        name: cat.name,
        color: cat.color,
        circles: 0,
      });
    }
    for (const inv of investments) {
      const entry = map.get(inv.categoryId);
      if (entry) entry.circles += inv.circleNumbers.length;
    }
    return Array.from(map.values())
      .filter((s) => s.circles > 0)
      .sort((a, b) => b.circles - a.circles);
  }, [categories, investments]);

  const recent = useMemo(() => {
    return [...investments]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);
  }, [investments]);

  const pieData = categoryStats.map((s) => ({
    value: s.circles,
    color: s.color,
    label: s.name,
  }));

  const handleExport = async () => {
    const csv = buildInvestmentsCSV(investments, categories);
    if (Platform.OS === "web") {
      try {
        const win = (globalThis as { window?: typeof window }).window;
        const doc = (globalThis as { document?: Document }).document;
        if (win && doc) {
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const url = URL.createObjectURL(blob);
          const a = doc.createElement("a");
          a.href = url;
          a.download = "trackx-investments.csv";
          doc.body.appendChild(a);
          a.click();
          doc.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      } catch {
        // ignore
      }
      return;
    }
    try {
      await Share.share({
        message: csv,
        title: "TrackX Investments",
      });
    } catch (err) {
      Alert.alert("Export failed", String(err));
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
              OVERVIEW
            </Text>
            <Text style={[styles.title, { color: c.foreground }]}>
              Dashboard
            </Text>
          </View>
          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
              handleExport();
            }}
            style={({ pressed }) => [
              styles.exportBtn,
              {
                backgroundColor: c.card,
                borderColor: c.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Feather name="share" size={14} color={c.foreground} />
            <Text style={[styles.exportBtnText, { color: c.foreground }]}>
              Export
            </Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: c.primary,
            },
          ]}
        >
          <Text style={[styles.heroLabel, { color: c.primaryForeground }]}>
            Total Invested
          </Text>
          <Text style={[styles.heroValue, { color: c.primaryForeground }]}>
            {formatINRFull(totalInvested)}
          </Text>
          <View style={styles.heroProgressTrack}>
            <View
              style={[
                styles.heroProgressFill,
                {
                  backgroundColor: c.primaryForeground,
                  width: `${Math.min(100, pct)}%`,
                },
              ]}
            />
          </View>
          <View style={styles.heroFooter}>
            <Text style={[styles.heroFooterText, { color: c.primaryForeground }]}>
              {filledCount.toLocaleString("en-IN")} /{" "}
              {TOTAL_CIRCLES.toLocaleString("en-IN")} circles
            </Text>
            <Text style={[styles.heroFooterText, { color: c.primaryForeground }]}>
              {pct.toFixed(2)}%
            </Text>
          </View>
        </View>

        <View style={styles.statRow}>
          <Stat
            label="Capacity Left"
            value={formatINR(remaining)}
            sublabel={`${(TOTAL_CIRCLES - filledCount).toLocaleString("en-IN")} circles`}
          />
          <Stat
            label="Investments"
            value={String(investments.length)}
            sublabel={`${categoryStats.length} categories`}
          />
        </View>

        {categoryStats.length > 0 && (
          <View
            style={[
              styles.section,
              { backgroundColor: c.card, borderColor: c.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: c.foreground }]}>
              Category Rankings
            </Text>

            <View style={styles.pieRow}>
              <PieChart data={pieData} size={150} strokeWidth={32} />
              <View style={styles.pieLegend}>
                <Text style={[styles.legendTotal, { color: c.foreground }]}>
                  {filledCount.toLocaleString("en-IN")}
                </Text>
                <Text
                  style={[styles.legendTotalLabel, { color: c.mutedForeground }]}
                >
                  circles invested
                </Text>
              </View>
            </View>

            <View style={{ gap: 10, marginTop: 18 }}>
              {categoryStats.map((s) => {
                const amount = s.circles * RUPEES_PER_CIRCLE;
                const share = (s.circles / filledCount) * 100;
                return (
                  <View key={s.id}>
                    <View style={styles.catRow}>
                      <View
                        style={[styles.catDot, { backgroundColor: s.color }]}
                      />
                      <Text
                        style={[styles.catName, { color: c.foreground }]}
                        numberOfLines={1}
                      >
                        {s.name}
                      </Text>
                      <Text
                        style={[styles.catAmount, { color: c.foreground }]}
                      >
                        {formatINR(amount)}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.catBar,
                        { backgroundColor: c.muted },
                      ]}
                    >
                      <View
                        style={[
                          styles.catBarFill,
                          {
                            backgroundColor: s.color,
                            width: `${Math.max(2, share)}%`,
                          },
                        ]}
                      />
                    </View>
                    <View style={styles.catMetaRow}>
                      <Text
                        style={[
                          styles.catMeta,
                          { color: c.mutedForeground },
                        ]}
                      >
                        {s.circles} circles
                      </Text>
                      <Text
                        style={[
                          styles.catMeta,
                          { color: c.mutedForeground },
                        ]}
                      >
                        {share.toFixed(1)}%
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View
          style={[
            styles.section,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: c.foreground }]}>
            Recent Investments
          </Text>

          {recent.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="inbox" size={28} color={c.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: c.foreground }]}>
                No investments yet
              </Text>
              <Text style={[styles.emptyText, { color: c.mutedForeground }]}>
                Tap a circle on the home screen to log your first one.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 4, marginTop: 12 }}>
              {recent.map((inv) => {
                const cat = categories.find((cc) => cc.id === inv.categoryId);
                const amount = inv.circleNumbers.length * RUPEES_PER_CIRCLE;
                return (
                  <Pressable
                    key={inv.id}
                    onPress={() => setViewing(inv)}
                    style={({ pressed }) => [
                      styles.recentRow,
                      {
                        backgroundColor: pressed ? c.muted : "transparent",
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.recentDot,
                        { backgroundColor: cat?.color ?? c.muted },
                      ]}
                    />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        style={[styles.recentName, { color: c.foreground }]}
                        numberOfLines={1}
                      >
                        {inv.name}
                      </Text>
                      <Text
                        style={[
                          styles.recentMeta,
                          { color: c.mutedForeground },
                        ]}
                        numberOfLines={1}
                      >
                        {cat?.name ?? "Uncategorized"} ·{" "}
                        {formatDate(inv.date)}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text
                        style={[styles.recentAmount, { color: c.foreground }]}
                      >
                        {formatINR(amount)}
                      </Text>
                      <Text
                        style={[
                          styles.recentMeta,
                          { color: c.mutedForeground },
                        ]}
                      >
                        {inv.circleNumbers.length}{" "}
                        {inv.circleNumbers.length === 1 ? "circle" : "circles"}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <InvestmentDetailSheet
        investment={viewing}
        onClose={() => setViewing(null)}
        onEdit={(inv) => {
          setViewing(null);
          setEditing(inv);
        }}
      />

      <InvestmentSheet
        visible={!!editing}
        onClose={() => setEditing(null)}
        selectedCircles={[]}
        editing={editing}
      />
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
  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  exportBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 12,
  },
  heroCard: {
    padding: 20,
    borderRadius: 18,
    marginBottom: 12,
  },
  heroLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    opacity: 0.85,
  },
  heroValue: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 36,
    marginTop: 4,
    letterSpacing: -0.8,
  },
  heroProgressTrack: {
    marginTop: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.25)",
    overflow: "hidden",
  },
  heroProgressFill: {
    height: "100%",
    borderRadius: 3,
  },
  heroFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  heroFooterText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 12,
    opacity: 0.9,
  },
  statRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  section: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 6,
  },
  pieRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 8,
  },
  pieLegend: {
    flex: 1,
  },
  legendTotal: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 30,
  },
  legendTotalLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  catDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  catName: {
    flex: 1,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 14,
  },
  catAmount: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 14,
  },
  catBar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  catBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  catMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
    marginBottom: 6,
  },
  catMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 6,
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
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  recentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  recentName: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 14,
  },
  recentMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
  recentAmount: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 14,
  },
});
