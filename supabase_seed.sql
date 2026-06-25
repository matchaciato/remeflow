-- Ensure pgcrypto is enabled for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 0. Fix existing users with NULL values in columns expected to be empty strings by GoTrue
UPDATE auth.users
SET 
  confirmation_token = COALESCE(confirmation_token, ''),
  email_change = COALESCE(email_change, ''),
  email_change_token_new = COALESCE(email_change_token_new, ''),
  recovery_token = COALESCE(recovery_token, ''),
  phone_change = COALESCE(phone_change, ''),
  phone_change_token = COALESCE(phone_change_token, ''),
  email_change_token_current = COALESCE(email_change_token_current, ''),
  reauthentication_token = COALESCE(reauthentication_token, '');

-- Define User UUIDs (Using fixed UUIDs for deterministic seeding)
-- Admin ID:   a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d
-- Sponsor ID: b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e
-- User ID:    c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f

-- 1. Create Admin User
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token,
  phone_change,
  phone_change_token,
  email_change_token_current,
  reauthentication_token
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
  'authenticated',
  'authenticated',
  'admin@remeflow.com',
  crypt('RemeFlowAdmin123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "RemeFlow Admin", "role": "admin"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  ''
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  encrypted_password = EXCLUDED.encrypted_password,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data,
  email_confirmed_at = COALESCE(auth.users.email_confirmed_at, EXCLUDED.email_confirmed_at),
  confirmation_token = '',
  email_change = '',
  email_change_token_new = '',
  recovery_token = '',
  phone_change = '',
  phone_change_token = '',
  email_change_token_current = '',
  reauthentication_token = '';

-- Force update/verify profile role for Admin
INSERT INTO public.profiles (id, full_name, role, updated_at)
VALUES (
  'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
  'RemeFlow Admin',
  'admin',
  NOW()
)
ON CONFLICT (id) DO UPDATE 
SET role = 'admin', full_name = 'RemeFlow Admin', updated_at = NOW();


-- 2. Create Sponsor User
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token,
  phone_change,
  phone_change_token,
  email_change_token_current,
  reauthentication_token
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
  'authenticated',
  'authenticated',
  'sponsor@remeflow.com',
  crypt('RemeFlowSponsor123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "RemeFlow Sponsor", "role": "sponsor"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  ''
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  encrypted_password = EXCLUDED.encrypted_password,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data,
  email_confirmed_at = COALESCE(auth.users.email_confirmed_at, EXCLUDED.email_confirmed_at),
  confirmation_token = '',
  email_change = '',
  email_change_token_new = '',
  recovery_token = '',
  phone_change = '',
  phone_change_token = '',
  email_change_token_current = '',
  reauthentication_token = '';

-- Force update/verify profile role for Sponsor
INSERT INTO public.profiles (id, full_name, role, updated_at)
VALUES (
  'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
  'RemeFlow Sponsor',
  'sponsor',
  NOW()
)
ON CONFLICT (id) DO UPDATE 
SET role = 'sponsor', full_name = 'RemeFlow Sponsor', updated_at = NOW();

-- Insert Mock Sponsorship Data
INSERT INTO public.sponsors (
  id,
  user_id,
  company_name,
  website_url,
  email,
  tier,
  logo_url,
  status,
  amount,
  payment_intent_id,
  created_at
)
VALUES (
  'e5f6a7b8-9c0d-1e2f-3a4b-5c6d7e8f9a0b',
  'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
  'PT Kopi Digital Indonesia',
  'https://kopidigital.id',
  'sponsor@remeflow.com',
  'gold',
  '☕',
  'active',
  5000000,
  'pi_mock_sponsor_123',
  NOW()
)
ON CONFLICT (id) DO NOTHING;


-- 3. Create Regular User
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token,
  phone_change,
  phone_change_token,
  email_change_token_current,
  reauthentication_token
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
  'authenticated',
  'authenticated',
  'user@remeflow.com',
  crypt('RemeFlowUser123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Budi Pratama", "role": "user"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  ''
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  encrypted_password = EXCLUDED.encrypted_password,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data,
  email_confirmed_at = COALESCE(auth.users.email_confirmed_at, EXCLUDED.email_confirmed_at),
  confirmation_token = '',
  email_change = '',
  email_change_token_new = '',
  recovery_token = '',
  phone_change = '',
  phone_change_token = '',
  email_change_token_current = '',
  reauthentication_token = '';

-- Force update/verify profile role for User
INSERT INTO public.profiles (id, full_name, role, updated_at)
VALUES (
  'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
  'Budi Pratama',
  'user',
  NOW()
)
ON CONFLICT (id) DO UPDATE 
SET role = 'user', full_name = 'Budi Pratama', updated_at = NOW();

-- Insert Mock Purchase Data
INSERT INTO public.purchases (
  id,
  user_id,
  template_id,
  status,
  amount,
  payment_intent_id,
  created_at
)
VALUES (
  'f6a7b8c9-0d1e-2f3a-4b5c-6d7e8f9a0b1c',
  'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
  'kopi-nusantara',
  'active',
  499000,
  'pi_mock_purchase_123',
  NOW()
)
ON CONFLICT (id) DO NOTHING;

-- 4. Storage Bucket Configuration for sponsor-logos
INSERT INTO storage.buckets (id, name, public)
VALUES ('sponsor-logos', 'sponsor-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Public Access to Logos"
ON storage.objects FOR SELECT
USING ( bucket_id = 'sponsor-logos' );

CREATE POLICY "Public/Authenticated Upload Logos"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'sponsor-logos' );

CREATE POLICY "Update Logos"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'sponsor-logos' );

CREATE POLICY "Delete Logos"
ON storage.objects FOR DELETE
USING ( bucket_id = 'sponsor-logos' );
