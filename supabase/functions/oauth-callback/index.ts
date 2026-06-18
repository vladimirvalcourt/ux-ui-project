/**
 * OAuth Callback Edge Function
 * 
 * Handles OAuth redirect from provider, exchanges authorization code for tokens,
 * encrypts and stores credentials, creates connection record.
 * 
 * Input: { code: string, state: string, provider_id: string }
 * Output: { connection_id: string, account_identifier: string }
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

// Import crypto utilities
const cryptoUtils = await import('../_shared/crypto.ts');

serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { code, state, provider_id } = await req.json();

    if (!code || !state || !provider_id) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: code, state, provider_id' }),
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

    // Retrieve stored state and code_verifier
    const { data: stateData, error: stateError } = await supabase
      .from('oauth_state_store')
      .select('*')
      .eq('state', state)
      .eq('provider_id', provider_id)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (stateError || !stateData) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired state parameter' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Fetch provider definition
    const { data: provider, error: providerError } = await supabase
      .from('provider_definitions')
      .select('*')
      .eq('id', provider_id)
      .single();

    if (providerError || !provider) {
      return new Response(
        JSON.stringify({ error: 'Provider not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Exchange code for tokens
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
        grant_type: 'authorization_code',
        code,
        redirect_uri: stateData.redirect_uri,
        client_id: clientId,
        client_secret: clientSecret,
        code_verifier: stateData.code_verifier,
      }).toString(),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('Token exchange failed:', errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to exchange authorization code' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const tokenData = await tokenResponse.json();
    const { access_token, refresh_token, expires_in, scope } = tokenData;

    // Get user info from provider to identify account
    let accountIdentifier = 'OAuth Account';
    try {
      if (provider_id === 'openai') {
        const userInfoResponse = await fetch('https://api.openai.com/v1/me', {
          headers: { Authorization: `Bearer ${access_token}` },
        });
        if (userInfoResponse.ok) {
          const userInfo = await userInfoResponse.json();
          accountIdentifier = userInfo.email || userInfo.id;
        }
      } else if (provider_id === 'google') {
        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: { Authorization: `Bearer ${access_token}` },
        });
        if (userInfoResponse.ok) {
          const userInfo = await userInfoResponse.json();
          accountIdentifier = userInfo.email || userInfo.id;
        }
      }
    } catch (error) {
      console.warn('Failed to fetch user info:', error);
    }

    // Encrypt and store credentials
    const { encrypted: encryptedAccessToken, iv: accessTokenIv } = 
      await cryptoUtils.encryptCredential(access_token);

    // Create connection record
    const { data: connection, error: connectionError } = await supabase
      .from('provider_connections')
      .insert({
        user_id: req.headers.get('x-user-id'), // Should be set by auth middleware
        provider_id,
        connection_type: 'personal',
        status: 'active',
        account_identifier: accountIdentifier,
        scopes: scope ? scope.split(' ') : [],
        last_validated_at: new Date().toISOString(),
        expires_at: expires_in 
          ? new Date(Date.now() + expires_in * 1000).toISOString() 
          : null,
        metadata: { auth_mode: 'oauth' },
      })
      .select()
      .single();

    if (connectionError) {
      console.error('Failed to create connection:', connectionError);
      return new Response(
        JSON.stringify({ error: 'Failed to create connection' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Store encrypted access token
    await supabase.from('provider_credentials').insert({
      connection_id: connection.id,
      credential_type: 'access_token',
      encrypted_value: encryptedAccessToken,
      iv: accessTokenIv,
    });

    // Store refresh token if provided
    if (refresh_token) {
      const { encrypted: encryptedRefreshToken, iv: refreshTokenIv } = 
        await cryptoUtils.encryptCredential(refresh_token);
      
      await supabase.from('provider_credentials').insert({
        connection_id: connection.id,
        credential_type: 'refresh_token',
        encrypted_value: encryptedRefreshToken,
        iv: refreshTokenIv,
      });
    }

    // Clean up used state
    await supabase
      .from('oauth_state_store')
      .delete()
      .eq('state', state);

    // Log audit event
    await supabase.from('audit_logs').insert({
      user_id: connection.user_id,
      action: 'connection_created',
      resource_type: 'provider_connection',
      resource_id: connection.id,
      metadata: { provider_id, account_identifier: accountIdentifier },
      ip_address: req.headers.get('x-forwarded-for') || 'unknown',
      user_agent: req.headers.get('user-agent') || 'unknown',
    });

    return new Response(
      JSON.stringify({
        connection_id: connection.id,
        account_identifier: accountIdentifier,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('OAuth callback error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
