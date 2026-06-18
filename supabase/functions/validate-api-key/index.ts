/**
 * Validate API Key Edge Function
 * 
 * Validates API key with provider, encrypts it, and creates connection record.
 * 
 * Input: { provider_id: string, api_key: string }
 * Output: { connection_id: string, account_identifier: string }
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

    // Verify caller via JWT — do not trust any client-supplied user_id
    let caller;
    try {
      caller = await requireAuth(req);
    } catch (resp) {
      if (resp instanceof Response) return resp;
      throw resp;
    }

    const { provider_id, api_key } = await req.json();

    if (!provider_id || !api_key) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: provider_id, api_key' }),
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

    if (provider.auth_mode !== 'api_key') {
      return new Response(
        JSON.stringify({ error: 'Provider does not support API key authentication' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Validate API key with provider
    let isValid = false;
    let accountIdentifier = 'API Key Account';

    if (provider_id === 'anthropic') {
      const response = await fetch('https://api.anthropic.com/v1/models', {
        headers: {
          'x-api-key': api_key,
          'anthropic-version': '2023-06-01',
        },
      });
      isValid = response.ok;
      
      if (isValid) {
        // Try to get account info
        try {
          const modelsResponse = await response.json();
          if (modelsResponse.data && modelsResponse.data.length > 0) {
            accountIdentifier = `Anthropic (${modelsResponse.data.length} models)`;
          }
        } catch (e) {
          // Ignore parsing errors
        }
      }
    }

    if (!isValid) {
      return new Response(
        JSON.stringify({ error: 'Invalid API key' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Encrypt API key
    const { encrypted, iv } = await cryptoUtils.encryptCredential(api_key);

    // Create connection record — user_id comes from verified JWT, never from client headers
    const { data: connection, error: connectionError } = await supabase
      .from('provider_connections')
      .insert({
        user_id: caller.id,
        provider_id,
        connection_type: 'personal',
        status: 'active',
        account_identifier: accountIdentifier,
        last_validated_at: new Date().toISOString(),
        metadata: { auth_mode: 'api_key' },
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

    // Store encrypted API key
    await supabase.from('provider_credentials').insert({
      connection_id: connection.id,
      credential_type: 'api_key',
      encrypted_value: encrypted,
      iv: iv,
    });

    // Log audit event
    await supabase.from('audit_logs').insert({
      user_id: connection.user_id,
      action: 'connection_created',
      resource_type: 'provider_connection',
      resource_id: connection.id,
      metadata: { provider_id, auth_mode: 'api_key' },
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
    console.error('Validate API key error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
