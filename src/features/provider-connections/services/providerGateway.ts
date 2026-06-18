/**
 * Provider Gateway
 * 
 * Central gateway for executing AI provider requests.
 * All requests go through this gateway to ensure:
 * - User entitlements are validated
 * - Rate limits are enforced
 * - Usage is tracked and attributed
 * - Errors are normalized
 * 
 * Note: Actual execution happens in Edge Functions for security.
 */

import { supabase } from '../../../lib/supabase/client';
import type { ExecutionParams, ExecutionResult } from '../store/types';

export class ProviderGateway {
  /**
   * Execute an AI request through the connected provider
   * @param params - Execution parameters including connection ID, model, messages
   * @returns Execution result with response and usage metrics
   */
  async execute(params: ExecutionParams): Promise<ExecutionResult> {
    const { data, error } = await supabase.functions.invoke('execute-provider-request', {
      body: params,
    });
    
    if (error) {
      throw new Error(`Provider request failed: ${error.message}`);
    }
    
    return data;
  }

  /**
   * Check if user has an active connection for a provider
   * @param providerId - The provider ID to check
   * @returns True if user has an active connection
   */
  async hasActiveConnection(providerId: string): Promise<boolean> {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return false;
    
    const { data } = await supabase
      .from('provider_connections')
      .select('id')
      .eq('user_id', userData.user.id)
      .eq('provider_id', providerId)
      .eq('status', 'active')
      .maybeSingle();
    
    return !!data;
  }

  /**
   * Get user's active connection for a provider
   * @param providerId - The provider ID
   * @returns Connection ID or null
   */
  async getActiveConnection(providerId: string): Promise<string | null> {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return null;
    
    const { data } = await supabase
      .from('provider_connections')
      .select('id')
      .eq('user_id', userData.user.id)
      .eq('provider_id', providerId)
      .eq('status', 'active')
      .maybeSingle();
    
    return data?.id || null;
  }
}

export const providerGateway = new ProviderGateway();
