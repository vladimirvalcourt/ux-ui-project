-- Provider Tables Setup - Run in Supabase SQL Editor
-- Project: cxzmefpquubjnywkcfgw (UI/UX)
-- URL: https://app.supabase.com/project/cxzmefpquubjnywkcfgw/sql

-- Step 1: Drop existing tables (if they exist with wrong schema)
DROP TABLE IF EXISTS public.usage_events CASCADE;
DROP TABLE IF EXISTS public.provider_credentials CASCADE;
DROP TABLE IF EXISTS public.provider_connections CASCADE;
DROP TABLE IF EXISTS public.provider_definitions CASCADE;

-- Step 2: Recreate provider_definitions table
CREATE TABLE public.provider_definitions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  supported_models TEXT[],
  auth_type TEXT NOT NULL DEFAULT 'api_key',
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
  ('google', 'google', 'Google AI', 'Gemini models for multi-modal understanding and generation', ARRAY['gemini-pro-vision', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'], 'api_key', 'https://makersuite.google.com/app/apikey');

-- Step 3: Create provider_connections table with budget controls
CREATE TABLE public.provider_connections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  provider_id TEXT REFERENCES public.provider_definitions(id) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'revoked', 'error')),
  connection_metadata JSONB DEFAULT '{}'::jsonb,
  monthly_budget NUMERIC(10, 2) DEFAULT NULL, -- NULL = unlimited
  daily_request_limit INTEGER DEFAULT NULL, -- NULL = unlimited
  last_used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_provider_connections_user_id ON public.provider_connections(user_id);
CREATE INDEX idx_provider_connections_provider_id ON public.provider_connections(provider_id);
CREATE INDEX idx_provider_connections_status ON public.provider_connections(status);

-- Step 4: Create provider_credentials table
CREATE TABLE public.provider_credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES public.provider_connections(id) ON DELETE CASCADE NOT NULL,
  credential_type TEXT NOT NULL CHECK (credential_type IN ('api_key', 'access_token', 'refresh_token')),
  encrypted_value TEXT NOT NULL,
  iv TEXT NOT NULL,
  tag TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_provider_credentials_connection_id ON public.provider_credentials(connection_id);
CREATE INDEX idx_provider_credentials_type ON public.provider_credentials(credential_type);

-- Step 5: Create usage_events table
CREATE TABLE public.usage_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES public.provider_connections(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  provider_id TEXT NOT NULL,
  model TEXT,
  request_type TEXT NOT NULL,
  tokens_input INTEGER DEFAULT 0,
  tokens_output INTEGER DEFAULT 0,
  cost_estimate NUMERIC(10, 6) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'error', 'rate_limited')),
  error_message TEXT,
  response_time_ms INTEGER,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_usage_events_user_id ON public.usage_events(user_id);
CREATE INDEX idx_usage_events_connection_id ON public.usage_events(connection_id);
CREATE INDEX idx_usage_events_timestamp ON public.usage_events(timestamp DESC);
CREATE INDEX idx_usage_events_provider_id ON public.usage_events(provider_id);

-- Step 5b: Create rate_limits table for tracking API call frequency
CREATE TABLE public.rate_limits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  provider_id TEXT NOT NULL,
  window_start TIMESTAMP WITH TIME ZONE NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1,
  UNIQUE(user_id, provider_id, window_start)
);

CREATE INDEX idx_rate_limits_user_provider_window ON public.rate_limits(user_id, provider_id, window_start);
CREATE INDEX idx_rate_limits_window_expiry ON public.rate_limits(window_start);

-- Step 5c: Create function_logs table for monitoring and debugging
CREATE TABLE public.function_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  function_name TEXT NOT NULL,
  log_level TEXT NOT NULL CHECK (log_level IN ('debug', 'info', 'warn', 'error')),
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  duration_ms INTEGER,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_function_logs_timestamp ON public.function_logs(timestamp DESC);
CREATE INDEX idx_function_logs_user_id ON public.function_logs(user_id);
CREATE INDEX idx_function_logs_level ON public.function_logs(log_level);

