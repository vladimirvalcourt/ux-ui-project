import type { StateCreator } from 'zustand';
import { supabase } from '../../../lib/supabase/client';
import type { ProviderConnectionsState, ProviderConnection, MonthlyUsage } from './types';

export const createProviderConnectionsSlice: StateCreator<
  any,
  [],
  [],
  { providerConnections: ProviderConnectionsState }
> = (set, get) => ({
  providerConnections: {
    connections: [],
    providers: [],
    selectedConnectionId: null,
    isLoading: false,
    error: null,
    usage: {
      openai: { requests: 0, tokens: 0, cost: 0 },
      anthropic: { requests: 0, tokens: 0, cost: 0 },
      google: { requests: 0, tokens: 0, cost: 0 },
    },
  },
  
  actions: {
    // Fetch all provider definitions
    fetchProviders: async () => {
      try {
        const { data, error } = await supabase
          .from('provider_definitions')
          .select('*')
          .eq('is_active', true);
        
        if (error) throw error;
        
        set((state: any) => ({
          providerConnections: {
            ...state.providerConnections,
            providers: data || [],
          }
        }));
      } catch (error: any) {
        console.error('Failed to fetch providers:', error);
      }
    },
    
    // Fetch user's provider connections
    fetchConnections: async () => {
      set((state: any) => ({
        providerConnections: { ...state.providerConnections, isLoading: true, error: null }
      }));
      
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) throw new Error('Not authenticated');
        
        const { data, error } = await supabase
          .from('provider_connections')
          .select(`
            *,
            provider:provider_definitions(*)
          `)
          .eq('user_id', userData.user.id)
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        set((state: any) => ({
          providerConnections: {
            ...state.providerConnections,
            connections: data || [],
            isLoading: false,
          }
        }));
      } catch (error: any) {
        set((state: any) => ({
          providerConnections: {
            ...state.providerConnections,
            isLoading: false,
            error: error.message,
          }
        }));
      }
    },
    
    // Initiate OAuth connection flow
    connectOAuth: async (providerId: string) => {
      try {
        const redirectUri = `${window.location.origin}/oauth/callback`;
        
        const { data, error } = await supabase.functions.invoke('oauth-init', {
          body: { provider_id: providerId, redirect_uri: redirectUri }
        });
        
        if (error) throw error;
        
        // Redirect to provider's OAuth consent page
        window.location.href = data.auth_url;
      } catch (error: any) {
        set((state: any) => ({
          providerConnections: {
            ...state.providerConnections,
            error: error.message,
          }
        }));
      }
    },
    
    // Connect with API key
    connectApiKey: async (providerId: string, apiKey: string) => {
      set((state: any) => ({
        providerConnections: { ...state.providerConnections, isLoading: true, error: null }
      }));
      
      try {
        const { data, error } = await supabase.functions.invoke('validate-api-key', {
          body: { provider_id: providerId, api_key: apiKey }
        });
        
        if (error) throw error;
        
        // Refresh connections list
        await get().actions.fetchConnections();
        
        return { success: true };
      } catch (error: any) {
        set((state: any) => ({
          providerConnections: {
            ...state.providerConnections,
            isLoading: false,
            error: error.message,
          }
        }));
        return { success: false, error: error.message };
      }
    },
    
    // Disconnect/revoke a provider connection
    disconnectConnection: async (connectionId: string) => {
      try {
        const { error } = await supabase.functions.invoke('revoke-connection', {
          body: { connection_id: connectionId }
        });
        
        if (error) throw error;
        
        // Refresh connections list
        await get().actions.fetchConnections();
        
        return { success: true };
      } catch (error: any) {
        set((state: any) => ({
          providerConnections: {
            ...state.providerConnections,
            error: error.message,
          }
        }));
        return { success: false, error: error.message };
      }
    },
    
    // Test connection validity
    testConnection: async (connectionId: string) => {
      try {
        const { data, error } = await supabase.functions.invoke('test-connection', {
          body: { connection_id: connectionId }
        });
        
        if (error) throw error;
        
        return { valid: data.valid, error: data.error };
      } catch (error: any) {
        return { valid: false, error: error.message };
      }
    },
    
    // Refresh OAuth tokens
    refreshConnection: async (connectionId: string) => {
      try {
        const { data, error } = await supabase.functions.invoke('refresh-token', {
          body: { connection_id: connectionId }
        });
        
        if (error) throw error;
        
        // Refresh connections list to get updated status
        await get().actions.fetchConnections();
        
        return { success: true };
      } catch (error: any) {
        return { success: false, error: error.message };
      }
    },
    
    // Fetch usage metrics
    fetchUsage: async (startDate?: string, endDate?: string) => {
      try {
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) throw new Error('Not authenticated');
        
        let query = supabase
          .from('usage_events')
          .select('provider_id, tokens_input, tokens_output, cost_estimate')
          .eq('user_id', userData.user.id);
        
        if (startDate) {
          query = query.gte('timestamp', startDate);
        }
        if (endDate) {
          query = query.lte('timestamp', endDate);
        }
        
        const { data, error } = await query;
        
        if (error) throw error;
        
        // Aggregate usage by provider
        const usageByProvider: Record<string, MonthlyUsage> = {
          openai: { requests: 0, tokens: 0, cost: 0 },
          anthropic: { requests: 0, tokens: 0, cost: 0 },
          google: { requests: 0, tokens: 0, cost: 0 },
        };
        
        data?.forEach((event: any) => {
          if (usageByProvider[event.provider_id]) {
            usageByProvider[event.provider_id].requests += 1;
            usageByProvider[event.provider_id].tokens += (event.tokens_input || 0) + (event.tokens_output || 0);
            usageByProvider[event.provider_id].cost += event.cost_estimate || 0;
          }
        });
        
        set((state: any) => ({
          providerConnections: {
            ...state.providerConnections,
            usage: usageByProvider,
          }
        }));
        
        return usageByProvider;
      } catch (error: any) {
        console.error('Failed to fetch usage:', error);
        return null;
      }
    },
    
    // Clear error state
    clearError: () => {
      set((state: any) => ({
        providerConnections: {
          ...state.providerConnections,
          error: null,
        }
      }));
    },
  },
});
