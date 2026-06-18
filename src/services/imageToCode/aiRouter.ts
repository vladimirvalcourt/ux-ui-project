import type { AIProvider, AppSettings } from '../../store/types';
import { supabase } from '../../lib/supabase';

/**
 * AI Service Router
 *
 * All live AI calls are routed through the `ai-proxy` Edge Function so that
 * API keys are NEVER handled by the browser.  The helper functions below that
 * built direct provider requests are kept for reference but are no longer
 * called from production paths.
 */

export interface AIRequestOptions {
  prompt: string;
  imageData?: string; // Base64 encoded image for vision tasks
  temperature?: number;
  maxTokens?: number;
}

export interface AIResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model?: string;
}

/**
 * Get the active AI provider configuration.
 *
 * API keys are stored server-side (encrypted in provider_credentials).
 * `isConfigured` is true for any of the three proxy-supported providers —
 * actual key availability is validated by the ai-proxy Edge Function.
 */
export function getActiveProviderConfig(settings: AppSettings): {
  provider: AIProvider;
  apiKey: string | undefined;  // always undefined — keys are server-side
  endpoint?: string;
  isConfigured: boolean;
} {
  const { aiProvider } = settings;
  const proxySupported: AIProvider[] = ['openai', 'anthropic', 'google'];

  return {
    provider: aiProvider,
    apiKey: undefined, // never exposed to the browser
    endpoint: aiProvider === 'custom' ? settings.customApiEndpoint : undefined,
    isConfigured: proxySupported.includes(aiProvider),
  };
}

/**
 * Validate that the selected provider is supported by the proxy.
 */
export function validateProviderConfig(settings: AppSettings): {
  isValid: boolean;
  message?: string;
} {
  const config = getActiveProviderConfig(settings);

  if (!config.isConfigured) {
    return {
      isValid: false,
      message: `Provider "${settings.aiProvider}" is not supported. Please select OpenAI, Anthropic, or Google in Settings.`,
    };
  }

  return { isValid: true };
}

/**
 * Build request headers for the active provider
 */
export function buildProviderHeaders(config: ReturnType<typeof getActiveProviderConfig>): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (config.apiKey) {
    switch (config.provider) {
      case 'openai':
      case 'custom':
        headers['Authorization'] = `Bearer ${config.apiKey}`;
        break;
      
      case 'anthropic':
        headers['x-api-key'] = config.apiKey;
        headers['anthropic-version'] = '2023-06-01';
        break;
      
      case 'google':
        // Google uses query parameter or Bearer token
        headers['Authorization'] = `Bearer ${config.apiKey}`;
        break;
    }
  }
  
  return headers;
}

/**
 * Build the request body for the active provider
 */
