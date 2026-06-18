# Provider Connections Setup Guide

This guide walks you through deploying the missing database tables required for AI features (API key management, usage tracking).

## Prerequisites

1. **Supabase CLI installed**: `npm install -g supabase`
2. **Logged in to Supabase**: `supabase login`
3. **Project linked**: `supabase link --project-ref YOUR_PROJECT_REF`

---

## Quick Start (Recommended)

### Option 1: Run Complete Setup Script

```bash
# Navigate to supabase directory
cd supabase

# Run the complete setup script in Supabase SQL Editor
# Copy the entire content of complete-setup.sql and paste it into:
# https://app.supabase.com/project/YOUR_PROJECT/sql
```

### Option 2: Deploy via Migration (Production)

```bash
# Apply all pending migrations
supabase db push

# Verify tables were created
supabase db diff --schema public
```

---

## Manual Deployment Steps

If you prefer to run SQL manually in the Supabase Dashboard:

### Step 1: Open SQL Editor

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Navigate to **SQL Editor** (left sidebar)
4. Click **New Query**

### Step 2: Run Provider Tables Migration

Copy and paste the entire content of:
```
supabase/migrations/20260612024252_create_provider_tables.sql
```

Click **Run** (or press Cmd/Ctrl + Enter)

### Step 3: Verify Tables Created

Run this verification query:

```sql
-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'provider_definitions',
  'provider_connections', 
  'provider_credentials',
  'usage_events'
)
ORDER BY table_name;
```

Expected output:
```
table_name
---------------------
provider_connections
provider_credentials
provider_definitions
usage_events
```

### Step 4: Verify Seed Data

```sql
-- Check provider definitions
SELECT id, display_name, is_active 
FROM public.provider_definitions;
```

Expected output:
```
id         | display_name | is_active
-----------|--------------|----------
openai     | OpenAI       | true
anthropic  | Anthropic    | true
google     | Google AI    | true
```

### Step 5: Verify RLS Policies

```sql
-- Check RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename LIKE 'provider_%';
```

All tables should show `rowsecurity = true`.

---

## Deploy Edge Functions

After database tables are created, deploy the edge functions:

```bash
# Deploy all edge functions
supabase functions deploy ai-proxy
supabase functions deploy validate-api-key
supabase functions deploy oauth-init
supabase functions deploy oauth-callback
supabase functions deploy refresh-token
supabase functions deploy revoke-connection
supabase functions deploy test-connection

# Or deploy all at once (if using deploy script)
chmod +x deploy-edge-functions.sh
./deploy-edge-functions.sh
```

---

## Test API Key Connection Flow

### 1. Connect an API Key

In the app:
1. Go to **Settings → Integrations**
2. Enter your OpenAI/Anthropic/Google API key
3. Click **Connect**
4. Should see "Connected successfully!" message

### 2. Verify Database Records

```sql
-- Check connection was created
SELECT pc.id, pc.provider_id, pc.status, pd.display_name
FROM public.provider_connections pc
JOIN public.provider_definitions pd ON pc.provider_id = pd.id
WHERE pc.user_id = auth.uid();

-- Check credential was stored (encrypted)
SELECT pc.id, prc.credential_type, LENGTH(prc.encrypted_value) as encrypted_length
FROM public.provider_connections pc
JOIN public.provider_credentials prc ON pc.id = prc.connection_id
WHERE pc.user_id = auth.uid();
```

### 3. Test AI Chat

1. Switch to **AI Chat** mode
2. Type a message: "What's the best practice for button spacing?"
3. Should receive AI response within 2-5 seconds

### 4. Check Usage Tracking

```sql
-- View recent usage events
SELECT 
  ue.timestamp,
  ue.provider_id,
  ue.model,
  ue.tokens_input,
  ue.tokens_output,
  ue.status
FROM public.usage_events ue
WHERE ue.user_id = auth.uid()
ORDER BY ue.timestamp DESC
LIMIT 10;
```

---

## Troubleshooting

### Error: "relation 'provider_connections' does not exist"

**Cause**: Migration not applied  
**Fix**: Run the migration SQL again in Supabase SQL Editor

### Error: "No active connection found"

**Cause**: No API key connected yet  
**Fix**: Go to Settings → Integrations and connect your API key

### Error: "permission denied for table provider_connections"

**Cause**: RLS policy issue or not authenticated  
**Fix**: 
1. Ensure you're logged in to the app
2. Verify RLS policies are enabled:
   ```sql
   ALTER TABLE public.provider_connections ENABLE ROW LEVEL SECURITY;
   ```

### Edge Function Returns 500 Error

**Cause**: Missing environment variables or database connection issue  
**Fix**:
1. Check Supabase logs: `supabase functions serve --debug`
2. Verify `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set
3. Ensure database tables exist

---

## Security Notes

✅ **API keys are encrypted** using AES-256-GCM before storage  
✅ **Keys never exposed to browser** — decrypted server-side only  
✅ **RLS policies** ensure users can only access their own data  
✅ **Service role key** used only in edge functions (never in frontend)  
✅ **Audit trail** via `usage_events` table tracks all API calls  

---

## Next Steps

After setup is complete:

1. ✅ Test Image to Code generation
2. ✅ Test AI Chat conversations
3. ✅ Monitor usage in Supabase dashboard
4. ⚠️ Set up billing alerts with AI providers (OpenAI/Anthropic/Google)
5. ⚠️ Configure rate limiting if needed (add to edge functions)

---

## Support

For issues:
- Check Supabase logs: Dashboard → Logs → Edge Functions
- Review edge function code: `supabase/functions/ai-proxy/index.ts`
- Verify database schema: Dashboard → Table Editor
