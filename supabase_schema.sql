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
  ('kopi-nusantara', 'Kopi Nusantara - Landing Page', 'Kuliner', 499000, 'Landing page modern dengan galeri produk kopi lokal dan form kontak WhatsApp.', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60', ARRAY['Desain Responsif', 'SEO Friendly', 'Form Kontak WhatsApp', 'Galeri Foto Menarik'], '/demo/kopi-nusantara'),
  ('butik-cantik', 'Butik Cantik - E-Commerce', 'Fashion', 2999000, 'Toko online pakaian wanita premium dengan integrasi keranjang belanja dan Stripe.', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=60', ARRAY['Integrasi Stripe', 'Keranjang Belanja', 'Supabase Database', 'Admin Panel'], '/demo/butik-cantik'),
  ('bersih-rapi', 'Jasa Bersih Rapi - Company Profile', 'Jasa', 1499000, 'Website company profile profesional untuk penyedia layanan kebersihan rumah tangga.', 'https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60', ARRAY['5 Halaman Dinamis', 'Daftar Harga Jasa', 'Form Reservasi Online', 'Testimoni Pelanggan'], '/demo/bersih-rapi'),
  ('techcorp-saas', 'TechCorp - SaaS Platform Landing Page', 'Teknologi', 2499000, 'Landing page modern untuk perusahaan SaaS dengan visualisasi grafik interaktif dan tabel harga.', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60', ARRAY['Dashboard Analytics', 'Tabel Paket Harga', 'Dark Mode Terintegrasi', 'Optimasi Kecepatan Loading'], '/demo/techcorp-saas'),
  ('edu-smart', 'EduSmart - Portal Belajar Online', 'Pendidikan', 1999000, 'Platform e-learning interaktif dengan manajemen kelas, modul belajar, dan sertifikat otomatis.', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60', ARRAY['Kursus Video & Teks', 'Sistem Kuis & Nilai', 'Sertifikat Kelulusan Otomatis', 'Database Siswa Supabase'], '/demo/edu-smart'),
  ('medika-care', 'MedikaCare - Website Klinik & Reservasi Dokter', 'Kesehatan', 1499000, 'Website medis profesional untuk klinik, apotek, atau praktik dokter mandiri dengan booking online.', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=60', ARRAY['Booking Jadwal Konsultasi', 'Profil Dokter Lengkap', 'Daftar Layanan Medis', 'Blog Artikel Kesehatan'], '/demo/medika-care'),
  ('prima-property', 'PrimaProperty - Katalog & Agensi Properti', 'Properti', 3499000, 'Website listing properti premium (rumah, apartemen, ruko) dengan fitur pencarian dan filter lokasi canggih.', 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&auto=format&fit=crop&q=60', ARRAY['Peta Lokasi Interaktif', 'Galeri Foto Properti', 'Formulir Kunjungan Lokasi', 'Filter Harga & Fasilitas'], '/demo/prima-property'),
  ('kreatif-studio', 'KreatifStudio - Portofolio Agensi Kreatif', 'Portofolio', 1299000, 'Website portofolio interaktif dengan animasi smooth untuk agensi desain, fotografer, atau freelancer.', 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60', ARRAY['Masonry Portofolio Grid', 'Animasi Transisi Halus', 'Integrasi Media Sosial', 'Form Kontak Klien'], '/demo/kreatif-studio'),
  ('fintech-growth', 'FintechGrowth - Finansial & Investasi App Landing Page', 'Teknologi', 2799000, 'Landing page modern untuk mempromosikan aplikasi keuangan, investasi saham, reksadana, dan e-wallet.', 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=60', ARRAY['Kalkulator Investasi', 'Komponen Grafik Keuangan', 'Statistik Interaktif', 'Keamanan Enkripsi SSL'], '/demo/fintech-growth'),
  ('laundry-kilat', 'LaundryKilat - Jasa Laundry Antar Jemput', 'Jasa', 899000, 'Website pemesanan laundry kiloan dan satuan dengan kalkulator biaya instan serta layanan antar jemput.', 'https://images.unsplash.com/photo-1502945015378-0e284ca1a5be?w=800&auto=format&fit=crop&q=60', ARRAY['Kalkulator Tarif Laundry', 'Form Order Antar Jemput', 'WhatsApp Notifikasi', 'Halaman Area Layanan'], '/demo/laundry-kilat'),
  ('kuliner-rasa', 'KulinerRasa - Website Restoran & Cafe', 'Kuliner', 1799000, 'Website mewah untuk restoran atau kafe yang menyajikan menu digital interaktif dan reservasi meja online.', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60', ARRAY['Reservasi Meja Online', 'Menu Makanan & Minuman', 'Galeri Suasana Resto', 'Testimoni Pembeli'], '/demo/kuliner-rasa'),
  ('gaya-casual', 'GayaCasual - Toko Online Fashion & Brand Lokal', 'Fashion', 2299000, 'E-commerce fashion minimalis modern dengan layout lookbook interaktif, filter ukuran, dan warna produk.', 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=800&auto=format&fit=crop&q=60', ARRAY['Fitur Lookbook Estetik', 'Filter Produk Lengkap', 'Pilihan Ukuran & Warna', 'Integrasi Pembayaran Otomatis'], '/demo/gaya-casual'),
  ('bengkel-maju', 'BengkelMaju - Booking Servis Kendaraan', 'Jasa', 999000, 'Website untuk bengkel mobil atau motor dengan fitur buat janji servis berkala secara online.', 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=800&auto=format&fit=crop&q=60', ARRAY['Sistem Antrean Booking', 'Katalog Layanan & Suku Cadang', 'Form Darurat / Derek Mobil', 'Testimoni & Reputasi'], '/demo/bengkel-maju'),
  ('studio-foto', 'StudioFoto - Fotografi & Booking Studio', 'Portofolio', 1499000, 'Website pameran karya fotografi profesional dengan sistem reservasi sesi foto dan sewa studio.', 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&auto=format&fit=crop&q=60', ARRAY['Galeri Foto Grid Indah', 'Booking Sesi & Studio', 'Paket Harga Fotografi', 'Download Hasil Foto Client'], '/demo/studio-foto'),
  ('catering-lezat', 'CateringLezat - Catering Event & Harian', 'Kuliner', 1199000, 'Website pemesanan paket catering untuk event kantor, syukuran, pernikahan, hingga catering sehat harian.', 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&auto=format&fit=crop&q=60', ARRAY['Kustomisasi Menu Pilihan', 'Pemesanan Paket Box / Prasmanan', 'Estimasi Total Biaya', 'Form Order WhatsApp'], '/demo/catering-lezat'),
  ('salon-beauty', 'SalonBeauty - Booking Layanan Kecantikan & Spa', 'Jasa', 1399000, 'Website salon kecantikan, barbershop, atau spa yang memudahkan booking terapis dan jam perawatan.', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop&q=60', ARRAY['Pilih Stylist / Terapis', 'Pilih Tanggal & Jam Perawatan', 'Daftar Layanan & Paket Salon', 'Form Review Pelanggan'], '/demo/salon-beauty'),
  ('travel-explore', 'TravelExplore - Portal Tour & Travel Agency', 'Jasa', 2899000, 'Website pemesanan paket tour wisata domestik dan internasional dengan rute perjalanan (itinerary) detail.', 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=60', ARRAY['Itinerary Rute Wisata', 'Peta Destinasi Utama', 'Sistem Pembayaran DP / Lunas', 'Review & Ulasan Traveler'], '/demo/travel-explore'),
  ('fit-life', 'FitLife - Landing Page Gym & Fitness Center', 'Jasa', 1299000, 'Landing page modern untuk pusat kebugaran / gym dengan informasi jadwal kelas dan profil personal trainer.', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=60', ARRAY['Jadwal Kelas Mingguan', 'Profil Personal Trainer', 'Kalkulator BMI Sederhana', 'Pendaftaran Member Online'], '/demo/fit-life'),
  ('agro-farm', 'AgroFarm - Hasil Tani & Organik E-Commerce', 'Kuliner', 1499000, 'Website e-commerce untuk produk tani, sayur organik, dan peternakan lokal segar yang diantar langsung ke rumah.', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=800&auto=format&fit=crop&q=60', ARRAY['Langganan Sayur Bulanan', 'Toko Belanja Keranjang', 'Resep Masakan Sehat Terintegrasi', 'Informasi Asal Kebun Tani'], '/demo/agro-farm'),
  ('legal-solusi', 'LegalSolusi - Website Firma Hukum & Pengacara', 'Jasa', 2199000, 'Website company profile profesional untuk kantor hukum atau pengacara pribadi dengan booking konsultasi.', 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=60', ARRAY['Booking Sesi Konsultasi Hukum', 'Profil Partner / Pengacara', 'Kategori Keahlian Hukum', 'Formulir Kontak Terenkripsi'], '/demo/legal-solusi'),
  -- Free Templates
  ('personal-web', 'Personal Portfolio - Web Basic', 'Portofolio', 0, 'Template website pribadi minimalis untuk menampilkan resume, riwayat edukasi, galeri portofolio karya, dan kontak media sosial.', 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60', ARRAY['Desain Single Page', 'Responsif HP/Tablet', 'Galeri Portofolio Ringkas', 'Form Kontak Sosial Media'], '/demo/personal-web'),
  ('warung-sederhana', 'Warung Sederhana - Landing Page Kuliner', 'Kuliner', 0, 'Website landing page sederhana untuk UMKM kuliner seperti warung makan, kedai kopi kecil, atau kedai jus.', 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=60', ARRAY['Menu Makanan & Minuman', 'Informasi Alamat & Peta', 'Jam Operasional Kedai', 'Tombol WhatsApp Order'], '/demo/warung-sederhana'),
  ('jasa-laundry', 'Jasa Laundry - Landing Page Basic', 'Jasa', 0, 'Template landing page fungsional untuk penyedia layanan laundry kiloan dengan penawaran paket harga dan kontak pemesanan cepat.', 'https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60', ARRAY['Daftar Paket & Harga Laundry', 'Form Order Antar Jemput', 'Informasi Alur Cuci', 'Testimoni Pelanggan'], '/demo/jasa-laundry')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  price = EXCLUDED.price,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  features = EXCLUDED.features,
  demo_url = EXCLUDED.demo_url;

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
