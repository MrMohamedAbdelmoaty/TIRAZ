-- ============================================================
-- طِراز | TIRAZ — Supabase schema (tiraz_ prefix)
-- متوافق مع مشروع School (mxseuwlhhkqkpgofecoa)
-- آمن للتنفيذ أكثر من مرة (idempotent)
-- ============================================================

-- ---------- 1) المنتجات ----------
create table if not exists public.tiraz_products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ar text not null,
  name_en text,
  description_ar text,
  description_en text,
  base_price numeric(10,2) not null default 0,
  category text default 'general',
  is_b2b boolean default false,
  image_url text,
  min_qty int default 1,
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ---------- 2) الطلبات ----------
create table if not exists public.tiraz_orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text unique,
  customer_name text not null,
  customer_phone text,
  customer_city text,
  customer_note text,
  embroidery_name text,
  thread_color text,
  order_type text default 'b2c',
  org_name text,
  org_type text,
  qty_estimated text,
  logo_url text,
  subtotal numeric(10,2) default 0,
  shipping_fee numeric(10,2) default 0,
  total numeric(10,2) default 0,
  status text default 'new',
  payment_method text default 'cod',
  payment_status text default 'pending',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- 3) عناصر الطلب ----------
create table if not exists public.tiraz_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.tiraz_orders(id) on delete cascade,
  product_slug text,
  product_name text,
  embroidery_name text,
  thread_color text,
  qty int default 1,
  unit_price numeric(10,2) default 0,
  line_total numeric(10,2) default 0
);

-- ---------- 4) عروض الأسعار للشركات ----------
create table if not exists public.tiraz_quotes (
  id uuid primary key default gen_random_uuid(),
  org_name text not null,
  org_type text,
  contact_phone text not null,
  qty_range text,
  logo_url text,
  message text,
  status text default 'new',
  created_at timestamptz default now()
);

-- ---------- 5) المشتركون ----------
create table if not exists public.tiraz_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  locale text default 'ar',
  created_at timestamptz default now()
);

-- ---------- 6) كلمة سر الأدمن ----------
create table if not exists public.tiraz_admin_settings (
  id int primary key default 1,
  read_token text not null default 'change-me-please',
  constraint tiraz_admin_one_row check (id = 1)
);
insert into public.tiraz_admin_settings (id, read_token) values (1, 'change-me-please') on conflict (id) do nothing;

-- ---------- 7) إعدادات الموقع ----------
create table if not exists public.tiraz_site_settings (
  id int primary key default 1,
  brand_name_ar text default 'طِراز',
  brand_name_en text default 'Tiraz',
  whatsapp text default '966500000000',
  admin_name text default 'محمد عبدالمعطى',
  announcement text default 'خصم 10% على أول طلب بالكود FIRST10',
  hero_title text default 'اسمك، مطرَّز *بحرفية* من قلب مكة المكرمة',
  hero_sub text default 'مش طباعة ولا ستيكر. تطريز حقيقي بالخيط على مكناتنا.',
  city text default 'مكة المكرمة',
  email text default 'hello@tiraz.sa',
  address text default 'مكة المكرمة — حي العزيزية',
  cr_number text default '',
  vat_number text default '',
  shipping_makkah numeric default 25,
  shipping_west numeric default 30,
  shipping_ksa numeric default 35,
  free_above numeric default 300,
  instagram text default '',
  updated_at timestamptz default now(),
  constraint tiraz_site_one_row check (id = 1)
);
insert into public.tiraz_site_settings (id) values (1) on conflict (id) do nothing;

-- ============================================================
-- RLS + الدوال
-- ============================================================
alter table public.tiraz_products enable row level security;
alter table public.tiraz_orders enable row level security;
alter table public.tiraz_order_items enable row level security;
alter table public.tiraz_quotes enable row level security;
alter table public.tiraz_subscribers enable row level security;
alter table public.tiraz_admin_settings enable row level security;
alter table public.tiraz_site_settings enable row level security;

create or replace function public.tiraz_is_admin(tok text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tiraz_admin_settings where id = 1 and read_token = tok);
$$;
grant execute on function public.tiraz_is_admin(text) to anon, authenticated;

create or replace function public.tiraz_check_admin(tok text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tiraz_admin_settings where id = 1 and read_token = tok);
$$;
grant execute on function public.tiraz_check_admin(text) to anon;

-- ============================================================
-- POLICIES (idempotent — يسقط القديم أولًا)
-- ============================================================
drop policy if exists "tiraz public read products" on public.tiraz_products;
create policy "tiraz public read products" on public.tiraz_products
  for select to anon using (is_active = true);

drop policy if exists "tiraz admin read products" on public.tiraz_products;
create policy "tiraz admin read products" on public.tiraz_products
  for select to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz admin insert products" on public.tiraz_products;