-- Auto-cleanup old logs (keep 30 days)
CREATE OR REPLACE FUNCTION public.cleanup_old_logs()
RETURNS void AS $$
BEGIN
  DELETE FROM public.function_logs WHERE timestamp < NOW() - INTERVAL '30 days';
  DELETE FROM public.rate_limits WHERE window_start < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Step 6: Enable RLS
ALTER TABLE public.provider_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_events ENABLE ROW LEVEL SECURITY;

-- Step 7: Create RLS policies
CREATE POLICY "Anyone can view provider definitions"
  ON public.provider_definitions FOR SELECT USING (true);

CREATE POLICY "Users can view own connections"
  ON public.provider_connections FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own connections"
  ON public.provider_connections FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own connections"
  ON public.provider_connections FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own connections"
  ON public.provider_connections FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own credentials"
  ON public.provider_credentials FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.provider_connections WHERE provider_connections.id = provider_credentials.connection_id AND provider_connections.user_id = auth.uid()));

CREATE POLICY "Users can insert own credentials"
  ON public.provider_credentials FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.provider_connections WHERE provider_connections.id = provider_credentials.connection_id AND provider_connections.user_id = auth.uid()));

CREATE POLICY "Users can update own credentials"
  ON public.provider_credentials FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.provider_connections WHERE provider_connections.id = provider_credentials.connection_id AND provider_connections.user_id = auth.uid()));

CREATE POLICY "Users can delete own credentials"
  ON public.provider_credentials FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.provider_connections WHERE provider_connections.id = provider_credentials.connection_id AND provider_connections.user_id = auth.uid()));

CREATE POLICY "Users can view own usage events"
  ON public.usage_events FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert usage events"
  ON public.usage_events FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own rate limits"
  ON public.rate_limits FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can manage rate limits"
  ON public.rate_limits FOR ALL USING (true);

CREATE POLICY "Users can view own function logs"
  ON public.function_logs FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert function logs"
  ON public.function_logs FOR INSERT WITH CHECK (true);

-- Step 8: Create triggers
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_provider_definitions_updated_at BEFORE UPDATE ON public.provider_definitions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_provider_connections_updated_at BEFORE UPDATE ON public.provider_connections FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_provider_credentials_updated_at BEFORE UPDATE ON public.provider_credentials FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.enforce_single_active_connection()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'active' THEN
    UPDATE public.provider_connections
    SET status = 'revoked', updated_at = NOW()
    WHERE user_id = NEW.user_id AND provider_id = NEW.provider_id AND id != NEW.id AND status = 'active';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_single_active_connection_trigger BEFORE INSERT OR UPDATE ON public.provider_connections FOR EACH ROW EXECUTE FUNCTION public.enforce_single_active_connection();

-- Step 8b: Create budget enforcement trigger
CREATE OR REPLACE FUNCTION public.check_budget_before_usage()
RETURNS TRIGGER AS $$
DECLARE
  monthly_spent NUMERIC(10, 6);
  budget_limit NUMERIC(10, 2);
  current_month_start TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Get the connection's budget limit
  SELECT monthly_budget INTO budget_limit
  FROM public.provider_connections
  WHERE id = NEW.connection_id;
  
  -- If no budget limit, allow the request
  IF budget_limit IS NULL THEN
    RETURN NEW;
  END IF;
  
  -- Calculate current month's spending
  current_month_start := DATE_TRUNC('month', NOW());
  
  SELECT COALESCE(SUM(cost_estimate), 0) INTO monthly_spent
  FROM public.usage_events
  WHERE connection_id = NEW.connection_id
    AND timestamp >= current_month_start
    AND status = 'success';
  
  -- Check if adding this request would exceed budget
  IF (monthly_spent + NEW.cost_estimate) > budget_limit THEN
    RAISE EXCEPTION 'Budget limit exceeded. Monthly spent: $%, Budget: $%', monthly_spent, budget_limit;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_budget_trigger BEFORE INSERT ON public.usage_events
  FOR EACH ROW EXECUTE FUNCTION public.check_budget_before_usage();

