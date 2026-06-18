// Provider Connections Feature Types

export type ProviderId = 'openai' | 'anthropic' | 'google';

export type ConnectionStatus = 'active' | 'expired' | 'revoked' | 'error';

export type ConnectionType = 'personal' | 'workspace';

export type AuthMode = 'oauth' | 'api_key';

export interface ProviderCapabilities {
  models: string[];
  max_context_length: number;
  supports_vision: boolean;
  supports_streaming: boolean;
}

export interface ProviderDefinition {
  id: ProviderId;
  name: string;
  logo_url: string;
  auth_mode: AuthMode;
  oauth_config?: {
    client_id_env: string;
    client_secret_env: string;
    authorization_endpoint: string;
    token_endpoint: string;
    scopes: string[];
  };
  capabilities: ProviderCapabilities;
  is_active: boolean;
  created_at: string;
}

export interface ProviderConnection {
  id: string;
  user_id: string;
  workspace_id?: string;
  provider_id: ProviderId;
  connection_type: ConnectionType;
  status: ConnectionStatus;
  account_identifier: string; // masked email or account ID
  scopes?: string[];
  last_validated_at: string;
  expires_at?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  provider?: ProviderDefinition; // Joined data
}

export interface UsageEvent {
  id: string;
  connection_id: string;
  user_id: string;
  workspace_id?: string;
  provider_id: ProviderId;
  model: string;
  tokens_input: number;
  tokens_output: number;
  cost_estimate: number;
  request_type: 'analyze' | 'generate' | 'refine';
  status: 'success' | 'error' | 'rate_limited';
  error_message?: string;
  timestamp: string;
}

export interface MonthlyUsage {
  requests: number;
  tokens: number;
  cost: number;
}

export interface ProviderConnectionsState {
  connections: ProviderConnection[];
  providers: ProviderDefinition[];
  selectedConnectionId: string | null;
  isLoading: boolean;
  error: string | null;
  usage: Record<ProviderId, MonthlyUsage>;
}

export interface ExecutionParams {
  connectionId: string;
  providerId: ProviderId;
  model: string;
  messages: Array<{ role: string; content: string | Array<{ type: string; text?: string; image_url?: string }> }>;
  userId: string;
  requestType?: 'analyze' | 'generate' | 'refine';
  metadata?: Record<string, any>;
}

export interface ExecutionResult {
  result: any;
  usage: {
    tokens_input: number;
    tokens_output: number;
    cost: number;
  };
}

export interface ProviderError {
  code: string;
  message: string;
  retryable: boolean;
}
