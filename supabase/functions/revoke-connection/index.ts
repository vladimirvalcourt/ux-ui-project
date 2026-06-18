/**
 * Revoke Connection Edge Function
 * 
 * Disconnects and cleans up a provider connection.
 * Revokes tokens with provider (if OAuth), deletes encrypted credentials,
 * marks connection as revoked.
 * 
 * Input: { connection_id: string }
 * Output: { success: boolean }
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { requireAuth } from '../_shared/auth.ts';

const cryptoUtils = await import('../_shared/crypto.ts');

serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Verify caller via JWT
    let caller;
    try {
      caller = await requireAuth(req);
    } catch (resp) {
      if (resp instanceof Response) return resp;
      throw resp;
    }

    const { connection_id } = await req.json();

    if (!connection_id) {
      return new Response(
        JSON.stringify({ error: 'Missing required field: connection_id' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase credentials not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch connection — must belong to the verified caller
    const { data: connection, error: connectionError } = await supabase
      .from('provider_connections')
      .select('*, provider:provider_definitions(*)')
      .eq('id', connection_id)
      .eq('user_id', caller.id)
      .single();

    if (connectionError || !connection) {
      return new Response(
        JSON.stringify({ error: 'Connection not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const provider = connection.provider;
    if (!provider) {
      return new Response(
        JSON.stringify({ error: 'Provider definition not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // If OAuth, try to revoke tokens with provider
    if (provider.auth_mode === 'oauth') {
      try {
        // Fetch access token
        const { data: accessTokenCred } = await supabase
          .from('provider_credentials')
          .select('*')
          .eq('connection_id', connection_id)
          .eq('credential_type', 'access_token')
          .single();

        if (accessTokenCred) {
          const accessToken = await cryptoUtils.decryptCredential(
            accessTokenCred.encrypted_value,
            accessTokenCred.iv
          );

          // Attempt to revoke with provider
          if (provider.id === 'google') {
            await fetch('https://oauth2.googleapis.com/revoke', {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: `token=${accessToken}`,
            });
          }
          // Add other providers as needed
        }
      } catch (error) {
        console.warn('Failed to revoke token with provider (continuing anyway):', error);
        // Continue with cleanup even if revocation fails
      }
    }

    // Delete all credentials for this connection
    await supabase
      .from('provider_credentials')
      .delete()
      .eq('connection_id', connection_id);

    // Mark connection as revoked
    await supabase
      .from('provider_connections')
      .update({
        status: 'revoked',
        updated_at: new Date().toISOString(),
      })
      .eq('id', connection_id);

    // Log audit event
    await supabase.from('audit_logs').insert({
      user_id: connection.user_id,
      action: 'connection_revoked',
      resource_type: 'provider_connection',
      resource_id: connection_id,
      metadata: { provider_id: connection.provider_id },
      ip_address: req.headers.get('x-forwarded-for') || 'unknown',
      user_agent: req.headers.get('user-agent') || 'unknown',
    });

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Revoke connection error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
