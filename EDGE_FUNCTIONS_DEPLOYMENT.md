# Edge Functions Deployment Guide

## Overview

This guide walks you through deploying the 7 Supabase Edge Functions required for the Provider Connections feature. These functions handle OAuth flows, API key validation, token refresh, connection testing, revocation, and AI request execution.

---

## Prerequisites

1. **Supabase CLI installed**
   ```bash
   npm install -g supabase
   ```

2. **Supabase project set up** with migrations run:
   - Migration 001: Create provider tables
   - Migration 002: RLS policies
   - Migration 003: Seed provider definitions
   - Migration 004: OAuth state store (NEW)

3. **Environment variables configured** in Supabase Dashboard → Settings → Environment Variables:
   ```bash
   SUPABASE_ENCRYPTION_KEY=<32-byte hex string>
   OPENAI_CLIENT_ID=<your openai oauth client id>
   OPENAI_CLIENT_SECRET=<your openai oauth client secret>
   GOOGLE_CLIENT_ID=<your google oauth client id>
   GOOGLE_CLIENT_SECRET=<your google oauth client secret>
   ANTHROPIC_API_BASE=https://api.anthropic.com/v1
   OPENAI_API_BASE=https://api.openai.com/v1
   GOOGLE_API_BASE=https://generativelanguage.googleapis.com/v1
   ```

   Generate encryption key:
   ```bash
   openssl rand -hex 32
   ```

---

## Deployment Steps

### Step 1: Login to Supabase

```bash
supabase login
```

### Step 2: Link Your Project

```bash
supabase link --project-ref cxzmefpquubjnywkcfgw
```

Replace `cxzmefpquubjnywkcfgw` with your actual Supabase project reference ID.

### Step 3: Deploy All Edge Functions

Deploy each function individually:

```bash
# 1. OAuth Initialization
supabase functions deploy oauth-init

# 2. OAuth Callback Handler
supabase functions deploy oauth-callback

# 3. API Key Validation
supabase functions deploy validate-api-key

# 4. Token Refresh
supabase functions deploy refresh-token

# 5. Connection Health Test
supabase functions deploy test-connection

# 6. Connection Revocation
supabase functions deploy revoke-connection

# 7. AI Request Execution Gateway
supabase functions deploy execute-provider-request
```

### Step 4: Verify Deployment

Check that all functions are deployed:

```bash
supabase functions list
```

You should see all 7 functions listed with status "active".

---

## Function Endpoints

Once deployed, the functions are accessible at:

```
https://<project-ref>.supabase.co/functions/v1/<function-name>
```

For example:
- `https://cxzmefpquubjnywkcfgw.supabase.co/functions/v1/oauth-init`
- `https://cxzmefpquubjnywkcfgw.supabase.co/functions/v1/execute-provider-request`

---

## Testing the Functions

### Test OAuth Init

```bash
curl -X POST https://cxzmefpquubjnywkcfgw.supabase.co/functions/v1/oauth-init \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "provider_id": "openai",
    "redirect_uri": "http://localhost:5173/oauth/callback"
  }'
```

Expected response:
```json
{
  "auth_url": "https://platform.openai.com/oauth/authorize?client_id=...&state=...",
  "state": "random-state-string"
}
```

### Test API Key Validation

```bash
curl -X POST https://cxzmefpquubjnywkcfgw.supabase.co/functions/v1/validate-api-key \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "provider_id": "anthropic",
    "api_key": "sk-ant-..."
  }'
```

Expected response:
```json
{
  "connection_id": "uuid-here",
  "account_identifier": "Anthropic (XX models)"
}
```

### Test Connection Health

```bash
curl -X POST https://cxzmefpquubjnywkcfgw.supabase.co/functions/v1/test-connection \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "connection_id": "uuid-here"
  }'
```

Expected response:
```json
{
  "valid": true
}
```

---

## Troubleshooting

### Common Issues

#### 1. Function Returns 500 Error

**Problem**: Internal server error  
**Solution**: Check Supabase Dashboard → Logs → Edge Functions for detailed error messages

Common causes:
- Missing environment variables
- Incorrect Supabase credentials
- Database migration not run

