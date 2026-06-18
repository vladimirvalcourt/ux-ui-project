# Quick Reference: Production Features

## 🚀 Deploy in 2 Steps

### Step 1: Database Setup (5 minutes)
```
1. Open: https://app.supabase.com/project/cxzmefpquubjnywkcfgw/sql
2. Copy: RUN_THIS_IN_SUPABASE_SQL_EDITOR.sql
3. Paste & Run
```

### Step 2: Edge Function Update (2 minutes)
```
Option A - CLI (if permissions fixed):
  supabase functions deploy ai-proxy

Option B - Dashboard (recommended):
  1. Go to Functions → ai-proxy
  2. Replace code with supabase/functions/ai-proxy/index.ts
  3. Click Deploy
```

---

## 💰 Set Budget Limits

```sql
-- $50/month limit
UPDATE provider_connections 
SET monthly_budget = 50.00
WHERE user_id = 'YOUR_USER_ID' AND provider_id = 'openai';

-- 100 requests/day limit
UPDATE provider_connections 
SET daily_request_limit = 100
WHERE user_id = 'YOUR_USER_ID' AND provider_id = 'anthropic';

-- Remove limits
UPDATE provider_connections 
SET monthly_budget = NULL, daily_request_limit = NULL
WHERE user_id = 'YOUR_USER_ID';
```

---

## 📊 Monitor Usage

### Check Monthly Spending
```sql
SELECT 
  pc.provider_id,
  pc.monthly_budget,
  COALESCE(SUM(ue.cost_estimate), 0) as spent,
  COUNT(*) as requests
FROM provider_connections pc
LEFT JOIN usage_events ue 
  ON ue.connection_id = pc.id 
  AND ue.timestamp >= DATE_TRUNC('month', NOW())
WHERE pc.user_id = auth.uid()
GROUP BY pc.provider_id, pc.monthly_budget;
```

### View Recent Errors
```sql
SELECT timestamp, message, metadata
FROM function_logs
WHERE user_id = auth.uid()
  AND log_level = 'error'
ORDER BY timestamp DESC
LIMIT 10;
```

---

## 🔍 Error Messages Users Will See

| Scenario | Error Message | HTTP Status |
|----------|--------------|-------------|
| No API key connected | "No active openai connection found. Please connect your API key in Settings." | 404 |
| Monthly budget exceeded | "Monthly budget limit exceeded. Please increase your budget or wait until next month." | 429 |
| Daily limit reached | "Daily request limit exceeded. Please try again tomorrow." | 429 |
| All retries failed | "Failed to get response from openai. Please try again later." | 502 |
| Unexpected error | "Internal server error. Please try again later." | 500 |

---

## 🔄 Retry Behavior

- **Max retries**: 2 attempts
- **Delay**: 1s, then 2s (exponential backoff)
- **Retries on**: Server errors (5xx), network failures
- **Does NOT retry**: Client errors (4xx) like invalid API keys

---

## 💵 Cost Estimation (per 1M tokens)

| Provider/Model | Input | Output |
|---------------|-------|--------|
| GPT-4o | $2.50 | $10.00 |
| GPT-4 | $30.00 | $60.00 |
| Claude 3 Opus | $15.00 | $75.00 |
| Claude 3 Sonnet | $3.00 | $15.00 |
| Claude 3 Haiku | $0.25 | $1.25 |
| Gemini Pro | $0.50 | $1.50 |

**Example**: 1000 input + 500 output tokens with GPT-4o = ~$0.0075

---

## 🛡️ Security Guarantees

✅ API keys encrypted with AES-256-GCM  
✅ Keys never exposed to browser  
✅ JWT authentication required for all requests  
✅ Row Level Security enforces user isolation  
✅ Budget limits enforced at database level (can't be bypassed)  
✅ Rate limits checked before API calls  

---

## 📈 What Gets Logged

Every request logs to `function_logs` table:
- ✅ Success/failure status
- ✅ Response time (ms)
- ✅ Token counts (input/output)
- ✅ Cost estimate ($)
- ✅ Retry attempts
- ✅ Error messages

**Auto-cleanup**: Logs deleted after 30 days

---

## ⚡ Performance Impact

- Budget check: ~50ms (one database query)
- Rate limit check: ~30ms (one count query)
- Logging: Async, doesn't block response
- Retry delay: Only on failures (1-2s)

**Typical overhead**: <100ms per request

---

## 🎯 Recommended Starting Limits

For testing/development:
```sql
monthly_budget = 10.00      -- $10/month
daily_request_limit = 50    -- 50 requests/day
```

For production (adjust based on plan):
```sql
monthly_budget = 100.00     -- $100/month
daily_request_limit = 500   -- 500 requests/day
```

For unlimited (not recommended):
```sql
monthly_budget = NULL
daily_request_limit = NULL
```

---

## 🔧 Troubleshooting

### "Budget limit exceeded" but I just set it
- Budget checks use current month's spending
- If you already spent money this month, that counts toward the limit
- Solution: Wait until next month or increase budget

### "Daily request limit exceeded" too early
- Check if other users share the same connection
- Each connection has its own limit
- Solution: Create separate connections per user or increase limit

### Retries not working
- Check `function_logs` for retry attempts
- Retries only happen on 5xx errors, not 4xx
- Invalid API keys (401) won't retry - that's correct behavior

### Can't see logs
- Make sure RLS policies are applied (run SQL migration)
- Logs are user-specific - you only see your own
- Check `function_logs` table directly in Table Editor

---

## 📞 Support Checklist

Before contacting support, gather:
1. User ID (from auth.users)
2. Connection ID (from provider_connections)
3. Timestamp of failed request
4. Error message received
5. Check `function_logs` for related entries

Query to get recent errors:
```sql
SELECT * FROM function_logs
WHERE user_id = 'YOUR_USER_ID'
  AND timestamp >= NOW() - INTERVAL '1 hour'
ORDER BY timestamp DESC;
```
