# TrackX

A visual investment tracker built as an Expo mobile app. The app shows a grid of 10,000 numbered circles where each circle represents ₹1,000 (toward a ₹1 Crore goal). Users tap (or multi-select) circles to log investments, organize them by category with custom colors, and see breakdowns on a dashboard.

## Architecture

- Single Expo artifact at `artifacts/trackx`.
- Frontend-only — all state persists to AsyncStorage via `contexts/AppContext.tsx`.
- No backend, no database, no OpenAPI spec.

## Key files

- `contexts/AppContext.tsx` — Categories + Investments state, AsyncStorage persistence, derived `circleToInvestment` map.
- `components/CircleGrid.tsx` — Virtualized FlatList rendering 1,000 rows × 10 columns of memoized circle items.
- `components/InvestmentSheet.tsx` — Bottom-sheet form for creating/editing investments (name, date, count, category, notes, link, photo).
- `components/InvestmentDetailSheet.tsx` — Read-only investment view with edit/delete actions.
- `components/CategoryPicker.tsx` — Inline horizontal chip selector with "add new" modal.
- `components/PieChart.tsx` — react-native-svg donut chart for category share.
- `app/(tabs)/index.tsx` — Home: grid + selection bar + search/filter.
- `app/(tabs)/dashboard.tsx` — Overview hero + stats + category rankings + recent + CSV export.
- `app/(tabs)/categories.tsx` — Category CRUD.

## Theme

Emerald/teal premium palette (`constants/colors.ts`). Auto light/dark via system color scheme. 16-color palette for category swatches.

## Features

- Tap empty circle → opens entry form for that single circle
- Long-press circle → enter selection mode, multi-select more circles, then add as one investment
- Tap filled circle → opens read-only detail sheet (edit / delete from there)
- Search investments by name/notes/category — matched circles highlight, others dim
- Filter by category from chip row
- Dashboard: hero progress, capacity remaining, donut chart, category rankings with bars and percentages, recent activity list
- CSV export (web download / native Share)
- Photo attachment via expo-image-picker
- Reference link opens in expo-web-browser
- Haptic feedback on selection, save, and key actions (native only)

## Constants

- `TOTAL_CIRCLES = 10000`
- `RUPEES_PER_CIRCLE = 1000`
- Default seeded categories: Stocks, Mutual Funds, Crypto, Real Estate, Gold, Fixed Deposit
