# Provider Account Connections - Setup Guide

## Overview

This feature enables users to securely connect their AI provider accounts (OpenAI, Anthropic, Google) to the platform. All credentials are encrypted server-side using AES-256-GCM and never exposed to the frontend.

---

## Architecture

### Components Built

✅ **Database Schema** - PostgreSQL tables with Row Level Security  
✅ **TypeScript Types** - Complete type definitions for all entities  
✅ **Zustand Store** - State management for connections and usage  
✅ **UI Components** - Premium connection cards, forms, and badges  
✅ **Provider Gateway** - Central service for executing AI requests  
✅ **Credential Service** - AES-256 encryption/decryption (Edge Functions)  

### Security Model

- **Encryption**: AES-256-GCM with unique IV per credential
- **Storage**: Encrypted credentials in PostgreSQL `provider_credentials` table
- **Access**: Row Level Security ensures users only see their own data
- **Frontend隔离**: Raw credentials never sent to browser
- **Audit Trail**: All sensitive operations logged to `audit_logs` table

---

## Setup Instructions

### 1. Create Supabase Project

If you don't have a Supabase project yet:

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Initialize project (optional, if managing locally)
supabase init
```

### 2. Run Database Migrations

Execute these SQL migrations in your Supabase Dashboard → SQL Editor:

#### Migration 001: Create Tables
Run: `src/lib/supabase/migrations/001_create_provider_tables.sql`

This creates:
- `provider_definitions` - Static provider metadata
- `provider_connections` - User-provider connection registry
- `provider_credentials` - Encrypted credential storage
- `usage_events` - Usage metering and attribution
- `audit_logs` - Security audit trail

#### Migration 002: RLS Policies
Run: `src/lib/supabase/migrations/002_create_rls_policies.sql`

This configures Row Level Security to ensure:
- Users can only access their own connections
- Credentials table is inaccessible to users (Edge Functions only)
- Usage and audit logs are user-scoped

#### Migration 003: Seed Data
Run: `src/lib/supabase/migrations/003_seed_provider_definitions.sql`

This populates supported providers:
- OpenAI (OAuth mode)
- Anthropic (API key mode)
- Google AI (OAuth mode)

### 3. Configure Environment Variables

In your Supabase Dashboard → Settings → Environment Variables, add:

```bash
# Encryption key for AES-256 (generate with: openssl rand -hex 32)
SUPABASE_ENCRYPTION_KEY=<32-byte hex string>

# OAuth credentials for OpenAI (if using OAuth)
OPENAI_CLIENT_ID=<your openai oauth client id>
OPENAI_CLIENT_SECRET=<your openai oauth client secret>

# OAuth credentials for Google (if using OAuth)
GOOGLE_CLIENT_ID=<your google oauth client id>
GOOGLE_CLIENT_SECRET=<your google oauth client secret>

# API base URLs
ANTHROPIC_API_BASE=https://api.anthropic.com/v1
OPENAI_API_BASE=https://api.openai.com/v1
GOOGLE_API_BASE=https://generativelanguage.googleapis.com/v1
```

⚠️ **Important**: Generate a strong encryption key:
```bash
openssl rand -hex 32
```

### 4. Configure Frontend Environment

Create or update `.env.local` in your project root:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Get these values from Supabase Dashboard → Settings → API

### 5. Deploy Edge Functions (Required for Production)

✅ **All 7 Edge Functions have been implemented!**

See [EDGE_FUNCTIONS_DEPLOYMENT.md](./EDGE_FUNCTIONS_DEPLOYMENT.md) for complete deployment instructions.

Quick deploy:
```bash
./deploy-edge-functions.sh
```

Or see [EDGE_FUNCTIONS_QUICK_REF.md](./EDGE_FUNCTIONS_QUICK_REF.md) for quick reference.

#### Function Structure
```
supabase/functions/
├── oauth-init/
│   └── index.ts          ✅ Implemented
├── oauth-callback/
│   └── index.ts          ✅ Implemented
├── validate-api-key/
│   └── index.ts          ✅ Implemented
├── refresh-token/
│   └── index.ts          ✅ Implemented
├── test-connection/
│   └── index.ts          ✅ Implemented
├── revoke-connection/
│   └── index.ts          ✅ Implemented
└── execute-provider-request/
    └── index.ts          ✅ Implemented
_shared/
    └── crypto.ts         ✅ Shared utilities
```

#### Example: validate-api-key Function
```typescript
// supabase/functions/validate-api-key/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { CredentialService } from '../../src/features/provider-connections/services/credentialService.ts';

