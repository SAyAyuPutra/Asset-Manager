import type { Category, Investment } from "@/types";
import { RUPEES_PER_CIRCLE } from "@/types";

function escapeCsv(value: string): string {
  if (value == null) return "";
  const needsQuotes = /[",\n\r]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function buildInvestmentsCSV(
  investments: Investment[],
  categories: Category[],
): string {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const headers = [
    "ID",
    "Asset Name",
    "Category",
    "Date",
    "Circles",
    "Amount (INR)",
    "Circle Numbers",
    "Reference Link",
    "Notes",
  ];
  const rows = investments.map((inv) => [
    inv.id,
    escapeCsv(inv.name),
    escapeCsv(catMap.get(inv.categoryId) ?? "Uncategorized"),
    inv.date,
    String(inv.circleNumbers.length),
    String(inv.circleNumbers.length * RUPEES_PER_CIRCLE),
    escapeCsv(inv.circleNumbers.join(", ")),
    escapeCsv(inv.referenceLink ?? ""),
    escapeCsv(inv.notes ?? ""),
  ]);
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
