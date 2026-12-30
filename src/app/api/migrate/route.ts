import { NextResponse } from 'next/server'

const PROJECT_REF = 'pnbjtabwqyzmkrzrihmm'

const SCHEMA = `
create table if not exists pharmacies (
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
  website_theme text default 'default',
  business_hours jsonb,
  about text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists products (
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

create table if not exists sales (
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

create table if not exists inventory_movements (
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

create index if not exists idx_products_pharmacy on products(pharmacy_id);
create index if not exists idx_sales_pharmacy on sales(pharmacy_id);
create index if not exists idx_sales_created on sales(pharmacy_id, created_at desc);
create index if not exists idx_inventory_pharmacy on inventory_movements(pharmacy_id);
create index if not exists idx_inventory_product on inventory_movements(product_id);

alter table pharmacies enable row level security;
alter table products enable row level security;
alter table sales enable row level security;
alter table inventory_movements enable row level security;

do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'pharmacies' and policyname = 'Allow all on pharmacies') then
    create policy "Allow all on pharmacies" on pharmacies for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'products' and policyname = 'Allow all on products') then
    create policy "Allow all on products" on products for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'sales' and policyname = 'Allow all on sales') then
    create policy "Allow all on sales" on sales for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'inventory_movements' and policyname = 'Allow all on inventory_movements') then
    create policy "Allow all on inventory_movements" on inventory_movements for all using (true) with check (true);
  end if;
end $$;
`

export async function POST() {
  const accessToken = process.env.SUPABASE_ACCESS_TOKEN
  if (!accessToken) {
    return NextResponse.json({ success: false, error: 'SUPABASE_ACCESS_TOKEN not set in .env.local' }, { status: 400 })
  }

  try {
    const res = await fetch(
      `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ query: SCHEMA }),
      }
    )

    const data = await res.json()
    if (!res.ok) {
      return NextResponse.json({ success: false, error: data.message || JSON.stringify(data) }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Tables created successfully' })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
