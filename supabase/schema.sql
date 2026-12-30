-- ============================================================
-- MediStore Schema
-- Run this in Supabase SQL Editor (drop all tables first)
-- ============================================================

-- Pharmacies (master tenant registry)
create table pharmacies (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  owner_name text not null,
  phone text not null,
  email text,
  address text,
  city text,
  district text,
  state text default 'Uttar Pradesh',
  pincode text,
  drug_licence_number text,
  licence_type text,
  licence_validity text,
  pharmacist_name text,
  pharmacist_reg_number text,
  pharmacist_qualification text,
  status text default 'active' check (status in ('active', 'inactive')),
  logo_url text,
  website_theme text default 'teal',
  business_hours jsonb,
  about text,
  features jsonb default '{"pos":true,"sales":true,"inventory":true,"reports":true,"bulk_upload":false}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Products
create table products (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references pharmacies(id) on delete cascade,
  name text not null,
  generic_name text,
  brand text,
  manufacturer text,
  category text not null,
  description text,
  mrp numeric(10,2) not null default 0,
  selling_price numeric(10,2) not null default 0,
  stock_quantity integer not null default 0,
  unit text not null default 'strip',
  barcode text,
  hsn_code text,
  gst_percent numeric(5,2) default 0,
  image_url text,
  status text default 'active' check (status in ('active', 'inactive')),
  slug text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(pharmacy_id, slug)
);

-- Sales
create table sales (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references pharmacies(id) on delete cascade,
  invoice_number text not null,
  customer_name text,
  customer_phone text,
  items jsonb not null default '[]',
  subtotal numeric(10,2) not null default 0,
  discount_amount numeric(10,2) not null default 0,
  gst_amount numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  payment_method text not null check (payment_method in ('cash', 'upi', 'card')),
  status text default 'completed' check (status in ('completed', 'cancelled', 'refunded')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Inventory movements
create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references pharmacies(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  product_name text not null,
  type text not null check (type in ('add', 'reduce', 'adjustment', 'sale')),
  quantity integer not null,
  previous_quantity integer not null,
  new_quantity integer not null,
  note text,
  batch_number text,
  expiry_date text,
  purchase_price numeric(10,2),
  created_at timestamptz default now(),
  created_by text
);

-- Users (roles + pharmacy assignment)
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('platform_admin', 'pharmacy_owner', 'pharmacist', 'staff')),
  pharmacy_id uuid references pharmacies(id) on delete cascade,
  name text,
  email text,
  created_at timestamptz default now()
);

alter table users enable row level security;
create policy "Allow all on users" on users for all using (true) with check (true);

-- Platform settings (global flags)
create table platform_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

-- Seed default platform settings
insert into platform_settings (key, value) values
  ('bulk_upload_enabled', 'false'),
  ('pos_enabled', 'true'),
  ('sales_history_enabled', 'true'),
  ('inventory_enabled', 'true'),
  ('reports_enabled', 'true');

-- Indexes
create index idx_products_pharmacy on products(pharmacy_id);
create index idx_sales_pharmacy on sales(pharmacy_id);
create index idx_sales_created on sales(pharmacy_id, created_at desc);
create index idx_inventory_pharmacy on inventory_movements(pharmacy_id);
create index idx_inventory_product on inventory_movements(product_id);

-- RLS
alter table pharmacies enable row level security;
alter table products enable row level security;
alter table sales enable row level security;
alter table inventory_movements enable row level security;
alter table platform_settings enable row level security;

-- Policies (open — tighten when role-based auth is added)
create policy "Allow all on pharmacies" on pharmacies for all using (true) with check (true);
create policy "Allow all on products" on products for all using (true) with check (true);
create policy "Allow all on sales" on sales for all using (true) with check (true);
create policy "Allow all on inventory_movements" on inventory_movements for all using (true) with check (true);
create policy "Allow all on platform_settings" on platform_settings for all using (true) with check (true);
