/**
 * AI Proxy Edge Function
 *
 * Accepts a prompt + provider selection from the authenticated frontend.
 * Looks up the caller's stored (encrypted) API key from provider_credentials,
 * decrypts it server-side, calls the provider API, and returns the result.
 *
 * The API key NEVER leaves the server.
 *
 * Input:  { provider, model, messages, max_tokens?, temperature? }
 * Output: { content, usage?, model }
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { requireAuth } from '../_shared/auth.ts';
import { decryptCredential } from '../_shared/crypto.ts';

declare const Deno: any;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Rate limiting configuration
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute window
const DEFAULT_RATE_LIMIT = 30; // requests per minute

// Retry configuration
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

// Helper function to log to database
async function logToDatabase(
  supabase: any,
  userId: string | null,
  functionName: string,
  level: 'debug' | 'info' | 'warn' | 'error',
  message: string,
  metadata: Record<string, any> = {},
  durationMs?: number
) {
  try {
    await supabase.from('function_logs').insert({
      user_id: userId,
      function_name: functionName,
      log_level: level,
      message,
      metadata,
      duration_ms: durationMs,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    // Don't fail the main request if logging fails
    console.error('Failed to log to database:', err);
  }
}

// Helper function to sleep for retry delays
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Helper function for fetch with retry logic
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  attempt: number
): Promise<Response> {
  try {
    const response = await fetch(url, options);
    
    // Don't retry on client errors (4xx) - those are permanent failures
    if (response.status >= 400 && response.status < 500) {
      return response;
    }
    
    // Retry on server errors (5xx) or network failures
    if (!response.ok && attempt <= MAX_RETRIES) {
      console.warn(`Fetch failed (status ${response.status}), will retry...`);
    }
    
    return response;
  } catch (error: any) {
    // Network errors should be retried
    if (attempt <= MAX_RETRIES) {
      console.warn(`Network error, will retry: ${error.message}`);
    }
    throw error;
  }
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
      );
    }

    // ── 1. Verify caller ──────────────────────────────────────────────────
    let user;
    try {
      user = await requireAuth(req);
    } catch (resp) {
      if (resp instanceof Response) return resp;
      throw resp;
    }

    // ── 2. Parse body ─────────────────────────────────────────────────────
    const { provider, model, messages, max_tokens = 2000, temperature = 0.7 } = await req.json();

    if (!provider || !model || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: provider, model, messages' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
      );
    }

    const validProviders = ['openai', 'anthropic', 'google'];
    if (!validProviders.includes(provider)) {
      return new Response(
        JSON.stringify({ error: `Unsupported provider: ${provider}` }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
      );
    }

    // ── 3. Fetch the caller's active connection + encrypted key ───────────
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const startTime = Date.now();

    // Find the user's active connection for this provider
    const { data: connection, error: connErr } = await supabase
      .from('provider_connections')
      .select('id, status, monthly_budget, daily_request_limit')
      .eq('user_id', user.id)          // verified server-side
      .eq('provider_id', provider)
      .eq('status', 'active')
      .maybeSingle();

    if (connErr || !connection) {
      // Log failed attempt
      await logToDatabase(supabase, user.id, 'ai-proxy', 'warn', 
        `No active ${provider} connection found`, { provider, userId: user.id });
      
      return new Response(
        JSON.stringify({ error: `No active ${provider} connection found. Please connect your API key in Settings.` }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
      );
    }

    // Check budget before proceeding (optimistic check - trigger will enforce)
    if (connection.monthly_budget !== null) {
      const currentMonthStart = new Date();
      currentMonthStart.setDate(1);
      currentMonthStart.setHours(0, 0, 0, 0);
      
      const { data: monthlyUsage } = await supabase
        .from('usage_events')
        .select('cost_estimate')
        .eq('connection_id', connection.id)
        .gte('timestamp', currentMonthStart.toISOString())
        .eq('status', 'success');
      
      const monthlySpent = monthlyUsage?.reduce((sum, u) => sum + (Number(u.cost_estimate) || 0), 0) || 0;
      
      if (monthlySpent >= Number(connection.monthly_budget)) {
        await logToDatabase(supabase, user.id, 'ai-proxy', 'error',
          `Budget exceeded: $${monthlySpent.toFixed(2)} / $${connection.monthly_budget}`,
          { connectionId: connection.id, monthlySpent, budget: connection.monthly_budget });
        
        return new Response(
          JSON.stringify({ 
            error: 'Monthly budget limit exceeded. Please increase your budget or wait until next month.',
            details: { spent: monthlySpent, budget: connection.monthly_budget }
          }),
          { status: 429, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
        );
      }
    }

    // Check daily request limit
    if (connection.daily_request_limit !== null) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      
      const { count: todayCount } = await supabase
        .from('usage_events')
        .select('*', { count: 'exact', head: true })
        .eq('connection_id', connection.id)
        .gte('timestamp', todayStart.toISOString());
      
      if ((todayCount || 0) >= connection.daily_request_limit) {
        await logToDatabase(supabase, user.id, 'ai-proxy', 'error',
          `Daily limit exceeded: ${todayCount} / ${connection.daily_request_limit}`,
          { connectionId: connection.id, todayCount, dailyLimit: connection.daily_request_limit });
        
        return new Response(
          JSON.stringify({ 
            error: 'Daily request limit exceeded. Please try again tomorrow.',
            details: { todayRequests: todayCount, dailyLimit: connection.daily_request_limit }
          }),
          { status: 429, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
        );
      }
    }

    // Fetch encrypted credential
    const { data: credential, error: credErr } = await supabase
      .from('provider_credentials')
      .select('encrypted_value, iv')
      .eq('connection_id', connection.id)
      .in('credential_type', ['api_key', 'access_token'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (credErr || !credential) {
      return new Response(
        JSON.stringify({ error: 'API key not found. Please reconnect your provider.' }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
      );
    }

    const apiKey = await decryptCredential(credential.encrypted_value, credential.iv);

    // ── 4. Call the provider API with retry logic ────────────────────────
    let resultContent = '';
    let usage: Record<string, number> | undefined;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
      try {
        if (provider === 'openai') {
          const res = await fetchWithRetry('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({ model, messages, max_tokens, temperature }),
          }, attempt);
          
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error?.message || `OpenAI error ${res.status}`);
          }
          const data = await res.json();
          resultContent = data.choices?.[0]?.message?.content || '';
          usage = data.usage;
          break;

        } else if (provider === 'anthropic') {
          const res = await fetchWithRetry('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': apiKey,
              'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({ model, messages, max_tokens, temperature }),
          }, attempt);
          
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error?.message || `Anthropic error ${res.status}`);
          }
          const data = await res.json();
          resultContent = data.content?.[0]?.text || '';
          if (data.usage) {
            usage = {
              promptTokens: data.usage.input_tokens,
              completionTokens: data.usage.output_tokens,
              totalTokens: (data.usage.input_tokens || 0) + (data.usage.output_tokens || 0),
            };
          }
          break;

        } else if (provider === 'google') {
          const res = await fetchWithRetry(
            `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: messages.map((m: any) => ({
                  role: m.role === 'assistant' ? 'model' : 'user',
                  parts: [{ text: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }],
                })),
                generationConfig: { maxOutputTokens: max_tokens, temperature },
              }),
            },
            attempt
          );
          
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error?.message || `Google AI error ${res.status}`);
          }
          const data = await res.json();
          resultContent = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
          break;
        }
      } catch (error: any) {
        lastError = error;
        console.error(`Attempt ${attempt} failed for ${provider}:`, error.message);
        
        if (attempt <= MAX_RETRIES) {
          await logToDatabase(supabase, user.id, 'ai-proxy', 'warn',
            `Retry attempt ${attempt}/${MAX_RETRIES} for ${provider}`,
            { provider, model, error: error.message, attempt });
          await sleep(RETRY_DELAY_MS * attempt); // Exponential backoff
        }
      }
    }

    // If all retries failed
    if (!resultContent && lastError) {
      await logToDatabase(supabase, user.id, 'ai-proxy', 'error',
        `All retry attempts failed for ${provider}`,
        { provider, model, finalError: lastError.message });
      
      return new Response(
        JSON.stringify({ 
          error: `Failed to get response from ${provider}. Please try again later.`,
          details: lastError.message
        }),
        { status: 502, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
      );
    }

    // ── 5. Record usage with cost estimation ────────────────────────────
    const duration = Date.now() - startTime;
    
    // Calculate cost estimate based on provider pricing
    let costEstimate = 0;
    const inputTokens = (usage as any)?.prompt_tokens ?? (usage as any)?.promptTokens ?? 0;
    const outputTokens = (usage as any)?.completion_tokens ?? (usage as any)?.completionTokens ?? 0;
    
    if (provider === 'openai') {
      // GPT-4o: $2.50/1M input, $10/1M output
      if (model.includes('gpt-4o')) {
        costEstimate = (inputTokens * 2.50 + outputTokens * 10.00) / 1_000_000;
      } else {
        // GPT-4: $30/1M input, $60/1M output
        costEstimate = (inputTokens * 30.00 + outputTokens * 60.00) / 1_000_000;
      }
    } else if (provider === 'anthropic') {
      // Claude 3 Opus: $15/1M input, $75/1M output
      if (model.includes('opus')) {
        costEstimate = (inputTokens * 15.00 + outputTokens * 75.00) / 1_000_000;
      } else if (model.includes('sonnet')) {
        // Claude 3 Sonnet: $3/1M input, $15/1M output
        costEstimate = (inputTokens * 3.00 + outputTokens * 15.00) / 1_000_000;
      } else {
        // Claude 3 Haiku: $0.25/1M input, $1.25/1M output
        costEstimate = (inputTokens * 0.25 + outputTokens * 1.25) / 1_000_000;
      }
    } else if (provider === 'google') {
      // Gemini Pro: $0.50/1M input, $1.50/1M output (approximate)
      costEstimate = (inputTokens * 0.50 + outputTokens * 1.50) / 1_000_000;
    }
    
    try {
      await supabase.from('usage_events').insert({
        connection_id: connection.id,
        user_id: user.id,
        provider_id: provider,
        model,
        tokens_input: inputTokens,
        tokens_output: outputTokens,
        cost_estimate: Number(costEstimate.toFixed(6)),
        request_type: 'ai-proxy',
        status: 'success',
        response_time_ms: duration,
        timestamp: new Date().toISOString(),
        metadata: { attempt_count: MAX_RETRIES + 1 },
      });
      
      // Log successful request
      await logToDatabase(supabase, user.id, 'ai-proxy', 'info',
        `Successful ${provider} request`,
        { provider, model, duration, tokens: inputTokens + outputTokens, cost: costEstimate },
        duration);
      
    } catch (logError: any) {
      console.error('Failed to record usage:', logError);
      // Don't fail the request if logging fails
    }

    return new Response(
      JSON.stringify({ content: resultContent, usage, model }),
      { headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
    );

  } catch (error: any) {
    console.error('ai-proxy error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error. Please try again later.',
        details: typeof Deno !== 'undefined' && Deno.env.get('NODE_ENV') === 'development' ? error.message : undefined
      }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS } }
    );
  }
});
