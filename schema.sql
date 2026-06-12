-- Enable UUID generation extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE (Linked to Supabase Auth)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  role text check (role in ('admin', 'sponsor', 'user')) default 'user' not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Migration support for existing schema
alter table public.profiles add column if not exists role text check (role in ('admin', 'sponsor', 'user')) default 'user';
update public.profiles set role = 'user' where role is null;

-- Enable Row Level Security (RLS) for profiles
alter table public.profiles enable row level security;

-- Policies for Profiles
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone" 
  on public.profiles for select 
  using (true);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

-- Trigger to automatically insert a profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id, 
    new.raw_user_meta_data->>'full_name',
    coalesce(new.raw_user_meta_data->>'role', 'user')
  );
  return new;
end;
$$ language plpgsql security definer;


create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. TEMPLATES TABLE (Store available website templates)
create table public.templates (
  id text primary key,
  name text not null,
  category text not null,
  price numeric not null,
  description text,
  image_url text,
  features text[] default '{}'::text[],
  demo_url text default '#',
  download_url text default '#',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for templates
alter table public.templates enable row level security;

-- Policies for Templates
drop policy if exists "Templates are viewable by everyone" on public.templates;
create policy "Templates are viewable by everyone" 
  on public.templates for select 
  using (true);

drop policy if exists "Only admins can modify templates" on public.templates;
create policy "Only admins can modify templates" 
  on public.templates for all 
  using (false);


-- 3. PURCHASES TABLE (Track template sales and user acquisitions)
create table public.purchases (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  template_id text references public.templates on delete restrict not null,
  status text check (status in ('pending', 'active', 'failed')) default 'pending' not null,
  payment_intent_id text,
  amount numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for purchases
alter table public.purchases enable row level security;

-- Policies for Purchases
drop policy if exists "Users can view their own purchases" on public.purchases;
create policy "Users can view their own purchases" 
  on public.purchases for select 
  using (auth.uid() = user_id);

drop policy if exists "Service role or systems can insert/update purchases" on public.purchases;
create policy "Service role or systems can insert/update purchases" 
  on public.purchases for all 
  using (auth.uid() = user_id);


-- 4. BLOG POSTS TABLE (Store articles and news)
create table public.blog_posts (
  id text primary key,
  title text not null,
  summary text not null,
  content text not null,
  image_url text,
  category text not null,
  author text default 'Admin' not null,
  published_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for blog posts
alter table public.blog_posts enable row level security;

-- Policies for Blog Posts
drop policy if exists "Blog posts are viewable by everyone" on public.blog_posts;
create policy "Blog posts are viewable by everyone" 
  on public.blog_posts for select 
  using (true);

drop policy if exists "Only admins can modify blog posts" on public.blog_posts;
create policy "Only admins can modify blog posts" 
  on public.blog_posts for all 
  using (false);


-- 5. INSERT SAMPLE DATA
insert into public.templates (id, name, category, price, description, image_url, features, demo_url, download_url)
values 
  (
    'kopi-nusantara',
    'Kopi Nusantara - Landing Page',
    'Kuliner',
    499000,
    'Landing page modern dengan galeri produk kopi lokal dan form kontak WhatsApp.',
    '☕',
    array['Desain Responsif untuk Handphone & Tablet', 'Optimasi SEO Google tingkat dasar', 'Form Pemesanan & Kontak WhatsApp Terintegrasi', 'Galeri Foto Produk Menarik', 'Hosting Gratis di Vercel & Supabase', 'Domain gratis (.my.id / .biz.id)'],
    '#',
    '#'
  ),
  (
    'butik-cantik',
    'Butik Cantik - E-Commerce',
    'Fashion',
    2999000,
    'Toko online pakaian wanita premium dengan integrasi keranjang belanja dan Stripe.',
    '👗',
    array['Keranjang Belanja Dinamis', 'Integrasi Payment Gateway Stripe', 'Autentikasi User (Supabase Auth)', 'Database Produk & Stok Supabase', 'Admin Panel Sederhana untuk Tambah/Ubah Produk', 'Domain gratis (.com / .co.id)'],
    '#',
    '#'
  ),
  (
    'bersih-rapi',
    'Jasa Bersih Rapi - Company Profile',
    'Jasa',
    1499000,
    'Website company profile profesional untuk penyedia layanan kebersihan rumah tangga.',
    '🧹',
    array['Hingga 5 Halaman Profil Perusahaan', 'Daftar Detail Layanan & Harga Jasa', 'Form Reservasi & Kontak Online', 'Testimoni & Review Pelanggan Terintegrasi', 'Setup Google Analytics & SEO Utama', 'Domain gratis (.com / .co.id)'],
    '#',
    '#'
  )
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  description = excluded.description,
  image_url = excluded.image_url,
  features = excluded.features;

insert into public.blog_posts (id, title, summary, content, image_url, category, author, published_at)
values
  (
    'pentingnya-website-umkm',
    'Mengapa UMKM Wajib Memiliki Website di Era Digital',
    'Banyak bisnis kecil mengandalkan sosial media, namun memiliki website resmi memberikan kelebihan kredibilitas dan kontrol penuh atas penjualan Anda.',
    'Di era digital saat ini, kehadiran online merupakan keharusan bagi setiap pelaku usaha kecil dan menengah (UMKM). Meskipun platform media sosial menawarkan cara mudah untuk terhubung dengan pelanggan, memiliki website sendiri memberikan tingkat profesionalisme yang jauh lebih tinggi. Dengan website mandiri, Anda dapat mengontrol penuh merek Anda, melacak perilaku pengunjung, mengoptimalkan SEO di Google, dan memiliki kebebasan tanpa khawatir algoritma media sosial berubah sewaktu-waktu. Selain itu, dengan website e-commerce yang terintegrasi pembayaran digital, transaksi penjualan dapat berlangsung otomatis selama 24 jam sehari.',
    '📰',
    'Bisnis',
    'RemeFlow Team',
    now() - interval '1 day'
  ),
  (
    'tips-seo-lokal-umkm',
    'Panduan Mudah SEO Lokal untuk Menarik Pelanggan Sekitar',
    'Pelajari cara mengoptimalkan Google Business Profile dan kata kunci lokal agar UMKM Anda mudah ditemukan oleh warga terdekat.',
    'SEO Lokal (Local Search Engine Optimization) adalah strategi luar biasa untuk membantu UMKM menjangkau pelanggan lokal di daerah mereka. Langkah pertamanya adalah mengklaim dan mengoptimalkan Google Business Profile Anda. Pastikan nama usaha, alamat, dan nomor telepon konsisten di semua platform. Gunakan kata kunci geografis pada konten website Anda, seperti ''Kopi Susu Jakarta Selatan'' atau ''Laundry Terdekat''. Ulasan positif dari pelanggan juga sangat menentukan peringkat pencarian Anda di Google Maps dan hasil pencarian lokal lainnya.',
    '🎯',
    'Pemasaran',
    'RemeFlow Marketing',
    now()
  )
on conflict (id) do update set
  title = excluded.title,
  summary = excluded.summary,
  content = excluded.content,
  image_url = excluded.image_url,
  category = excluded.category,
  author = excluded.author;


-- 6. SPONSORS TABLE (Track brand sponsorships)
create table if not exists public.sponsors (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  company_name text not null,
  website_url text not null,
  email text not null,
  tier text check (tier in ('silver', 'gold', 'platinum')) not null,
  logo_url text not null,
  status text check (status in ('pending', 'active', 'failed')) default 'pending' not null,
  payment_intent_id text,
  amount numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for sponsors
alter table public.sponsors enable row level security;

-- Policies for Sponsors
drop policy if exists "Sponsors are viewable by everyone" on public.sponsors;
create policy "Sponsors are viewable by everyone" 
  on public.sponsors for select 
  using (true);

drop policy if exists "Users can view and insert their own sponsorships" on public.sponsors;
create policy "Users can view and insert their own sponsorships" 
  on public.sponsors for all 
  using (auth.uid() = user_id);

-- Storage bucket configuration for sponsor-logos if storage schema is available
insert into storage.buckets (id, name, public)
values ('sponsor-logos', 'sponsor-logos', true)
on conflict (id) do nothing;

drop policy if exists "Public Access to sponsor-logos" on storage.objects;
create policy "Public Access to sponsor-logos"
  on storage.objects for select
  using (bucket_id = 'sponsor-logos');

drop policy if exists "Authenticated users can upload sponsor logos" on storage.objects;
create policy "Authenticated users can upload sponsor logos"
  on storage.objects for insert
  with check (bucket_id = 'sponsor-logos' and auth.role() = 'authenticated');