export function buildProviderRequestBody(
  config: ReturnType<typeof getActiveProviderConfig>,
  options: AIRequestOptions
): any {
  const { prompt, imageData, temperature = 0.7, maxTokens = 2000 } = options;
  
  switch (config.provider) {
    case 'openai':
    case 'custom':
      // OpenAI format (also used by custom endpoints following OpenAI spec)
      const messages: any[] = [
        {
          role: 'user',
          content: imageData
            ? [
                { type: 'text', text: prompt },
                { type: 'image_url', image_url: { url: imageData } },
              ]
            : prompt,
        },
      ];
      
      return {
        model: 'gpt-4-vision-preview',
        messages,
        temperature,
        max_tokens: maxTokens,
      };
    
    case 'anthropic':
      // Anthropic format
      return {
        model: 'claude-3-opus-20240229',
        max_tokens: maxTokens,
        temperature,
        messages: [
          {
            role: 'user',
            content: imageData
              ? [
                  { type: 'text', text: prompt },
                  {
                    type: 'image',
                    source: {
                      type: 'base64',
                      media_type: 'image/png',
                      data: imageData.split(',')[1], // Remove data:image/png;base64, prefix
                    },
                  },
                ]
              : prompt,
          },
        ],
      };
    
    case 'google':
      // Google Gemini format
      return {
        contents: [
          {
            role: 'user',
            parts: imageData
              ? [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: 'image/png',
                      data: imageData.split(',')[1],
                    },
                  },
                ]
              : [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      };
    
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
}

/**
 * Get the API endpoint URL for the active provider
 */
export function getProviderEndpoint(config: ReturnType<typeof getActiveProviderConfig>): string {
  if (config.endpoint) {
    return config.endpoint;
  }
  
  switch (config.provider) {
    case 'openai':
      return 'https://api.openai.com/v1/chat/completions';
    
    case 'anthropic':
      return 'https://api.anthropic.com/v1/messages';
    
    case 'google':
      return 'https://generativelanguage.googleapis.com/v1/models/gemini-pro-vision:generateContent';
    
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
}

/**
 * Parse response from the active provider
 */
export function parseProviderResponse(
  config: ReturnType<typeof getActiveProviderConfig>,
  responseData: any
): AIResponse {
  switch (config.provider) {
    case 'openai':
    case 'custom':
      return {
        content: responseData.choices[0]?.message?.content || '',
        usage: responseData.usage,
        model: responseData.model,
      };
    
    case 'anthropic':
      return {
        content: responseData.content[0]?.text || '',
        usage: {
          promptTokens: responseData.usage?.input_tokens || 0,
          completionTokens: responseData.usage?.output_tokens || 0,
          totalTokens: (responseData.usage?.input_tokens || 0) + (responseData.usage?.output_tokens || 0),
        },
        model: responseData.model,
      };
    
    case 'google':
      return {
        content: responseData.candidates[0]?.content?.parts[0]?.text || '',
        usage: responseData.usageMetadata ? {
          promptTokens: responseData.usageMetadata.promptTokenCount || 0,
          completionTokens: responseData.usageMetadata.candidatesTokenCount || 0,
          totalTokens: responseData.usageMetadata.totalTokenCount || 0,
        } : undefined,
        model: 'gemini-pro-vision',
      };
    
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
}

/**
 * Route an AI request through the server-side `ai-proxy` Edge Function.
 *
 * API keys are stored encrypted in the database and decrypted server-side.
 * The browser never sees the raw key.
 */
export async function routeAIRequest(
  settings: AppSettings,
  options: AIRequestOptions
): Promise<AIResponse> {
  const { aiProvider } = settings;
  const validProxyProviders: AIProvider[] = ['openai', 'anthropic', 'google'];

  if (!validProxyProviders.includes(aiProvider)) {
    throw new Error(
      `Provider "${aiProvider}" is not supported via the secure proxy. ` +
      'Please connect one of: OpenAI, Anthropic, or Google in Settings > Integrations.'
    );
  }

  // Build messages array for the proxy
  const { prompt, imageData, temperature = 0.7, maxTokens = 2000 } = options;

  let messageContent: any;
  if (imageData) {
    // Vision: include both text prompt and image
    if (aiProvider === 'openai') {
      messageContent = [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: imageData } },
      ];
    } else if (aiProvider === 'anthropic') {
      messageContent = [
        { type: 'text', text: prompt },
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: 'image/png',
            data: imageData.replace(/^data:image\/[^;]+;base64,/, ''),
          },
        },
      ];
    } else {
      // Google: proxy handles parts conversion
      messageContent = prompt;
    }
  } else {
    messageContent = prompt;
  }

  const modelMap: Record<AIProvider, string> = {
    openai: 'gpt-4-vision-preview',
    anthropic: 'claude-3-opus-20240229',
    google: 'gemini-pro-vision',
    custom: '',
  };

  // Get current session token to authenticate the Edge Function call
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('You must be signed in to use AI features. Please log in and try again.');
  }

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error('Supabase URL is not configured.');
  }

  let response: Response;
  try {
    response = await fetch(`${supabaseUrl}/functions/v1/ai-proxy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        provider: aiProvider,
        model: modelMap[aiProvider],
        messages: [{ role: 'user', content: messageContent }],
        max_tokens: maxTokens,
        temperature,
      }),
    });
  } catch (error) {
    throw new Error('Network error: Unable to reach the AI proxy. Please check your connection.');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `AI request failed (${response.status}): ${errorData.error || response.statusText}`
    );
  }

  const data = await response.json();
  return {
    content: data.content,
    usage: data.usage,
    model: data.model,
  };
}

/**
 * Check which providers are configured.
 *
 * API keys are stored server-side now, so we cannot inspect them from the
 * browser.  Return the currently-selected provider as a best-effort hint
 * for the UI — actual availability is enforced by the ai-proxy Edge Function.
 */
export function getConfiguredProviders(settings: AppSettings): AIProvider[] {
  const validProxyProviders: AIProvider[] = ['openai', 'anthropic', 'google'];
  return validProxyProviders.includes(settings.aiProvider) ? [settings.aiProvider] : [];
}
