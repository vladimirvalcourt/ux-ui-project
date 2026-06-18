/**
 * Execute Provider Request Edge Function
 * 
 * Executes AI requests through the connected provider.
 * Validates user entitlements, checks rate limits, decrypts credentials,
 * executes request via provider API, records usage event.
 * 
 * Input: { connectionId, providerId, model, messages, userId, requestType, metadata }
 * Output: { result, usage: { tokens_input, tokens_output, cost } }
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { requireAuth } from '../_shared/auth.ts';

const cryptoUtils = await import('../_shared/crypto.ts');

// Rate limiting configuration (requests per minute)
const RATE_LIMITS: Record<string, number> = {
  openai: 60,
  anthropic: 50,
  google: 60,
};

serve(async (req) => {
  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Verify caller via JWT — ignore any userId in request body
    let caller;
    try {
      caller = await requireAuth(req);
    } catch (resp) {
      if (resp instanceof Response) return resp;
      throw resp;
    }

    const { connectionId, providerId, model, messages, requestType = 'analyze', metadata = {} } = await req.json();
    // userId is derived from the verified JWT, not the request body
    const userId = caller.id;

    if (!connectionId || !providerId || !model || !messages) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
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

    // Fetch connection and verify ownership
    const { data: connection, error: connectionError } = await supabase
      .from('provider_connections')
      .select('*, provider:provider_definitions(*)')
      .eq('id', connectionId)
      .eq('user_id', userId)
      .single();

    if (connectionError || !connection) {
      return new Response(
        JSON.stringify({ error: 'Connection not found or access denied' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (connection.status !== 'active') {
      return new Response(
        JSON.stringify({ error: `Connection is ${connection.status}` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check rate limit
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const { count: recentRequests } = await supabase
      .from('usage_events')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('provider_id', providerId)
      .gte('timestamp', oneMinuteAgo);

    const rateLimit = RATE_LIMITS[providerId] || 60;
    if (recentRequests && recentRequests >= rateLimit) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Fetch credential based on auth mode
    const provider = connection.provider;
    if (!provider) {
      return new Response(
        JSON.stringify({ error: 'Provider definition not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const credentialType = provider.auth_mode === 'oauth' ? 'access_token' : 'api_key';
    
    const { data: credential, error: credError } = await supabase
      .from('provider_credentials')
      .select('*')
      .eq('connection_id', connectionId)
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

    // Execute request with provider
    let response: any;
    let usageData: { tokens_input: number; tokens_output: number; cost: number } = {
      tokens_input: 0,
      tokens_output: 0,
      cost: 0,
    };

    try {
      if (providerId === 'openai') {
        const apiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${decryptedCredential}`,
          },
          body: JSON.stringify({
            model,
            messages,
            max_tokens: metadata.max_tokens || 2000,
            temperature: metadata.temperature || 0.7,
          }),
        });

        if (!apiResponse.ok) {
          const errorData = await apiResponse.json();
          throw new Error(errorData.error?.message || 'OpenAI API error');
        }

        response = await apiResponse.json();
        
        // Extract usage
        if (response.usage) {
          usageData.tokens_input = response.usage.prompt_tokens || 0;
          usageData.tokens_output = response.usage.completion_tokens || 0;
          // Estimate cost (GPT-4: $0.03/1K input, $0.06/1K output)
          usageData.cost = (usageData.tokens_input / 1000 * 0.03) + (usageData.tokens_output / 1000 * 0.06);
        }
      } else if (providerId === 'anthropic') {
        const apiResponse = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': decryptedCredential,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model,
            messages,
            max_tokens: metadata.max_tokens || 2000,
            temperature: metadata.temperature || 0.7,
          }),
        });

        if (!apiResponse.ok) {
          const errorData = await apiResponse.json();
          throw new Error(errorData.error?.message || 'Anthropic API error');
        }

        response = await apiResponse.json();
        
        // Extract usage
        if (response.usage) {
          usageData.tokens_input = response.usage.input_tokens || 0;
          usageData.tokens_output = response.usage.output_tokens || 0;
          // Estimate cost (Claude 3 Opus: $0.015/1K input, $0.075/1K output)
          usageData.cost = (usageData.tokens_input / 1000 * 0.015) + (usageData.tokens_output / 1000 * 0.075);
        }
      } else if (providerId === 'google') {
        const apiResponse = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${decryptedCredential}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: messages.map((m: any) => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }],
            })),
            generationConfig: {
              maxOutputTokens: metadata.max_tokens || 2000,
              temperature: metadata.temperature || 0.7,
            },
          }),
        });

        if (!apiResponse.ok) {
          const errorData = await apiResponse.json();
          throw new Error(errorData.error?.message || 'Google AI API error');
        }

        response = await apiResponse.json();
        
        // Google doesn't provide token counts in free tier
        usageData.tokens_input = 0;
        usageData.tokens_output = 0;
        usageData.cost = 0;
      }

      // Record usage event
      await supabase.from('usage_events').insert({
        connection_id: connectionId,
        user_id: userId,
        workspace_id: connection.workspace_id || null,
        provider_id: providerId,
        model,
        tokens_input: usageData.tokens_input,
        tokens_output: usageData.tokens_output,
        cost_estimate: usageData.cost,
        request_type: requestType,
        status: 'success',
        timestamp: new Date().toISOString(),
      });

      // Update last_validated_at
      await supabase
        .from('provider_connections')
        .update({ last_validated_at: new Date().toISOString() })
        .eq('id', connectionId);

      return new Response(
        JSON.stringify({
          result: response,
          usage: usageData,
        }),
        { headers: { 'Content-Type': 'application/json' } }
      );

    } catch (error: any) {
      console.error('Provider API error:', error);
      
      // Record failed usage event
      await supabase.from('usage_events').insert({
        connection_id: connectionId,
        user_id: userId,
        workspace_id: connection.workspace_id || null,
        provider_id: providerId,
        model,
        tokens_input: 0,
        tokens_output: 0,
        cost_estimate: 0,
        request_type: requestType,
        status: 'error',
        error_message: error.message,
        timestamp: new Date().toISOString(),
      });

      return new Response(
        JSON.stringify({ error: error.message || 'Provider request failed' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

  } catch (error: any) {
    console.error('Execute provider request error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
