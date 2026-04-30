import React, { memo, useCallback, useMemo } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Investment } from "@/types";
import { TOTAL_CIRCLES } from "@/types";

const COLUMNS = 10;
const HORIZONTAL_PADDING = 16;
const ROW_GAP = 6;

function getCircleSize() {
  const { width } = Dimensions.get("window");
  const usable = width - HORIZONTAL_PADDING * 2;
  const gapTotal = ROW_GAP * (COLUMNS - 1);
  return Math.floor((usable - gapTotal) / COLUMNS);
}

interface CircleProps {
  number: number;
  size: number;
  investment: Investment | undefined;
  selected: boolean;
  selectionMode: boolean;
  filterDimmed: boolean;
  onPress: (number: number) => void;
  onLongPress: (number: number) => void;
}

const CircleItem = memo(function CircleItem({
  number,
  size,
  investment,
  selected,
  selectionMode,
  filterDimmed,
  onPress,
  onLongPress,
}: CircleProps) {
  const c = useColors();
  const filled = !!investment;
  const fill = investment?.color ?? c.circleEmpty;

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: filled ? fill : c.circleEmpty,
    borderColor: selected
      ? c.selectionRing
      : filled
        ? "transparent"
        : c.circleEmptyBorder,
    borderWidth: selected ? 2 : 1,
    opacity: filterDimmed ? 0.18 : 1,
  };

  const fontSize = Math.max(7, Math.floor(size * 0.3));

  const textColor = filled ? "#ffffff" : c.circleEmptyText;

  return (
    <Pressable
      onPress={() => onPress(number)}
      onLongPress={() => onLongPress(number)}
      delayLongPress={250}
      style={styles.circleWrap}
      hitSlop={2}
    >
      <View style={[styles.circle, containerStyle]}>
        <Text
          style={[styles.circleText, { color: textColor, fontSize }]}
          numberOfLines={1}
          allowFontScaling={false}
        >
          {number}
        </Text>
      </View>
    </Pressable>
  );
});

interface CircleGridProps {
  selected: Set<number>;
  selectionMode: boolean;
  filterCategoryId: string | null;
  circleToInvestment: Map<number, Investment>;
  categoryColorById: Map<string, string>;
  onPressCircle: (n: number) => void;
  onLongPressCircle: (n: number) => void;
  ListHeaderComponent?: React.ReactElement;
}

interface RowData {
  start: number;
  numbers: number[];
}

const CircleGrid = memo(function CircleGrid({
  selected,
  selectionMode,
  filterCategoryId,
  circleToInvestment,
  categoryColorById,
  onPressCircle,
  onLongPressCircle,
  ListHeaderComponent,
}: CircleGridProps) {
  const c = useColors();
  const size = useMemo(() => getCircleSize(), []);
  const rowHeight = size + ROW_GAP;

  const rows = useMemo<RowData[]>(() => {
    const totalRows = Math.ceil(TOTAL_CIRCLES / COLUMNS);
    const arr: RowData[] = new Array(totalRows);
    for (let r = 0; r < totalRows; r++) {
      const start = r * COLUMNS + 1;
      const numbers: number[] = [];
      for (let i = 0; i < COLUMNS && start + i <= TOTAL_CIRCLES; i++) {
        numbers.push(start + i);
      }
      arr[r] = { start, numbers };
    }
    return arr;
  }, []);

  const renderRow = useCallback(
    ({ item }: { item: RowData }) => {
      return (
        <View style={[styles.row, { columnGap: ROW_GAP, marginBottom: ROW_GAP }]}>
          {item.numbers.map((n) => {
            const inv = circleToInvestment.get(n);
            const color = inv ? categoryColorById.get(inv.categoryId) : undefined;
            const investmentWithColor = inv
              ? ({ ...inv, color: color ?? "#9ca3af" } as Investment & {
                  color: string;
                })
              : undefined;
            const filterDimmed =
              !!filterCategoryId &&
              (!inv || inv.categoryId !== filterCategoryId);
            return (
              <CircleItem
                key={n}
                number={n}
                size={size}
                investment={investmentWithColor}
                selected={selected.has(n)}
                selectionMode={selectionMode}
                filterDimmed={filterDimmed}
                onPress={onPressCircle}
                onLongPress={onLongPressCircle}
              />
            );
          })}
        </View>
      );
    },
    [
      size,
      circleToInvestment,
      categoryColorById,
      selected,
      selectionMode,
      filterCategoryId,
      onPressCircle,
      onLongPressCircle,
    ],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<RowData> | null | undefined, index: number) => ({
      length: rowHeight,
      offset: rowHeight * index,
      index,
    }),
    [rowHeight],
  );

  const keyExtractor = useCallback((item: RowData) => String(item.start), []);

  return (
    <FlatList
      data={rows}
      renderItem={renderRow}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      initialNumToRender={20}
      maxToRenderPerBatch={20}
      windowSize={11}
      removeClippedSubviews
      contentContainerStyle={[
        styles.list,
        {
          paddingHorizontal: HORIZONTAL_PADDING,
          backgroundColor: c.background,
        },
      ]}
      style={{ backgroundColor: c.background }}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={ListHeaderComponent}
    />
  );
});

export default CircleGrid;

const styles = StyleSheet.create({
  list: {
    paddingTop: 8,
    paddingBottom: 160,
  },
  row: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  circleWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  circle: {
    alignItems: "center",
    justifyContent: "center",
  },
  circleText: {
    fontFamily: "Inter_500Medium",
    fontWeight: "500",
  },
});
