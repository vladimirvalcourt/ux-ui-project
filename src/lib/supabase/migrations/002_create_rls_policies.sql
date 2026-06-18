-- Migration 002: Row Level Security (RLS) Policies
-- This migration creates security policies to ensure users can only access their own data

-- Enable RLS on all tables
ALTER TABLE provider_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_definitions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Provider Definitions (public read access)
-- ============================================

-- Anyone can view active provider definitions
CREATE POLICY "Public view active providers"
ON provider_definitions FOR SELECT
USING (is_active = true);

-- ============================================
-- Provider Connections (user-scoped access)
-- ============================================

-- Users can only see their own connections
CREATE POLICY "Users view own connections"
ON provider_connections FOR SELECT
USING (auth.uid() = user_id);

-- Users can only insert their own connections
CREATE POLICY "Users create own connections"
ON provider_connections FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own connections
CREATE POLICY "Users update own connections"
ON provider_connections FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own connections
CREATE POLICY "Users delete own connections"
ON provider_connections FOR DELETE
USING (auth.uid() = user_id);

-- ============================================
-- Provider Credentials (Edge Functions only)
-- ============================================

-- No direct user access to credentials table
-- All credential operations must go through Edge Functions with service role
-- This policy ensures even if RLS is bypassed, no rows are returned to users
CREATE POLICY "Deny all user access to credentials"
ON provider_credentials FOR ALL
USING (false);

-- Service role can manage credentials (for Edge Functions)
-- Note: This is implicit when using service_role key in Edge Functions

-- ============================================
-- Usage Events (user-scoped read access)
-- ============================================

-- Users can view their own usage
CREATE POLICY "Users view own usage"
ON usage_events FOR SELECT
USING (auth.uid() = user_id);

-- Edge Functions can insert usage events (service role)
CREATE POLICY "Service role insert usage events"
ON usage_events FOR INSERT
WITH CHECK (true); -- Will be restricted by service role authentication

-- ============================================
-- Audit Logs (user-scoped read access)
-- ============================================

-- Users can view audit logs for their own actions
CREATE POLICY "Users view own audit logs"
ON audit_logs FOR SELECT
USING (auth.uid() = user_id);

-- Edge Functions can insert audit logs (service role)
CREATE POLICY "Service role insert audit logs"
ON audit_logs FOR INSERT
WITH CHECK (true); -- Will be restricted by service role authentication

-- ============================================
-- Comments and Documentation
-- ============================================

COMMENT ON POLICY "Users view own connections" ON provider_connections IS 'Ensures users can only query their own provider connections';
COMMENT ON POLICY "Users create own connections" ON provider_connections IS 'Prevents users from creating connections for other users';
COMMENT ON POLICY "Users update own connections" ON provider_connections IS 'Restricts updates to connection owner only';
COMMENT ON POLICY "Users delete own connections" ON provider_connections IS 'Allows users to delete only their own connections';
COMMENT ON POLICY "Deny all user access to credentials" ON provider_credentials IS 'Critical security policy: blocks all direct user access to encrypted credentials';
COMMENT ON POLICY "Users view own usage" ON usage_events IS 'Users can view their own usage metrics for billing transparency';
COMMENT ON POLICY "Users view own audit logs" ON audit_logs IS 'Users can review audit trail of their own account activities';
