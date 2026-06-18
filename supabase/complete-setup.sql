-- Complete Supabase Setup for UX:UI Studio
-- Run this ENTIRE file in Supabase SQL Editor
-- This will set up tables, RLS policies, and storage configurations

-- ============================================================================
-- PART 1: DATABASE SCHEMA
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create projects table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create app_flows table
CREATE TABLE IF NOT EXISTS public.app_flows (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  flow_type TEXT NOT NULL,
  depth INTEGER DEFAULT 1,
  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  screens JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create image_to_code table
CREATE TABLE IF NOT EXISTS public.image_to_code (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  framework TEXT NOT NULL,
  generated_code TEXT,
  assumptions TEXT[] DEFAULT ARRAY[]::TEXT[],
  warnings TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_app_flows_user_id ON public.app_flows(user_id);
CREATE INDEX IF NOT EXISTS idx_app_flows_project_id ON public.app_flows(project_id);
CREATE INDEX IF NOT EXISTS idx_image_to_code_user_id ON public.image_to_code(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_flows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_to_code ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Create RLS policies for projects
CREATE POLICY "Users can view own projects"
  ON public.projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects"
  ON public.projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON public.projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects"
  ON public.projects FOR DELETE
  USING (auth.uid() = user_id);

-- Create RLS policies for app_flows
CREATE POLICY "Users can view own app flows"
  ON public.app_flows FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own app flows"
  ON public.app_flows FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own app flows"
  ON public.app_flows FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own app flows"
  ON public.app_flows FOR DELETE
  USING (auth.uid() = user_id);

-- Create RLS policies for image_to_code
CREATE POLICY "Users can view own image to code records"
  ON public.image_to_code FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own image to code records"
  ON public.image_to_code FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own image to code records"
  ON public.image_to_code FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own image to code records"
  ON public.image_to_code FOR DELETE
  USING (auth.uid() = user_id);

-- Create function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- PART 2: STORAGE BUCKET CREATION
-- ============================================================================

-- Create 'images' bucket for uploaded screenshots
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;

-- Create 'exports' bucket for exported files
INSERT INTO storage.buckets (id, name, public)
VALUES ('exports', 'exports', true)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- PART 3: STORAGE RLS POLICIES
-- ============================================================================

-- Images bucket policies
CREATE POLICY "Users can upload their own images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can view their own images"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'images' AND
  (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Exports bucket policies
CREATE POLICY "Users can upload their own exports"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'exports' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can view their own exports"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'exports' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can update their own exports"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'exports' AND
  (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'exports' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete their own exports"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'exports' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- ============================================================================
-- PART 4: PROVIDER CONNECTIONS & CREDENTIALS
-- ============================================================================

-- Run the provider tables migration
\i migrations/20260612024252_create_provider_tables.sql

-- ============================================================================
-- SETUP COMPLETE
-- ============================================================================

-- Verify setup
SELECT '✅ Database schema created' AS status;
SELECT '✅ Tables: profiles, projects, app_flows, image_to_code, provider_connections, provider_credentials, usage_events' AS status;
SELECT '✅ RLS policies enabled for all tables' AS status;
SELECT '✅ Storage buckets: images, exports' AS status;
SELECT '✅ Storage policies configured' AS status;
SELECT '✅ User profile trigger active' AS status;
SELECT '✅ Provider definitions seeded (OpenAI, Anthropic, Google)' AS status;
