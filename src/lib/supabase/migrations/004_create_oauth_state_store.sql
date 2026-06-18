-- Migration 004: Create OAuth state store table
-- This table temporarily stores OAuth state parameters and code verifiers
-- Entries are automatically cleaned up after expiration (10 minute TTL)

CREATE TABLE IF NOT EXISTS oauth_state_store (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  state text NOT NULL UNIQUE, -- CSRF protection state parameter
  code_verifier text NOT NULL, -- PKCE code verifier
  provider_id text REFERENCES provider_definitions(id),
  redirect_uri text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Index for cleanup queries
CREATE INDEX IF NOT EXISTS idx_oauth_state_expires ON oauth_state_store (expires_at);

-- RLS policies
ALTER TABLE oauth_state_store ENABLE ROW LEVEL SECURITY;

-- Only service role can insert/read/delete (Edge Functions only)
CREATE POLICY "Service role can manage OAuth state"
  ON oauth_state_store
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- No user access - this is internal to OAuth flow
CREATE POLICY "Deny all user access"
  ON oauth_state_store
  FOR ALL
  TO authenticated
  USING (false)
  WITH CHECK (false);

COMMENT ON TABLE oauth_state_store IS 'Temporary storage for OAuth state parameters with automatic expiration';

-- Create function to clean up expired states (can be called by cron job)
CREATE OR REPLACE FUNCTION cleanup_expired_oauth_states()
RETURNS void AS $$
BEGIN
  DELETE FROM oauth_state_store
  WHERE expires_at < now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION cleanup_expired_oauth_states IS 'Removes expired OAuth state entries from the store';