-- Step 8c: Create rate limit enforcement trigger
CREATE OR REPLACE FUNCTION public.check_rate_limit_before_request()
RETURNS TRIGGER AS $$
DECLARE
  daily_limit INTEGER;
  current_day_start TIMESTAMP WITH TIME ZONE;
  today_count INTEGER;
  rate_limit_record RECORD;
BEGIN
  -- Get the connection's daily request limit
  SELECT daily_request_limit INTO daily_limit
  FROM public.provider_connections
  WHERE id = NEW.connection_id;
  
  -- If no daily limit, allow the request
  IF daily_limit IS NULL THEN
    RETURN NEW;
  END IF;
  
  -- Calculate current day's request count
  current_day_start := DATE_TRUNC('day', NOW());
  
  SELECT COUNT(*) INTO today_count
  FROM public.usage_events
  WHERE connection_id = NEW.connection_id
    AND timestamp >= current_day_start;
  
  -- Check if daily limit is exceeded
  IF today_count >= daily_limit THEN
    RAISE EXCEPTION 'Daily request limit exceeded. Today: %, Limit: %', today_count, daily_limit;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_rate_limit_trigger BEFORE INSERT ON public.usage_events
  FOR EACH ROW EXECUTE FUNCTION public.check_rate_limit_before_request();

-- Verification queries
SELECT '✅ Tables created' AS status;
SELECT count(*) as provider_count FROM public.provider_definitions;
SELECT tablename, rowsecurity FROM pg_tables WHERE tablename LIKE 'provider_%' OR tablename IN ('usage_events', 'rate_limits', 'function_logs');

-- ============================================
-- MONITORING DASHBOARD QUERIES (Save for later use)
-- ============================================

-- Query 1: Monthly spending by user
-- SELECT 
--   u.email,
--   pc.provider_id,
--   DATE_TRUNC('month', ue.timestamp) as month,
--   SUM(ue.cost_estimate) as total_cost,
--   COUNT(*) as total_requests,
--   SUM(ue.tokens_input + ue.tokens_output) as total_tokens
-- FROM public.usage_events ue
-- JOIN auth.users u ON u.id = ue.user_id
-- JOIN public.provider_connections pc ON pc.id = ue.connection_id
-- WHERE ue.status = 'success'
-- GROUP BY u.email, pc.provider_id, DATE_TRUNC('month', ue.timestamp)
-- ORDER BY month DESC, total_cost DESC;

-- Query 2: Daily request counts with rate limit tracking
-- SELECT 
--   DATE_TRUNC('day', timestamp) as day,
--   provider_id,
--   COUNT(*) as requests,
--   AVG(response_time_ms) as avg_response_ms,
--   SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) as errors
-- FROM public.usage_events
-- WHERE timestamp >= NOW() - INTERVAL '7 days'
-- GROUP BY DATE_TRUNC('day', timestamp), provider_id
-- ORDER BY day DESC;

-- Query 3: Error analysis
-- SELECT 
--   error_message,
--   COUNT(*) as occurrence_count,
--   MAX(timestamp) as last_occurrence
-- FROM public.usage_events
-- WHERE status = 'error'
--   AND timestamp >= NOW() - INTERVAL '24 hours'
-- GROUP BY error_message
-- ORDER BY occurrence_count DESC;

-- Query 4: Budget utilization
-- SELECT 
--   pc.id as connection_id,
--   pc.provider_id,
--   pc.monthly_budget,
--   COALESCE(SUM(ue.cost_estimate), 0) as spent_this_month,
--   CASE 
--     WHEN pc.monthly_budget IS NOT NULL THEN 
--       ROUND((COALESCE(SUM(ue.cost_estimate), 0) / pc.monthly_budget * 100)::numeric, 2)
--     ELSE NULL
--   END as budget_utilization_pct
-- FROM public.provider_connections pc
-- LEFT JOIN public.usage_events ue ON ue.connection_id = pc.id 
--   AND ue.timestamp >= DATE_TRUNC('month', NOW())
--   AND ue.status = 'success'
-- GROUP BY pc.id, pc.provider_id, pc.monthly_budget
-- HAVING pc.monthly_budget IS NOT NULL
-- ORDER BY budget_utilization_pct DESC NULLS LAST;
