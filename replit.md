# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Mobile App: Peddi Laxmaiah Ayurvedic Store

Expo React Native app at `artifacts/mobile/`.

### Features
- **Sign-in gate**: Users must sign in with name/email/phone before entering. Profile stored in AsyncStorage via `UserContext`. Auth state gates all navigation.
- **26 products** across 6 categories with category images, WhatsApp ordering, out-of-stock toggle in admin
- **Favourites**: Heart button on every product card, toggled and persisted in AsyncStorage. "Favourites" filter chip in Products tab.
- **Google Maps**: Exact store location linked via `https://maps.app.goo.gl/rUNUGPr1JUwrUqWe9` — tappable address card + "Open in Google Maps" button on Home screen
- **5-star reviews**: Customers submit name-pre-filled review, get local push notification on submit (native only). Admin can delete via custom Modal (fixes web `Alert.alert` issue)
- **Push notifications**: `expo-notifications@~0.32.17`, notification handler set globally, permission requested on app start, local notification sent after review submission
- **Admin panel**: Password "Laxmaiah 2009", Products & Reviews tabs, delete via custom Modal (not Alert.alert so it works on web too)
- **Share**: Share button in header and product detail screens

### Key Files
- `contexts/UserContext.tsx` — user profile (name, email, phone), sign-in/sign-out
- `contexts/StoreContext.tsx` — products, reviews, out-of-stock, favorites, admin auth
- `app/sign-in.tsx` — sign-in screen (gate before app entry)
- `app/_layout.tsx` — root layout with UserProvider, StoreProvider, auth navigation gate, push notification setup
- `app/(tabs)/index.tsx` — Home with Google Maps link, welcome greeting
- `app/(tabs)/products.tsx` — product grid with Favourites filter
- `app/(tabs)/admin.tsx` — admin panel with custom delete Modal
- `app/add-review.tsx` — review form with auto-filled name + push notification
- `components/ProductCard.tsx` — card with heart/favourite button
- `constants/products.ts` — 26 products
- `constants/categoryImages.ts` — category image mapping

### Store Info
- WhatsApp: https://wa.me/9182329834
- Maps: https://maps.app.goo.gl/rUNUGPr1JUwrUqWe9
- Address: 605A, Chaitanya Nagar, Vivekananda Nagar, Kukatpally, Hyderabad 500072
- Admin password: "Laxmaiah 2009"
