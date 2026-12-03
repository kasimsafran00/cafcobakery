# CAFCO — B2B bakery wholesale management

Internal business-management platform for wholesale bakeries: inventory, purchasing, billing, customer dues, deliveries and staff in one role-based workspace.

## Status

- ✅ Design system (`/styleguide`) — tokens and components from the Figma file
- ✅ Owner onboarding (sign in, create account, business profile, CSV product import, add/review team, setup complete)
- ⏳ Backend (Supabase) — onboarding currently stores data in the browser via `src/lib/onboarding/api.ts` (mock)
- ⏳ Dashboard, inventory, billing, customers, purchases, delivery

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000 (redirects to `/sign-in`). Design system: http://localhost:3000/styleguide

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · zod · papaparse

## Structure

```
src/app/                 routes (sign-in, sign-up, onboarding/*, dashboard, styleguide)
src/components/ui/       design-system components (Button, fields, chips, alerts, step pills)
src/components/onboarding/  split-screen shell, logo, brand art config, route guard
src/lib/onboarding/      types, validation, CSV import, state store, mock API
public/onboarding/       3D brand illustrations exported from Figma
```

## Product CSV format

`product_name, category, unit, wholesale_rate, purchase_rate, batch_no, quantity, expiry_date`
Required: `product_name`, `unit`, `wholesale_rate`, `quantity`. A template can be downloaded from the import screen.
