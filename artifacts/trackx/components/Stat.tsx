import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  label: string;
  value: string;
  sublabel?: string;
  accent?: string;
}

export default function Stat({ label, value, sublabel, accent }: Props) {
  const c = useColors();
  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: c.card, borderColor: c.border },
      ]}
    >
      <Text style={[styles.label, { color: c.mutedForeground }]}>{label}</Text>
      <Text style={[styles.value, { color: accent ?? c.foreground }]}>
        {value}
      </Text>
      {sublabel ? (
        <Text style={[styles.sublabel, { color: c.mutedForeground }]}>
          {sublabel}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  value: {
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontSize: 20,
  },
  sublabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 4,
  },
});
