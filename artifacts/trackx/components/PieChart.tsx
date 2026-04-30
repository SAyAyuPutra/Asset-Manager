import React, { useMemo } from "react";
import { View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";

import { useColors } from "@/hooks/useColors";

export interface PieSlice {
  value: number;
  color: string;
  label: string;
}

interface Props {
  data: PieSlice[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerSubLabel?: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
  innerR: number,
) {
  const startOuter = polarToCartesian(cx, cy, r, endAngle);
  const endOuter = polarToCartesian(cx, cy, r, startAngle);
  const startInner = polarToCartesian(cx, cy, innerR, endAngle);
  const endInner = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    startOuter.x,
    startOuter.y,
    "A",
    r,
    r,
    0,
    largeArc,
    0,
    endOuter.x,
    endOuter.y,
    "L",
    endInner.x,
    endInner.y,
    "A",
    innerR,
    innerR,
    0,
    largeArc,
    1,
    startInner.x,
    startInner.y,
    "Z",
  ].join(" ");
}

export default function PieChart({
  data,
  size = 200,
  strokeWidth = 36,
}: Props) {
  const c = useColors();
  const r = size / 2;
  const innerR = r - strokeWidth;

  const total = useMemo(
    () => data.reduce((sum, d) => sum + d.value, 0),
    [data],
  );

  if (total === 0 || data.length === 0) {
    return (
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle
            cx={r}
            cy={r}
            r={r - strokeWidth / 2}
            stroke={c.muted}
            strokeWidth={strokeWidth}
            fill="none"
          />
        </Svg>
      </View>
    );
  }

  let cumulative = 0;
  const slices = data.map((d) => {
    const start = (cumulative / total) * 360;
    cumulative += d.value;
    const end = (cumulative / total) * 360;
    return { ...d, start, end };
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G>
          {slices.map((s, i) => {
            // Special-case full circle
            if (s.end - s.start >= 359.99) {
              return (
                <Circle
                  key={i}
                  cx={r}
                  cy={r}
                  r={r - strokeWidth / 2}
                  stroke={s.color}
                  strokeWidth={strokeWidth}
                  fill="none"
                />
              );
            }
            return (
              <Path
                key={i}
                d={arcPath(r, r, r, s.start, s.end, innerR)}
                fill={s.color}
              />
            );
          })}
        </G>
      </Svg>
    </View>
  );
}