#### 2. OAuth State Not Found

**Problem**: "Invalid or expired state parameter"  
**Solution**: Ensure Migration 004 (oauth_state_store table) is run

#### 3. Encryption Fails

**Problem**: "SUPABASE_ENCRYPTION_KEY environment variable not set"  
**Solution**: Add the encryption key to Supabase Dashboard → Settings → Environment Variables

Generate a new key if needed:
```bash
openssl rand -hex 32
```

#### 4. Rate Limit Exceeded

**Problem**: "Rate limit exceeded. Please try again later."  
**Solution**: Wait 60 seconds or increase rate limits in `execute-provider-request/index.ts`

Current limits:
- OpenAI: 60 requests/minute
- Anthropic: 50 requests/minute
- Google: 60 requests/minute

#### 5. Provider API Authentication Failed

**Problem**: "Invalid API key" or "Authentication failed"  
**Solution**: 
- Verify API key is correct
- Check OAuth client credentials are set in environment variables
- Ensure provider is active in `provider_definitions` table

---

## Updating Functions

To update a function after making changes:

```bash
supabase functions deploy <function-name>
```

Example:
```bash
supabase functions deploy execute-provider-request
```

---

## Monitoring & Observability

### View Function Logs

```bash
supabase functions logs <function-name>
```

Or view in Supabase Dashboard → Logs → Edge Functions

### Monitor Usage Events

Query usage metrics from the database:

```sql
-- Total requests by provider this month
SELECT 
  provider_id,
  COUNT(*) as total_requests,
  SUM(tokens_input + tokens_output) as total_tokens,
  SUM(cost_estimate) as total_cost
FROM usage_events
WHERE timestamp >= date_trunc('month', now())
GROUP BY provider_id;

-- Recent errors
SELECT 
  provider_id,
  error_message,
  COUNT(*) as error_count
FROM usage_events
WHERE status = 'error'
  AND timestamp > now() - interval '24 hours'
GROUP BY provider_id, error_message;
```

### Audit Logs

View security audit trail:

```sql
SELECT * FROM audit_logs
ORDER BY timestamp DESC
LIMIT 100;
```

---

## Security Considerations

### ✅ Implemented Security Features

1. **AES-256-GCM Encryption**: All credentials encrypted before storage
2. **PKCE Flow**: OAuth uses Proof Key for Code Exchange
3. **State Parameter**: CSRF protection in OAuth flows
4. **Row Level Security**: Users can only access their own data
5. **Service Role Only**: Credentials table inaccessible to users
6. **Audit Logging**: All sensitive operations logged
7. **Rate Limiting**: Per-user rate limits on API requests
8. **JWT Validation**: All requests require authentication

### ⚠️ Additional Recommendations

1. **Rotate Encryption Key**: Periodically rotate `SUPABASE_ENCRYPTION_KEY`
2. **Monitor Rate Limits**: Adjust based on your usage patterns
3. **Review Audit Logs**: Regularly check for suspicious activity
4. **Backup Credentials**: Implement backup strategy for encrypted credentials
5. **IP Whitelisting**: Consider restricting function access by IP

---

## Performance Optimization

### Cold Starts

Edge Functions may have cold starts (~1-2 seconds). To minimize:

1. Keep function code minimal
2. Use CDN caching where appropriate
3. Consider keeping functions warm with periodic pings

### Caching

Consider implementing caching for:
- Provider definitions (rarely change)
- Validated connections (cache for 5 minutes)
- Rate limit counters (use Redis/KV if available)

---

## Next Steps

After successful deployment:

1. ✅ Test all functions manually using curl
2. ✅ Integrate with frontend (already implemented)
3. ✅ Set up monitoring alerts for errors
4. ✅ Configure automated cleanup of expired OAuth states
5. ✅ Document any custom configurations for your team
6. ✅ Run end-to-end tests with real providers

---

## Support

For issues:
1. Check this documentation
2. Review function logs in Supabase Dashboard
3. Inspect browser console for client-side errors
4. Verify environment variables are set correctly
5. Check database migrations are complete

---

**Last Updated**: June 2026  
**Version**: 1.0.0  
**Status**: Ready for Production Deployment
