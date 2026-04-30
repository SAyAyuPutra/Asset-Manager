import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import React from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { formatDate, formatINRFull } from "@/lib/format";
import type { Investment } from "@/types";
import { RUPEES_PER_CIRCLE } from "@/types";

interface Props {
  investment: Investment | null;
  onClose: () => void;
  onEdit: (inv: Investment) => void;
}

export default function InvestmentDetailSheet({
  investment,
  onClose,
  onEdit,
}: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { categories, deleteInvestment } = useApp();

  if (!investment) {
    return (
      <Modal visible={false} transparent>
        <View />
      </Modal>
    );
  }

  const category = categories.find((cat) => cat.id === investment.categoryId);
  const amount = investment.circleNumbers.length * RUPEES_PER_CIRCLE;

  const handleDelete = () => {
    const doDelete = () => {
      deleteInvestment(investment.id);
      onClose();
    };
    if (Platform.OS === "web") {
      doDelete();
    } else {
      Alert.alert(
        "Delete investment?",
        `"${investment.name}" will be removed and its circles will become available again.`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Delete", style: "destructive", onPress: doDelete },
        ],
      );
    }
  };

  const openLink = async () => {
    if (!investment.referenceLink) return;
    try {
      await WebBrowser.openBrowserAsync(investment.referenceLink);
    } catch {
      // ignore
    }
  };

  const visibleCircles = investment.circleNumbers.slice(0, 60);
  const more = investment.circleNumbers.length - visibleCircles.length;

  return (
    <Modal
      visible={!!investment}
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
              maxHeight: "88%",
            },
          ]}
        >
          <View style={styles.handle}>
            <View style={[styles.handleBar, { backgroundColor: c.border }]} />
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.headerRow}>
              <View
                style={[
                  styles.colorBadge,
                  { backgroundColor: category?.color ?? c.muted },
                ]}
              />
              <Text style={[styles.categoryName, { color: c.mutedForeground }]}>
                {category?.name ?? "Uncategorized"}
              </Text>
            </View>

            <Text style={[styles.title, { color: c.foreground }]}>
              {investment.name}
            </Text>
            <Text style={[styles.amount, { color: c.primary }]}>
              {formatINRFull(amount)}
            </Text>

            <View style={styles.metaGrid}>
              <MetaItem
                label="Date"
                value={formatDate(investment.date)}
                colors={c}
              />
              <MetaItem
                label="Circles"
                value={String(investment.circleNumbers.length)}
                colors={c}
              />
            </View>

            {investment.notes ? (
              <View style={{ marginTop: 18 }}>
                <Text style={[styles.sectionLabel, { color: c.mutedForeground }]}>
                  Notes
                </Text>
                <Text style={[styles.notes, { color: c.foreground }]}>
                  {investment.notes}
                </Text>
              </View>
            ) : null}

            {investment.referenceLink ? (
              <View style={{ marginTop: 18 }}>
                <Text style={[styles.sectionLabel, { color: c.mutedForeground }]}>
                  Reference
                </Text>
                <Pressable
                  onPress={openLink}
                  style={({ pressed }) => [
                    styles.linkBtn,
                    {
                      backgroundColor: c.card,
                      borderColor: c.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Feather
                    name="external-link"
                    size={14}
                    color={c.primary}
                  />
                  <Text
                    style={[styles.linkText, { color: c.primary }]}
                    numberOfLines={1}
                  >
                    {investment.referenceLink}
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {investment.photoUri ? (
              <View style={{ marginTop: 18 }}>
                <Text style={[styles.sectionLabel, { color: c.mutedForeground }]}>
                  Attachment
                </Text>
                <Image
                  source={{ uri: investment.photoUri }}
                  style={styles.photo}
                />
              </View>
            ) : null}

            <View style={{ marginTop: 18 }}>
              <Text style={[styles.sectionLabel, { color: c.mutedForeground }]}>
                Clubbed Circles
              </Text>
              <View style={styles.circleList}>
                {visibleCircles.map((n) => (
                  <View
                    key={n}
                    style={[
                      styles.circleBadge,
                      {
                        backgroundColor: category?.color ?? c.muted,
                      },
                    ]}
                  >
                    <Text style={styles.circleBadgeText}>#{n}</Text>
                  </View>
                ))}
                {more > 0 && (
                  <View
                    style={[
                      styles.circleBadge,
                      {
                        backgroundColor: c.muted,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.circleBadgeText, { color: c.foreground }]}
                    >
                      +{more} more
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>

          <View
            style={[
              styles.footer,
              { borderTopColor: c.border, backgroundColor: c.background },
            ]}
          >
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [
                styles.deleteBtn,
                {
                  backgroundColor: c.muted,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Feather name="trash-2" size={16} color={c.destructive} />
            </Pressable>
            <Pressable
              onPress={() => onEdit(investment)}
              style={({ pressed }) => [
                styles.editBtn,
                {
                  backgroundColor: c.primary,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather name="edit-2" size={16} color={c.primaryForeground} />
              <Text style={[styles.editBtnText, { color: c.primaryForeground }]}>
                Edit
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function MetaItem({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        styles.metaItem,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.metaValue, { color: colors.foreground }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
  },
  handle: { alignItems: "center", paddingVertical: 6 },
  handleBar: { width: 40, height: 4, borderRadius: 2 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  colorBadge: { width: 8, height: 8, borderRadius: 4 },
  categoryName: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 24,
    marginTop: 2,
    letterSpacing: -0.3,
  },
  amount: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 22,
    marginTop: 6,
  },
  metaGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
  },
  metaItem: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  metaLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  metaValue: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 15,
  },
  sectionLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  notes: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    lineHeight: 20,
  },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  linkText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    flex: 1,
  },
  photo: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },
  circleList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  circleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  circleBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 11,
    color: "#ffffff",
  },
  footer: {
    flexDirection: "row",
    gap: 10,
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  deleteBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  editBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  editBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 15,
  },
});
