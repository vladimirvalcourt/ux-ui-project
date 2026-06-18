/**
 * Refresh Token Edge Function
 * 
 * Refreshes OAuth tokens using stored refresh token.
 * Updates encrypted credentials and extends expiration.
 * 
 * Input: { connection_id: string }
 * Output: { success: boolean, expires_at?: string }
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

    if (connection.status !== 'active') {
      return new Response(
        JSON.stringify({ error: 'Connection is not active' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const provider = connection.provider;
    if (!provider || provider.auth_mode !== 'oauth') {
      return new Response(
        JSON.stringify({ error: 'Provider does not support token refresh' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Fetch refresh token credential
    const { data: refreshTokenCred, error: credError } = await supabase
      .from('provider_credentials')
      .select('*')
      .eq('connection_id', connection_id)
      .eq('credential_type', 'refresh_token')
      .single();

    if (credError || !refreshTokenCred) {
      return new Response(
        JSON.stringify({ error: 'Refresh token not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Decrypt refresh token
    const refreshToken = await cryptoUtils.decryptCredential(
      refreshTokenCred.encrypted_value,
      refreshTokenCred.iv
    );

    // Exchange refresh token for new access token
    const oauthConfig = provider.oauth_config;
    const clientId = Deno.env.get(oauthConfig!.client_id_env);
    const clientSecret = Deno.env.get(oauthConfig!.client_secret_env);

    if (!clientId || !clientSecret) {
      return new Response(
        JSON.stringify({ error: 'OAuth credentials not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const tokenResponse = await fetch(oauthConfig!.token_endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('Token refresh failed:', errorText);
      
      // Mark connection as expired
      await supabase
        .from('provider_connections')
        .update({ status: 'expired' })
        .eq('id', connection_id);
      
      return new Response(
        JSON.stringify({ error: 'Failed to refresh token - connection expired' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const tokenData = await tokenResponse.json();
    const { access_token, refresh_token: newRefreshToken, expires_in } = tokenData;

    // Encrypt new access token
    const { encrypted: encryptedAccessToken, iv: accessTokenIv } = 
      await cryptoUtils.encryptCredential(access_token);

    // Update access token credential
    await supabase
      .from('provider_credentials')
      .update({
        encrypted_value: encryptedAccessToken,
        iv: accessTokenIv,
        updated_at: new Date().toISOString(),
      })
      .eq('connection_id', connection_id)
      .eq('credential_type', 'access_token');

    // Update refresh token if a new one was provided
    if (newRefreshToken) {
      const { encrypted: encryptedRefreshToken, iv: refreshTokenIv } = 
        await cryptoUtils.encryptCredential(newRefreshToken);
      
      await supabase
        .from('provider_credentials')
        .update({
          encrypted_value: encryptedRefreshToken,
          iv: refreshTokenIv,
          updated_at: new Date().toISOString(),
        })
        .eq('connection_id', connection_id)
        .eq('credential_type', 'refresh_token');
    }

    // Update connection expiration
    const newExpiresAt = expires_in 
      ? new Date(Date.now() + expires_in * 1000).toISOString() 
      : null;

    await supabase
      .from('provider_connections')
      .update({
        last_validated_at: new Date().toISOString(),
        expires_at: newExpiresAt,
        status: 'active',
      })
      .eq('id', connection_id);

    // Log audit event
    await supabase.from('audit_logs').insert({
      user_id: connection.user_id,
      action: 'token_refreshed',
      resource_type: 'provider_connection',
      resource_id: connection_id,
      metadata: { provider_id: connection.provider_id },
      ip_address: req.headers.get('x-forwarded-for') || 'unknown',
      user_agent: req.headers.get('user-agent') || 'unknown',
    });

    return new Response(
      JSON.stringify({
        success: true,
        expires_at: newExpiresAt,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Refresh token error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
