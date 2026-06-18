-- Provider Connections Schema
-- Creates tables for secure API key management and usage tracking
-- All keys are encrypted server-side using AES-256-GCM

-- ============================================================================
-- PART 1: PROVIDER DEFINITIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.provider_definitions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  supported_models TEXT[],
  auth_type TEXT NOT NULL DEFAULT 'api_key', -- api_key, oauth
  requires_api_key BOOLEAN DEFAULT true,
  requires_oauth BOOLEAN DEFAULT false,
  docs_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Seed provider definitions
INSERT INTO public.provider_definitions (id, name, display_name, description, supported_models, auth_type, docs_url) VALUES
  ('openai', 'openai', 'OpenAI', 'GPT-4 Vision and Chat models for image analysis and code generation', ARRAY['gpt-4-vision-preview', 'gpt-4o', 'gpt-4o-mini'], 'api_key', 'https://platform.openai.com/api-keys'),
  ('anthropic', 'anthropic', 'Anthropic', 'Claude models for intelligent code generation and design analysis', ARRAY['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'], 'api_key', 'https://console.anthropic.com/settings/keys'),
  ('google', 'google', 'Google AI', 'Gemini models for multi-modal understanding and generation', ARRAY['gemini-pro-vision', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'], 'api_key', 'https://makersuite.google.com/app/apikey')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- PART 2: PROVIDER CONNECTIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.provider_connections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  provider_id TEXT REFERENCES public.provider_definitions(id) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'revoked', 'error')),
  connection_metadata JSONB DEFAULT '{}'::jsonb,
  last_used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  
  -- Ensure one active connection per provider per user
  CONSTRAINT unique_active_connection UNIQUE (user_id, provider_id, status)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_provider_connections_user_id ON public.provider_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_provider_connections_provider_id ON public.provider_connections(provider_id);
CREATE INDEX IF NOT EXISTS idx_provider_connections_status ON public.provider_connections(status);

-- ============================================================================
-- PART 3: PROVIDER CREDENTIALS TABLE (ENCRYPTED STORAGE)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.provider_credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES public.provider_connections(id) ON DELETE CASCADE NOT NULL,
  credential_type TEXT NOT NULL CHECK (credential_type IN ('api_key', 'access_token', 'refresh_token')),
  encrypted_value TEXT NOT NULL,
  iv TEXT NOT NULL, -- Initialization vector for AES-256-GCM
  tag TEXT, -- Authentication tag for AES-256-GCM
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_provider_credentials_connection_id ON public.provider_credentials(connection_id);
CREATE INDEX IF NOT EXISTS idx_provider_credentials_type ON public.provider_credentials(credential_type);

-- ============================================================================
-- PART 4: USAGE EVENTS TABLE (BILLING & ANALYTICS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.usage_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES public.provider_connections(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  provider_id TEXT NOT NULL,
  model TEXT,
  request_type TEXT NOT NULL, -- ai-proxy, validate-api-key, etc.
  tokens_input INTEGER DEFAULT 0,
  tokens_output INTEGER DEFAULT 0,
  cost_estimate NUMERIC(10, 6) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'error', 'rate_limited')),
  error_message TEXT,
  response_time_ms INTEGER,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_usage_events_user_id ON public.usage_events(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_connection_id ON public.usage_events(connection_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_timestamp ON public.usage_events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_usage_events_provider_id ON public.usage_events(provider_id);

-- ============================================================================
-- PART 5: ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.provider_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_events ENABLE ROW LEVEL SECURITY;

-- Provider Definitions: Public read access
CREATE POLICY "Anyone can view provider definitions"
  ON public.provider_definitions FOR SELECT
  USING (true);

-- Provider Connections: Users can only see/manage their own connections
CREATE POLICY "Users can view own connections"
  ON public.provider_connections FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own connections"
  ON public.provider_connections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own connections"
  ON public.provider_connections FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own connections"
  ON public.provider_connections FOR DELETE
  USING (auth.uid() = user_id);

-- Provider Credentials: Users can only see their own credentials (encrypted)
CREATE POLICY "Users can view own credentials"
  ON public.provider_credentials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.provider_connections
      WHERE provider_connections.id = provider_credentials.connection_id
      AND provider_connections.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own credentials"
  ON public.provider_credentials FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.provider_connections
      WHERE provider_connections.id = provider_credentials.connection_id
      AND provider_connections.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own credentials"
  ON public.provider_credentials FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.provider_connections
      WHERE provider_connections.id = provider_credentials.connection_id
      AND provider_connections.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own credentials"
  ON public.provider_credentials FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.provider_connections
      WHERE provider_connections.id = provider_credentials.connection_id
      AND provider_connections.user_id = auth.uid()
    )
  );

-- Usage Events: Users can only see their own usage
CREATE POLICY "Users can view own usage events"
  ON public.usage_events FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert usage events"
  ON public.usage_events FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- PART 6: TRIGGERS & FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_provider_definitions_updated_at
  BEFORE UPDATE ON public.provider_definitions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_provider_connections_updated_at
  BEFORE UPDATE ON public.provider_connections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_provider_credentials_updated_at
  BEFORE UPDATE ON public.provider_credentials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to enforce single active connection per provider
CREATE OR REPLACE FUNCTION public.enforce_single_active_connection()
RETURNS TRIGGER AS $$
BEGIN
  -- If this is a new active connection, deactivate any existing ones
  IF NEW.status = 'active' THEN
    UPDATE public.provider_connections
    SET status = 'revoked', updated_at = NOW()
    WHERE user_id = NEW.user_id
      AND provider_id = NEW.provider_id
      AND id != NEW.id
      AND status = 'active';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_single_active_connection_trigger
  BEFORE INSERT OR UPDATE ON public.provider_connections
  FOR EACH ROW EXECUTE FUNCTION public.enforce_single_active_connection();
