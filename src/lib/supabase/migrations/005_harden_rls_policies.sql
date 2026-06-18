-- Migration 005: Harden RLS Insert Policies
--
-- The original "service role" insert policies for usage_events and audit_logs
-- used WITH CHECK (true) without a TO clause, meaning ANY authenticated (or
-- anonymous) role could insert rows.  Service-role Edge Functions bypass RLS
-- automatically, so these open policies are unnecessary and dangerous.
--
-- Fix: drop the permissive policies and replace with deny-all for anon/user
-- roles.  Service role never needs an explicit RLS policy.

-- ── usage_events ──────────────────────────────────────────────────────────

DROP POLICY IF EXISTS "Service role insert usage events" ON usage_events;

-- Only allow users to see their own rows (read-only from the client).
-- All inserts must go through service-role Edge Functions.
CREATE POLICY "Deny direct insert on usage events"
ON usage_events FOR INSERT
WITH CHECK (false);

-- ── audit_logs ────────────────────────────────────────────────────────────

DROP POLICY IF EXISTS "Service role insert audit logs" ON audit_logs;

-- Only allow users to see their own rows (read-only from the client).
-- All inserts must go through service-role Edge Functions.
CREATE POLICY "Deny direct insert on audit logs"
ON audit_logs FOR INSERT
WITH CHECK (false);
