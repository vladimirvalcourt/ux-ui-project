-- Migration 001: Create provider connection tables
-- This migration creates all necessary tables for the provider connections feature

-- Enable pgcrypto extension for encryption
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Provider definitions table (static reference data)
CREATE TABLE IF NOT EXISTS provider_definitions (
  id text PRIMARY KEY,
  name text NOT NULL,
  logo_url text,
  auth_mode text CHECK (auth_mode IN ('oauth', 'api_key')),
  oauth_config jsonb,
  capabilities jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Provider connections table (main registry)
CREATE TABLE IF NOT EXISTS provider_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid REFERENCES workspaces(id), -- NULL for personal connections (Phase 2)
  provider_id text REFERENCES provider_definitions(id),
  connection_type text CHECK (connection_type IN ('personal', 'workspace')),
  status text CHECK (status IN ('active', 'expired', 'revoked', 'error')),
  account_identifier text, -- Masked email or account ID from provider
  scopes text[], -- Granted OAuth scopes
  last_validated_at timestamptz,
  expires_at timestamptz, -- Token expiration
  metadata jsonb, -- Provider-specific metadata
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE (user_id, provider_id, workspace_id) -- One connection per provider per context
);

-- Provider credentials table (encrypted secrets)
CREATE TABLE IF NOT EXISTS provider_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid REFERENCES provider_connections(id) ON DELETE CASCADE,
  credential_type text CHECK (credential_type IN ('access_token', 'refresh_token', 'api_key')),
  encrypted_value bytea NOT NULL, -- Encrypted with AES-256
  iv bytea NOT NULL, -- Initialization vector for AES
  key_version integer DEFAULT 1, -- For key rotation
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Usage events table (metering and attribution)
CREATE TABLE IF NOT EXISTS usage_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid REFERENCES provider_connections(id),
  user_id uuid REFERENCES users(id),
  workspace_id uuid REFERENCES workspaces(id),
  provider_id text REFERENCES provider_definitions(id),
  model text, -- e.g., 'gpt-4-vision', 'claude-3-opus'
  tokens_input integer,
  tokens_output integer,
  cost_estimate numeric(10, 4), -- In USD
  request_type text, -- 'analyze', 'generate', 'refine'
  status text CHECK (status IN ('success', 'error', 'rate_limited')),
  error_message text,
  timestamp timestamptz DEFAULT now()
);

-- Create indexes for usage queries
CREATE INDEX IF NOT EXISTS idx_usage_user_date ON usage_events (user_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_usage_workspace_date ON usage_events (workspace_id, timestamp);

-- Audit logs table (security audit trail)
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id),
  action text NOT NULL, -- 'connection_created', 'token_refreshed', 'connection_revoked'
  resource_type text, -- 'provider_connection', 'credential'
  resource_id uuid,
  ip_address inet,
  user_agent text,
  metadata jsonb,
  timestamp timestamptz DEFAULT now()
);

-- Create index for audit log queries
CREATE INDEX IF NOT EXISTS idx_audit_user_timestamp ON audit_logs (user_id, timestamp);

-- Add updated_at trigger for provider_connections
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_provider_connections_updated_at
  BEFORE UPDATE ON provider_connections
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE provider_definitions IS 'Static reference table for supported AI providers';
COMMENT ON TABLE provider_connections IS 'Main registry of user-provider connections';
COMMENT ON TABLE provider_credentials IS 'Encrypted storage for provider credentials (tokens, API keys)';
COMMENT ON TABLE usage_events IS 'Metering and usage attribution for billing and analytics';
COMMENT ON TABLE audit_logs IS 'Security audit trail for all sensitive operations';
