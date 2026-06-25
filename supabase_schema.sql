-- 1. Create Tables
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'sponsor', 'user')),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC NOT NULL,
  description TEXT,
  image_url TEXT,
  features TEXT[] DEFAULT '{}',
  demo_url TEXT DEFAULT '#',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.purchases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  template_id TEXT REFERENCES public.templates(id) ON DELETE RESTRICT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('active', 'pending', 'failed')),
  amount NUMERIC NOT NULL,
  payment_intent_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.sponsors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  company_name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  email TEXT NOT NULL,
  tier TEXT DEFAULT 'silver' CHECK (tier IN ('silver', 'gold', 'platinum')),
  logo_url TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('active', 'pending', 'failed')),
  amount NUMERIC NOT NULL,
  payment_intent_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT,
  content TEXT,
  image_url TEXT,
  category TEXT NOT NULL,
  author TEXT NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- 3. Helper Functions & RLS Policies
-- Helper function to check if a user is an admin without triggering RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles Policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can do everything on profiles" ON public.profiles USING (
  public.is_admin(auth.uid())
);

-- Templates Policies
CREATE POLICY "Anyone can view templates" ON public.templates FOR SELECT USING (true);
CREATE POLICY "Admins can manage templates" ON public.templates USING (
  public.is_admin(auth.uid())
);

-- Purchases Policies
CREATE POLICY "Users can view own purchases" ON public.purchases FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own purchases" ON public.purchases FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage purchases" ON public.purchases USING (
  public.is_admin(auth.uid())
);

-- Sponsors Policies
CREATE POLICY "Users can view own sponsorships" ON public.sponsors FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sponsorships" ON public.sponsors FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage sponsors" ON public.sponsors USING (
  public.is_admin(auth.uid())
);

-- Blog Posts Policies
CREATE POLICY "Anyone can view blog posts" ON public.blog_posts FOR SELECT USING (true);
CREATE POLICY "Admins can manage blog posts" ON public.blog_posts USING (
  public.is_admin(auth.uid())
);

-- 4. Automatically sync auth.users with profiles on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Insert Initial Mock Data
INSERT INTO public.templates (id, name, category, price, description, image_url, features, demo_url)
VALUES 
  ('kopi-nusantara', 'Kopi Nusantara - Landing Page', 'Kuliner', 499000, 'Landing page modern dengan galeri produk kopi lokal dan form kontak WhatsApp.', '☕', ARRAY['Desain Responsif', 'SEO Friendly', 'Form Kontak WhatsApp', 'Galeri Foto Menarik'], '#'),
  ('butik-cantik', 'Butik Cantik - E-Commerce', 'Fashion', 2999000, 'Toko online pakaian wanita premium dengan integrasi keranjang belanja dan Stripe.', '👗', ARRAY['Integrasi Stripe', 'Keranjang Belanja', 'Supabase Database', 'Admin Panel'], '#'),
  ('bersih-rapi', 'Jasa Bersih Rapi - Company Profile', 'Jasa', 1499000, 'Website company profile profesional untuk penyedia layanan kebersihan rumah tangga.', '🧹', ARRAY['5 Halaman Dinamis', 'Daftar Harga Jasa', 'Form Reservasi Online', 'Testimoni Pelanggan'], '#')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.blog_posts (id, title, summary, content, image_url, category, author, published_at)
VALUES 
  ('pentingnya-website-umkm', 'Mengapa UMKM Wajib Memiliki Website di Era Digital', 'Banyak bisnis kecil mengandalkan sosial media, namun memiliki website resmi memberikan kelebihan kredibilitas dan kontrol penuh atas penjualan Anda.', 'Di era digital saat ini, kehadiran online merupakan keharusan bagi setiap pelaku usaha kecil dan menengah (UMKM). Meskipun platform media sosial menawarkan cara mudah untuk terhubung dengan pelanggan, memiliki website sendiri memberikan tingkat profesionalisme yang jauh lebih tinggi. Dengan website mandiri, Anda dapat mengontrol penuh merek Anda, melacak perilaku pengunjung, mengoptimalkan SEO di Google, dan memiliki kebebasan tanpa khawatir algoritma media sosial berubah sewaktu-waktu.', '📰', 'Bisnis', 'RemeFlow Team', NOW() - INTERVAL '7 days'),
  ('tips-seo-lokal-umkm', 'Panduan Mudah SEO Lokal untuk Menarik Pelanggan Sekitar', 'Pelajari cara mengoptimalkan Google Business Profile dan kata kunci lokal agar UMKM Anda mudah ditemukan oleh warga terdekat.', 'SEO Lokal (Local Search Engine Optimization) adalah strategi luar biasa untuk membantu UMKM menjangkau pelanggan lokal di daerah mereka. Langkah pertamanya adalah mengklaim dan mengoptimalkan Google Business Profile Anda. Pastikan nama usaha, alamat, dan nomor telepon konsisten di semua platform. Gunakan kata kunci geografis pada konten website Anda, seperti ''Kopi Susu Jakarta Selatan'' atau ''Laundry Terdekat''. Ulasan positif dari pelanggan juga sangat menentukan peringkat pencarian Anda.', '🎯', 'Pemasaran', 'RemeFlow Marketing', NOW() - INTERVAL '6 days')
ON CONFLICT (id) DO NOTHING;

-- 6. Storage Bucket Configuration
-- Create a public bucket "sponsor-logos" if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('sponsor-logos', 'sponsor-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Policies for "sponsor-logos" bucket
-- Allow public access to view images
CREATE POLICY "Public Access to Logos"
ON storage.objects FOR SELECT
USING ( bucket_id = 'sponsor-logos' );

-- Allow authenticated/unauthenticated users to upload files if needed (or restrict to authenticated)
CREATE POLICY "Public/Authenticated Upload Logos"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'sponsor-logos' );

-- Allow public/authenticated users to update/delete their files
CREATE POLICY "Update Logos"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'sponsor-logos' );

CREATE POLICY "Delete Logos"
ON storage.objects FOR DELETE
USING ( bucket_id = 'sponsor-logos' );
