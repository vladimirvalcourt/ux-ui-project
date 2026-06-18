/**
 * Test Connection Edge Function
 * 
 * Verifies connection health by making a minimal API call to the provider.
 * Updates last_validated_at timestamp.
 * 
 * Input: { connection_id: string }
 * Output: { valid: boolean, error?: string }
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

    // Fetch credential based on auth mode
    let credentialType = provider.auth_mode === 'oauth' ? 'access_token' : 'api_key';
    
    const { data: credential, error: credError } = await supabase
      .from('provider_credentials')
      .select('*')
      .eq('connection_id', connection_id)
      .eq('credential_type', credentialType)
      .single();

    if (credError || !credential) {
      return new Response(
        JSON.stringify({ error: 'Credential not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Decrypt credential
    const decryptedCredential = await cryptoUtils.decryptCredential(
      credential.encrypted_value,
      credential.iv
    );

    // Test connection with provider
    let isValid = false;
    let errorMessage = '';

    try {
      if (provider.id === 'openai') {
        const response = await fetch('https://api.openai.com/v1/models', {
          headers: { Authorization: `Bearer ${decryptedCredential}` },
        });
        isValid = response.ok;
        if (!isValid) {
          const errorData = await response.json();
          errorMessage = errorData.error?.message || 'Authentication failed';
        }
      } else if (provider.id === 'anthropic') {
        const response = await fetch('https://api.anthropic.com/v1/models', {
          headers: {
            'x-api-key': decryptedCredential,
            'anthropic-version': '2023-06-01',
          },
        });
        isValid = response.ok;
        if (!isValid) {
          const errorData = await response.json();
          errorMessage = errorData.error?.message || 'Authentication failed';
        }
      } else if (provider.id === 'google') {
        const response = await fetch('https://generativelanguage.googleapis.com/v1/models?key=' + decryptedCredential);
        isValid = response.ok;
        if (!isValid) {
          const errorData = await response.json();
          errorMessage = errorData.error?.message || 'Authentication failed';
        }
      }
    } catch (error: any) {
      isValid = false;
      errorMessage = error.message || 'Network error';
    }

    // Update last_validated_at
    await supabase
      .from('provider_connections')
      .update({
        last_validated_at: new Date().toISOString(),
        status: isValid ? 'active' : 'error',
      })
      .eq('id', connection_id);

    // Log audit event
    await supabase.from('audit_logs').insert({
      user_id: connection.user_id,
      action: 'connection_tested',
      resource_type: 'provider_connection',
      resource_id: connection_id,
      metadata: { provider_id: connection.provider_id, valid: isValid },
      ip_address: req.headers.get('x-forwarded-for') || 'unknown',
      user_agent: req.headers.get('user-agent') || 'unknown',
    });

    return new Response(
      JSON.stringify({
        valid: isValid,
        error: isValid ? undefined : errorMessage,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Test connection error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
