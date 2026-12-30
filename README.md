# MediStore

Multi-tenant pharmacy management SaaS platform for independent medical stores and pharmacies, initially targeting pharmacies in Uttar Pradesh, India.

## Tech Stack

- **Framework** — Next.js 16 (App Router)
- **Language** — TypeScript
- **Styling** — Tailwind CSS
- **Database** — Supabase (PostgreSQL)
- **Auth** — Supabase Auth
- **Charts** — Recharts
- **Icons** — Lucide React
- **Hosting** — Vercel

## Features

- **Platform Admin** — Manage all pharmacies, feature controls per pharmacy
- **Pharmacy Dashboard** — Sales overview, charts, low stock alerts
- **POS Billing** — Fast billing with cart, discounts, GST, invoice generation
- **Products** — Full CRUD, bulk CSV upload with upsert, image support
- **Inventory** — Stock adjustment, movement history
- **Sales History** — Invoices, refunds, cancellations, print support
- **Reports** — Sales charts, best sellers, payment breakdown
- **Public Website** — Each pharmacy gets its own branded website with theme picker
- **Multi-tenant** — Fully isolated data per pharmacy

## Getting Started

### 1. Clone and install

```bash
cd medistore
npm install
```

### 2. Set up environment variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. Set up the database

Run `supabase/schema.sql` in your Supabase SQL Editor to create all tables.

### 4. Create an admin user

Go to Supabase Dashboard → Authentication → Users → Add User.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
  app/                        # Next.js App Router pages
    admin/                    # Platform admin panel
    shop/[storeSlug]/         # Per-pharmacy routes
      admin/                  # Pharmacy dashboard
      pos/                    # POS billing
      sales/                  # Sales history
      reports/                # Reports
      products/               # Public product pages
  components/
    ui/                       # Shared UI components
    layout/                   # Sidebar layouts
    pharmacy/                 # Pharmacy-specific components
  lib/
    repositories/             # Data access layer (Supabase)
    hooks/                    # Custom React hooks
    utils/                    # Formatters, helpers
    themes.ts                 # Public website themes
    category-images.ts        # Product image fallbacks
  types/                      # TypeScript interfaces
sample-data/
  products.csv                # 180 sample products with images
supabase/
  schema.sql                  # Full database schema
```

## URL Structure

| URL | Description |
|-----|-------------|
| `/` | Landing page |
| `/login` | Login |
| `/admin` | Platform admin dashboard |
| `/admin/pharmacies` | Manage all pharmacies |
| `/admin/pharmacies/[id]` | Pharmacy detail + feature controls |
| `/shop/[slug]` | Public pharmacy website |
| `/shop/[slug]/admin` | Pharmacy dashboard |
| `/shop/[slug]/pos` | POS billing |
| `/shop/[slug]/sales` | Sales history |
| `/shop/[slug]/reports` | Reports |
| `/shop/[slug]/admin/products` | Product management |
| `/shop/[slug]/admin/inventory` | Inventory management |

## Database Schema

Five tables — all with RLS enabled:

- `pharmacies` — master tenant registry with per-pharmacy feature flags
- `products` — pharmacy products with image URL and category
- `sales` — invoices with line items stored as JSONB
- `inventory_movements` — stock history
- `platform_settings` — global platform configuration

## Deployment

Deploy to Vercel — set the three environment variables and deploy. No additional infrastructure required.
