-- Supabase Database Schema for UX:UI Studio
-- Run this in your Supabase SQL Editor to set up the database tables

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
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create storage buckets (run these commands separately in Supabase dashboard)
-- You can also create buckets manually in the Supabase Storage UI:
-- 1. Go to Storage > New Bucket
-- 2. Create bucket named "images" for uploaded images
-- 3. Create bucket named "exports" for exported files
-- 4. Set appropriate RLS policies for each bucket