create policy "tiraz admin insert products" on public.tiraz_products
  for insert to anon with check (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz admin update products" on public.tiraz_products;
create policy "tiraz admin update products" on public.tiraz_products
  for update to anon
  using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'))
  with check (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz admin delete products" on public.tiraz_products;
create policy "tiraz admin delete products" on public.tiraz_products
  for delete to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz public read settings" on public.tiraz_site_settings;
create policy "tiraz public read settings" on public.tiraz_site_settings
  for select to anon using (true);

drop policy if exists "tiraz admin update settings" on public.tiraz_site_settings;
create policy "tiraz admin update settings" on public.tiraz_site_settings
  for update to anon
  using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'))
  with check (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz anon insert orders" on public.tiraz_orders;
create policy "tiraz anon insert orders" on public.tiraz_orders
  for insert to anon with check (true);

drop policy if exists "tiraz admin read orders" on public.tiraz_orders;
create policy "tiraz admin read orders" on public.tiraz_orders
  for select to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz admin update orders" on public.tiraz_orders;
create policy "tiraz admin update orders" on public.tiraz_orders
  for update to anon
  using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'))
  with check (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz admin delete orders" on public.tiraz_orders;
create policy "tiraz admin delete orders" on public.tiraz_orders
  for delete to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz anon insert order_items" on public.tiraz_order_items;
create policy "tiraz anon insert order_items" on public.tiraz_order_items
  for insert to anon with check (true);

drop policy if exists "tiraz admin read order_items" on public.tiraz_order_items;
create policy "tiraz admin read order_items" on public.tiraz_order_items
  for select to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz anon insert quotes" on public.tiraz_quotes;
create policy "tiraz anon insert quotes" on public.tiraz_quotes
  for insert to anon with check (true);

drop policy if exists "tiraz admin read quotes" on public.tiraz_quotes;
create policy "tiraz admin read quotes" on public.tiraz_quotes
  for select to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz admin update quotes" on public.tiraz_quotes;
create policy "tiraz admin update quotes" on public.tiraz_quotes
  for update to anon
  using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'))
  with check (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz admin delete quotes" on public.tiraz_quotes;
create policy "tiraz admin delete quotes" on public.tiraz_quotes
  for delete to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz anon insert subscribers" on public.tiraz_subscribers;
create policy "tiraz anon insert subscribers" on public.tiraz_subscribers
  for insert to anon with check (true);

drop policy if exists "tiraz admin read subscribers" on public.tiraz_subscribers;
create policy "tiraz admin read subscribers" on public.tiraz_subscribers
  for select to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

drop policy if exists "tiraz admin delete subscribers" on public.tiraz_subscribers;
create policy "tiraz admin delete subscribers" on public.tiraz_subscribers
  for delete to anon using (public.tiraz_is_admin(current_setting('request.headers', true)::json->>'x-admin-token'));

-- ============================================================
-- SEED المنتجات
-- ============================================================
insert into public.tiraz_products (slug, name_ar, name_en, description_ar, description_en, base_price, category, is_b2b, min_qty, sort_order) values
('prayer-rug','سجادة صلاة مطرزة','Embroidered prayer rug','خامة فخمة، الاسم مطرز بخيط ذهبي في قلب السجادة — هدية مثالية لكل زائر.','Premium fabric with your name stitched in gold thread.',149,'rug',false,1,1),
('baby-towels','طقم مناشف مواليد','Baby towel set','3 قطع قطنية ناعمة بالاسم والتاريخ — الهدية اللي بتفضل مع المولود سنين.','3 soft cotton pieces with name and date.',199,'towels',false,1,2),
('sequin-abaya','عباية ترتر مطرزة','Sequin embroidered abaya','تطريز ترتر ذهبي على قماش فخم — تصميمك أو تصميمنا، ومقاسك بالظبط.','Gold sequin embroidery on premium fabric.',399,'abaya',false,1,3),
('gift-set','طقم هدايا متكامل','Complete gift set','سجادة + مسبحة + عطر في علبة فاخرة باسم المهدي والمهدى له — هدية الضيوف.','Prayer rug + beads + perfume in a luxury box.',249,'gift',false,1,4),
('tote-bag','شنطة قماش مطرزة','Embroidered tote bag','شنطة يومية عملية باسمك أو اسم براندك — الأكثر طلبًا في الأطقم الجماعية.','Everyday bag with your name or brand.',89,'bag',false,1,5),
('uniform-jacket','جاكيت يونيفورم بشنيط','Chenille uniform jacket','شعار مدرستك أو ناديك أو كافيك — شنيط بارز يدوم سنوات. أسعار خاصة للكميات.','Raised chenille logo for schools and clubs.',189,'uniform',true,10,6)
on conflict (slug) do nothing;

-- ============================================================
-- ملاحظة: كلمة سر الأدمن الافتراضية = change-me-please
-- غيّرها من لوحة التحكم أو:
-- update public.tiraz_admin_settings set read_token='كلمتك' where id=1;
-- ============================================================

-- ============================================================
-- تغيير باسورد الأدمن من داخل اللوحة (بدون كود)
-- ============================================================
create or replace function public.tiraz_set_admin_token(old_tok text, new_tok text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if new_tok is null or length(trim(new_tok)) < 6 then
    return false;
  end if;
  if not exists (select 1 from public.tiraz_admin_settings where id = 1 and read_token = old_tok) then
    return false;
  end if;
  update public.tiraz_admin_settings set read_token = trim(new_tok) where id = 1;
  return true;
end;
$$;
grant execute on function public.tiraz_set_admin_token(text, text) to anon;
