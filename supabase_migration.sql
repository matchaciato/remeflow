-- 1. Tambah kolom file_url di tabel templates untuk file zip produk jika belum ada
ALTER TABLE public.templates ADD COLUMN IF NOT EXISTS file_url TEXT;

-- 2. Buat tabel audit_logs untuk mencatat aksi admin
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE SET NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Aktifkan RLS untuk audit_logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Buat Policy RLS untuk audit_logs (Hanya Admin yang bisa mengelola/melihat)
DROP POLICY IF EXISTS "Admins can do everything on audit_logs" ON public.audit_logs;
CREATE POLICY "Admins can do everything on audit_logs" ON public.audit_logs USING (
  public.is_admin(auth.uid())
);

-- 3. Buat tabel sponsor_tracking untuk impresi dan klik logo
CREATE TABLE IF NOT EXISTS public.sponsor_tracking (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sponsor_id UUID REFERENCES public.sponsors(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('impression', 'click')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Aktifkan RLS untuk sponsor_tracking
ALTER TABLE public.sponsor_tracking ENABLE ROW LEVEL SECURITY;

-- Buat Policy RLS untuk sponsor_tracking
DROP POLICY IF EXISTS "Anyone can insert tracking events" ON public.sponsor_tracking;
CREATE POLICY "Anyone can insert tracking events" ON public.sponsor_tracking FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Sponsors can view own tracking data" ON public.sponsor_tracking;
CREATE POLICY "Sponsors can view own tracking data" ON public.sponsor_tracking FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.sponsors
    WHERE id = sponsor_tracking.sponsor_id AND user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Admins can view all tracking data" ON public.sponsor_tracking;
CREATE POLICY "Admins can view all tracking data" ON public.sponsor_tracking FOR SELECT USING (
  public.is_admin(auth.uid())
);
