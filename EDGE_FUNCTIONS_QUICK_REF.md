# Edge Functions Quick Reference

## 🚀 Quick Deploy

```bash
./deploy-edge-functions.sh
```

Or deploy individually:

```bash
supabase functions deploy oauth-init
supabase functions deploy oauth-callback
supabase functions deploy validate-api-key
supabase functions deploy refresh-token
supabase functions deploy test-connection
supabase functions deploy revoke-connection
supabase functions deploy execute-provider-request
```

---

## 📋 Function Summary

| Function | Purpose | Input | Output |
|----------|---------|-------|--------|
| **oauth-init** | Start OAuth flow with PKCE | `provider_id`, `redirect_uri` | `auth_url`, `state` |
| **oauth-callback** | Handle OAuth redirect | `code`, `state`, `provider_id` | `connection_id`, `account_identifier` |
| **validate-api-key** | Validate & store API key | `provider_id`, `api_key` | `connection_id`, `account_identifier` |
| **refresh-token** | Refresh OAuth tokens | `connection_id` | `success`, `expires_at` |
| **test-connection** | Verify connection health | `connection_id` | `valid`, `error?` |
| **revoke-connection** | Disconnect provider | `connection_id` | `success` |
| **execute-provider-request** | Execute AI requests | `connectionId`, `providerId`, `model`, `messages`, `userId` | `result`, `usage` |

---

## 🔑 Required Environment Variables

Set in Supabase Dashboard → Settings → Environment Variables:

```bash
SUPABASE_ENCRYPTION_KEY=<32-byte hex string>
OPENAI_CLIENT_ID=<your openai oauth client id>
OPENAI_CLIENT_SECRET=<your openai oauth client secret>
GOOGLE_CLIENT_ID=<your google oauth client id>
GOOGLE_CLIENT_SECRET=<your google oauth client secret>
```

Generate encryption key:
```bash
openssl rand -hex 32
```

---

## 🗄️ Required Database Tables

Run these migrations in order:

1. `001_create_provider_tables.sql` - Core tables
2. `002_create_rls_policies.sql` - Security policies
3. `003_seed_provider_definitions.sql` - Provider data
4. `004_create_oauth_state_store.sql` - OAuth state (NEW)

---

## 🧪 Test Commands

### OAuth Init
```bash
curl -X POST https://cxzmefpquubjnywkcfgw.supabase.co/functions/v1/oauth-init \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT" \
  -d '{"provider_id":"openai","redirect_uri":"http://localhost:5173/oauth/callback"}'
```

### Validate API Key
```bash
curl -X POST https://cxzmefpquubjnywkcfgw.supabase.co/functions/v1/validate-api-key \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT" \
  -d '{"provider_id":"anthropic","api_key":"sk-ant-..."}'
```

### Test Connection
```bash
curl -X POST https://cxzmefpquubjnywkcfgw.supabase.co/functions/v1/test-connection \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT" \
  -d '{"connection_id":"uuid-here"}'
```

---

## 📊 Monitoring Queries

### Check Usage
```sql
SELECT 
  provider_id,
  COUNT(*) as requests,
  SUM(cost_estimate) as total_cost
FROM usage_events
WHERE timestamp >= date_trunc('month', now())
GROUP BY provider_id;
```

### View Recent Errors
```sql
SELECT * FROM usage_events
WHERE status = 'error'
ORDER BY timestamp DESC
LIMIT 20;
```

### Audit Log
```sql
SELECT * FROM audit_logs
ORDER BY timestamp DESC
LIMIT 50;
```

---

## 🔍 Troubleshooting

### View Logs
```bash
supabase functions logs <function-name>
```

### Common Issues

| Issue | Solution |
|-------|----------|
| 500 Error | Check environment variables are set |
| State not found | Run migration 004 |
| Encryption fails | Verify SUPABASE_ENCRYPTION_KEY is 32-byte hex |
| Rate limit | Wait 60 seconds or adjust limits |
| Auth failed | Check API keys/OAuth credentials |

---

## 📚 Full Documentation

See [EDGE_FUNCTIONS_DEPLOYMENT.md](./EDGE_FUNCTIONS_DEPLOYMENT.md) for complete deployment guide.

---

**Last Updated**: June 2026
