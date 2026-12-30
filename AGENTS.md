# MediStore — Project Context for AI Agents

## What this project is
Multi-tenant pharmacy management SaaS. Each pharmacy is an independent tenant with its own products, sales, inventory and public website. A platform admin manages all pharmacies.

## Stack
- Next.js 16 App Router + TypeScript + Tailwind CSS
- Supabase (Postgres + Auth) — credentials in `.env.local`
- Recharts for charts, Lucide for icons

## Key architecture decisions
- **Tenant isolation** via `pharmacy_id` column on all tables — never query without filtering by pharmacy
- **Repository pattern** — all DB access goes through `src/lib/repositories/` — never call Supabase directly from components
- **Per-pharmacy features** — stored as JSONB `features` column on `pharmacies` table, read via `useFeatures(storeSlug)` hook
- **Public website themes** — stored as `website_theme` string on pharmacy, resolved via `src/lib/themes.ts`
- **Product images** — use `ProductImage` component from `src/components/ui/product-image.tsx` for automatic fallback, never raw `<img>` tags for products

## URL structure
- `/admin` — platform admin (all pharmacies)
- `/shop/[storeSlug]/admin` — pharmacy dashboard
- `/shop/[storeSlug]/pos` — POS billing
- `/shop/[storeSlug]/sales` — sales history
- `/shop/[storeSlug]/reports` — reports
- `/shop/[storeSlug]` — public pharmacy website (no auth required)

## Database tables
`pharmacies`, `products`, `sales`, `inventory_movements`, `platform_settings`
Full schema in `supabase/schema.sql` — always update this file when changing DB structure.

## Important files
- `src/types/index.ts` — all shared TypeScript interfaces
- `src/lib/repositories/` — Supabase data access
- `src/lib/hooks/useFeatures.ts` — per-pharmacy feature flags
- `src/lib/themes.ts` — public website theme definitions
- `src/lib/category-images.ts` — product image fallbacks by category
- `sample-data/products.csv` — 180 sample products for bulk upload
- `supabase/schema.sql` — canonical DB schema

## Rules
- Always update `supabase/schema.sql` when adding/changing tables or columns
- Never hardcode pharmacy names or IDs
- Never mix data between pharmacies
- Keep `'use client'` only where interactivity is needed — prefer server components for public pages
- RLS policies are open (`using (true)`) for now — tighten before production

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