serve(async (req) => {
  const { provider_id, api_key } = await req.json();
  
  // Validate API key with provider
  let isValid = false;
  let accountIdentifier = '';
  
  if (provider_id === 'anthropic') {
    const response = await fetch('https://api.anthropic.com/v1/models', {
      headers: {
        'x-api-key': api_key,
        'anthropic-version': '2023-06-01'
      }
    });
    isValid = response.ok;
  }
  
  if (!isValid) {
    return new Response(
      JSON.stringify({ error: 'Invalid API key' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  // Encrypt and store credential
  const { encrypted, iv } = await CredentialService.encrypt(api_key);
  
  // Insert into database (using service role)
  const supabaseAdmin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );
  
  const { data: connection } = await supabaseAdmin
    .from('provider_connections')
    .insert({
      user_id: req.headers.get('x-user-id'),
      provider_id,
      connection_type: 'personal',
      status: 'active',
      account_identifier: accountIdentifier || 'API Key',
      last_validated_at: new Date().toISOString(),
    })
    .select()
    .single();
  
  await supabaseAdmin
    .from('provider_credentials')
    .insert({
      connection_id: connection.id,
      credential_type: 'api_key',
      encrypted_value: encrypted,
      iv: iv,
    });
  
  return new Response(
    JSON.stringify({ connection_id: connection.id }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
```

Deploy with:
```bash
supabase functions deploy validate-api-key
```

---

## Integration with Existing Features

### Update aiRouter.ts

Replace direct API key usage with ProviderGateway:

```typescript
// src/services/imageToCode/aiRouter.ts

import { providerGateway } from '@/features/provider-connections/services/providerGateway';
import { useAppStore } from '@/store/useAppStore';

export async function routeAIRequest(request: AIRequest): Promise<AIResponse> {
  const { authState } = useAppStore.getState();
  
  // Check for cloud connection first
  const connectionId = await providerGateway.getActiveConnection(request.provider);
  
  if (connectionId) {
    // Use secure cloud connection
    return await providerGateway.execute({
      connectionId,
      providerId: request.provider,
      model: request.model,
      messages: request.messages,
      userId: authState.user!.id,
      requestType: 'analyze',
    });
  }
  
  // Fallback to localStorage keys (deprecated)
  console.warn('Using deprecated localStorage API key. Please migrate to cloud connections.');
  // ... existing localStorage logic ...
}
```

---

## Usage in Components

### Fetch and Display Connections

```typescript
import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { ProviderConnectionCard } from '@/features/provider-connections';

function ConnectedAccountsPanel() {
  const { providerConnections, actions } = useAppStore();
  
  useEffect(() => {
    actions.fetchProviders();
    actions.fetchConnections();
  }, []);
  
  return (
    <div className="space-y-4">
      {providerConnections.connections.map((connection) => (
        <ProviderConnectionCard
          key={connection.id}
          connection={connection}
          onDisconnect={actions.disconnectConnection}
          onRefresh={actions.refreshConnection}
          onTest={actions.testConnection}
        />
      ))}
    </div>
  );
}
```

### Connect with OAuth

```typescript
<OAuthConnectButton
  provider={openAIProvider}
  onConnect={actions.connectOAuth}
/>
```

### Connect with API Key

```typescript
<ApiKeyInputForm
  provider={anthropicProvider}
  onSubmit={actions.connectApiKey}
/>
```

---

## Testing

### Manual Testing Checklist

1. ✅ Run migrations in Supabase Dashboard
2. ✅ Verify tables created with correct schema
3. ✅ Check RLS policies are active
4. ✅ Seed data populated in `provider_definitions`
5. ✅ Frontend can fetch providers list
6. ✅ Authenticated user can create connection
7. ✅ User cannot see other users' connections
8. ✅ Credentials table returns no rows for users
9. ✅ Disconnect revokes connection properly

### Security Testing

1. Attempt to query another user's connections (should fail)
2. Attempt to read `provider_credentials` directly (should fail)
3. Verify encryption key is not in frontend bundle
4. Check audit logs are created for sensitive operations
5. Test OAuth state parameter validation (CSRF protection)

---

## Troubleshooting

### Common Issues

**Problem**: "Supabase credentials not configured" warning  
**Solution**: Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local`

**Problem**: RLS policy denies access  
**Solution**: Ensure user is authenticated (`auth.uid()` is not null)

**Problem**: Edge Function returns 401  
**Solution**: Check `SUPABASE_SERVICE_ROLE_KEY` is set correctly

**Problem**: Encryption fails  
**Solution**: Verify `SUPABASE_ENCRYPTION_KEY` is 32-byte hex string

**Problem**: OAuth redirect fails  
**Solution**: Configure allowed redirect URLs in provider's OAuth settings

---

## Next Steps

### Phase 2 Enhancements
- [ ] Workspace/team shared connections
- [ ] Admin-managed provider pools
- [ ] Usage quotas and billing integration
- [ ] Automatic token refresh background jobs
- [ ] Provider failover and load balancing

### Monitoring & Observability
- [ ] Set up usage dashboards in Supabase
- [ ] Configure alerts for high error rates
- [ ] Track connection health metrics
- [ ] Monitor encryption key rotation schedule

---

## Support

For issues or questions:
1. Check this documentation
2. Review Supabase logs in Dashboard → Logs
3. Inspect browser console for client-side errors
4. Verify Edge Function logs in Supabase Dashboard

---

**Last Updated**: June 2026  
**Version**: 1.0.0  
**Status**: Foundation Complete - Ready for Edge Function Implementation
