import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { formatINRFull } from "@/lib/format";
import { RUPEES_PER_CIRCLE } from "@/types";

interface Props {
  count: number;
  onClear: () => void;
  onConfirm: () => void;
  onSelectAllVisible?: () => void;
}

export default function SelectionBar({ count, onClear, onConfirm }: Props) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const bottomInset = isWeb ? 100 : insets.bottom + 70;

  const amount = count * RUPEES_PER_CIRCLE;

  return (
    <View
      style={[
        styles.wrap,
        {
          bottom: bottomInset,
          backgroundColor: c.card,
          borderColor: c.border,
          shadowColor: "#000",
        },
      ]}
    >
      <View style={styles.left}>
        <Pressable
          onPress={() => {
            if (Platform.OS !== "web") {
              Haptics.selectionAsync();
            }
            onClear();
          }}
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: c.muted,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
          hitSlop={8}
        >
          <Feather name="x" size={18} color={c.foreground} />
        </Pressable>
        <View>
          <Text style={[styles.count, { color: c.foreground }]}>
            {count} {count === 1 ? "circle" : "circles"}
          </Text>
          <Text style={[styles.amount, { color: c.mutedForeground }]}>
            {formatINRFull(amount)}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={() => {
          if (Platform.OS !== "web") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }
          onConfirm();
        }}
        style={({ pressed }) => [
          styles.confirm,
          {
            backgroundColor: c.primary,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Text style={[styles.confirmText, { color: c.primaryForeground }]}>
          Add Investment
        </Text>
        <Feather name="arrow-right" size={18} color={c.primaryForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 18,
    borderWidth: 1,
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  count: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 15,
  },
  amount: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 1,
  },
  confirm: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  confirmText: {
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    fontSize: 14,
  },
});
