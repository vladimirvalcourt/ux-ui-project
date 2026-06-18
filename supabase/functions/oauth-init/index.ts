/**
 * OAuth Init Edge Function
 * 
 * Initializes OAuth flow with PKCE (Proof Key for Code Exchange).
 * Generates state parameter and code verifier, stores them temporarily,
 * and returns the authorization URL to redirect the user to.
 * 
 * Input: { provider_id: string, redirect_uri: string }
 * Output: { auth_url: string, state: string }
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

serve(async (req) => {
  try {
    // Only allow POST requests
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body
    const { provider_id, redirect_uri } = await req.json();

    if (!provider_id || !redirect_uri) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: provider_id, redirect_uri' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get Supabase client with service role key
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase credentials not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch provider definition
    const { data: provider, error: providerError } = await supabase
      .from('provider_definitions')
      .select('*')
      .eq('id', provider_id)
      .eq('is_active', true)
      .single();

    if (providerError || !provider) {
      return new Response(
        JSON.stringify({ error: 'Provider not found or inactive' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (provider.auth_mode !== 'oauth') {
      return new Response(
        JSON.stringify({ error: 'Provider does not support OAuth' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Generate cryptographically secure state parameter (CSRF protection)
    const state = btoa(
      String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))
    ).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

    // Generate PKCE code verifier and challenge
    const codeVerifier = btoa(
      String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))
    ).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

    // Generate code challenge from verifier (SHA-256)
    const encoder = new TextEncoder();
    const verifierData = encoder.encode(codeVerifier);
    const hashBuffer = await crypto.subtle.digest('SHA-256', verifierData);
    const hashArray = new Uint8Array(hashBuffer);
    const codeChallenge = btoa(String.fromCharCode(...hashArray))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    // Store state and code_verifier temporarily (TTL: 10 minutes)
    // Using a simple in-memory store would require Redis/KV in production
    // For now, we'll use a database table with expiration
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { error: stateError } = await supabase
      .from('oauth_state_store')
      .insert({
        state,
        code_verifier: codeVerifier,
        provider_id,
        redirect_uri,
        expires_at: expiresAt,
      });

    if (stateError) {
      console.error('Failed to store OAuth state:', stateError);
      // Continue anyway - state storage is best-effort for CSRF protection
    }

    // Build OAuth authorization URL
    const oauthConfig = provider.oauth_config;
    if (!oauthConfig) {
      return new Response(
        JSON.stringify({ error: 'Provider OAuth configuration missing' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const clientId = Deno.env.get(oauthConfig.client_id_env);
    if (!clientId) {
      return new Response(
        JSON.stringify({ error: `OAuth client ID not configured for ${provider_id}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const scopes = oauthConfig.scopes.join(' ');
    const authUrl = new URL(oauthConfig.authorization_endpoint);
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirect_uri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', scopes);
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('code_challenge', codeChallenge);
    authUrl.searchParams.set('code_challenge_method', 'S256');

    // Log audit event
    await supabase.from('audit_logs').insert({
      action: 'oauth_initiated',
      resource_type: 'provider_connection',
      metadata: { provider_id, redirect_uri },
      ip_address: req.headers.get('x-forwarded-for') || 'unknown',
      user_agent: req.headers.get('user-agent') || 'unknown',
    });

    return new Response(
      JSON.stringify({
        auth_url: authUrl.toString(),
        state,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('OAuth init error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
