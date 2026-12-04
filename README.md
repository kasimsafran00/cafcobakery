# CAFCO — B2B bakery wholesale management

Internal business-management platform for wholesale bakeries: inventory, purchasing, billing, customer dues, deliveries and staff in one role-based workspace.

## Status

- ✅ Landing page (`/`) with the "Bakery clay" hero video (v3, delivery route)
- ✅ Owner onboarding v6, "card over the bakery": sign in, create account, verify phone, bakery, products (CSV, one by one or sample list), team, review crew, open for business
- ✅ Owner dashboard v2 (`/dashboard`) and inventory (`/inventory`) with sample Kozhikode data
- ⏳ Backend (Supabase): onboarding stores data in the browser via `src/lib/onboarding/api.ts` (mock); dashboard data lives in `src/lib/demo/data.ts`
- ⏳ Purchases, sales & bills, customers, collections, deliveries, staff, reports (placeholder pages)

Visitors can open a finished sample workspace from "Try the live demo" on the landing page or "Open the demo bakery" on sign in.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · zod · papaparse

## Structure

```
src/app/page.tsx              landing page
src/app/sign-in, sign-up, onboarding/*   onboarding v6
src/app/(app)/                owner app: dashboard, inventory, placeholder sections
src/components/onboarding/    card + live bakery scene, form kit, logo
src/components/app/           sidebar shell, icons, nav
src/lib/onboarding/           types, validation, CSV import, state store, mock API
src/lib/demo/data.ts          sample dashboard and inventory data
public/hero/                  hero background video and poster
public/dashboard/             hero card icons exported from Figma
```

## Product CSV format

`product_name, category, unit, wholesale_rate, purchase_rate, batch_no, quantity, expiry_date`
Required: `product_name`, `unit`, `wholesale_rate`, `quantity`. A template can be downloaded from the import screen.
