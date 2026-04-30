import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { CATEGORY_COLORS } from "@/constants/colors";
import { genId } from "@/lib/format";
import type { Category, Investment } from "@/types";
import { TOTAL_CIRCLES } from "@/types";

const STORAGE_KEY = "trackx:v1";

const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-stocks", name: "Stocks", color: CATEGORY_COLORS[0] },
  { id: "cat-mutual-funds", name: "Mutual Funds", color: CATEGORY_COLORS[1] },
  { id: "cat-crypto", name: "Crypto", color: CATEGORY_COLORS[2] },
  { id: "cat-real-estate", name: "Real Estate", color: CATEGORY_COLORS[3] },
  { id: "cat-gold", name: "Gold", color: CATEGORY_COLORS[11] },
  { id: "cat-fd", name: "Fixed Deposit", color: CATEGORY_COLORS[4] },
];

interface PersistShape {
  categories: Category[];
  investments: Investment[];
}

interface AppContextValue {
  categories: Category[];
  investments: Investment[];
  circleToInvestment: Map<number, Investment>;
  loading: boolean;
  addCategory: (name: string, color: string) => Category;
  updateCategory: (id: string, patch: Partial<Omit<Category, "id">>) => void;
  deleteCategory: (id: string) => void;
  addInvestment: (
    data: Omit<Investment, "id" | "createdAt">,
  ) => Investment | null;
  updateInvestment: (
    id: string,
    patch: Partial<Omit<Investment, "id" | "createdAt">>,
  ) => void;
  deleteInvestment: (id: string) => void;
  getInvestment: (id: string) => Investment | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (cancelled) return;
        if (raw) {
          const parsed = JSON.parse(raw) as PersistShape;
          if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
            setCategories(parsed.categories);
          }
          if (Array.isArray(parsed.investments)) {
            setInvestments(parsed.investments);
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ categories, investments } satisfies PersistShape),
    ).catch(() => {});
  }, [categories, investments, loading]);

  const circleToInvestment = useMemo(() => {
    const map = new Map<number, Investment>();
    for (const inv of investments) {
      for (const n of inv.circleNumbers) {
        map.set(n, inv);
      }
    }
    return map;
  }, [investments]);

  const addCategory = useCallback((name: string, color: string): Category => {
    const cat: Category = { id: genId(), name: name.trim(), color };
    setCategories((prev) => [...prev, cat]);
    return cat;
  }, []);

  const updateCategory = useCallback(
    (id: string, patch: Partial<Omit<Category, "id">>) => {
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      );
    },
    [],
  );

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setInvestments((prev) => prev.filter((inv) => inv.categoryId !== id));
  }, []);

  const addInvestment = useCallback(
    (data: Omit<Investment, "id" | "createdAt">): Investment | null => {
      const filteredCircles = data.circleNumbers.filter(
        (n) => n >= 1 && n <= TOTAL_CIRCLES,
      );
      if (filteredCircles.length === 0) return null;
      const inv: Investment = {
        ...data,
        circleNumbers: Array.from(new Set(filteredCircles)).sort(
          (a, b) => a - b,
        ),
        id: genId(),
        createdAt: Date.now(),
      };
      setInvestments((prev) => {
        // remove any other investments that include these circles
        const taken = new Set(inv.circleNumbers);
        const cleaned = prev
          .map((p) => ({
            ...p,
            circleNumbers: p.circleNumbers.filter((n) => !taken.has(n)),
          }))
          .filter((p) => p.circleNumbers.length > 0);
        return [...cleaned, inv];
      });
      return inv;
    },
    [],
  );

  const updateInvestment = useCallback(
    (
      id: string,
      patch: Partial<Omit<Investment, "id" | "createdAt">>,
    ) => {
      setInvestments((prev) => {
        const target = prev.find((p) => p.id === id);
        if (!target) return prev;
        const nextCircles = patch.circleNumbers
          ? Array.from(
              new Set(
                patch.circleNumbers.filter(
                  (n) => n >= 1 && n <= TOTAL_CIRCLES,
                ),
              ),
            ).sort((a, b) => a - b)
          : target.circleNumbers;
        const taken = new Set(nextCircles);
        return prev
          .map((p) => {
            if (p.id === id) {
              return { ...p, ...patch, circleNumbers: nextCircles };
            }
            // remove overlapping circles from other investments
            return {
              ...p,
              circleNumbers: p.circleNumbers.filter((n) => !taken.has(n)),
            };
          })
          .filter((p) => p.circleNumbers.length > 0);
      });
    },
    [],
  );

  const deleteInvestment = useCallback((id: string) => {
    setInvestments((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const getInvestment = useCallback(
    (id: string) => investments.find((p) => p.id === id),
    [investments],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      categories,
      investments,
      circleToInvestment,
      loading,
      addCategory,
      updateCategory,
      deleteCategory,
      addInvestment,
      updateInvestment,
      deleteInvestment,
      getInvestment,
    }),
    [
      categories,
      investments,
      circleToInvestment,
      loading,
      addCategory,
      updateCategory,
      deleteCategory,
      addInvestment,
      updateInvestment,
      deleteInvestment,
      getInvestment,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
