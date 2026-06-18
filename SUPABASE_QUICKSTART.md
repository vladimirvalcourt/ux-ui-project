# 🚀 Quick Start - Supabase Backend Setup

## TL;DR - 3 Steps to Go Live

### Step 1: Apply Database Schema (2 min)
```bash
# Open Supabase Dashboard
open https://supabase.com/dashboard/project/cxzmefpquubjnywkcfgw/editor/sql

# Copy entire contents of /supabase/schema.sql
# Paste into SQL Editor → Click "Run"
```

### Step 2: Create Storage Buckets (1 min)
```bash
# In Supabase Dashboard → Storage
# Create two public buckets:
- images  (public: yes)
- exports (public: yes)
```

### Step 3: Verify (30 sec)
```bash
npm run verify-supabase
# Should show: ✅ 5/5 checks passed
```

**Done!** Your app is now fully connected to Supabase. 🎉

---

## What Just Happened?

✅ All your data now syncs to the cloud  
✅ Auto-save enabled for Screenshot Studio  
✅ App flows persist across sessions  
✅ Images upload to secure storage  
✅ Real-time collaboration ready  

---

## Test It Out

```bash
# Start dev server
npm run dev

# Open browser and:
1. Sign up with email/password
2. Create a screenshot slide
3. Wait 2 seconds (auto-save)
4. Check console: "Auto-saved to Supabase" ✅
5. Refresh page - data persists! ✅
```

---

## Need More Details?

- **Complete Guide**: [SUPABASE_INTEGRATION_COMPLETE.md](./SUPABASE_INTEGRATION_COMPLETE.md)
- **Setup Instructions**: [SUPABASE_SETUP_REQUIRED.md](./SUPABASE_SETUP_REQUIRED.md)
- **Full Summary**: [SUPABASE_BACKEND_SUMMARY.md](./SUPABASE_BACKEND_SUMMARY.md)

---

## Troubleshooting

**"Invalid API key"** → Check `.env.local` has correct anon key  
**"Table not found"** → Run schema.sql in SQL Editor  
**"Bucket not accessible"** → Create buckets in Storage section  
**Verification fails** → See SUPABASE_SETUP_REQUIRED.md for fixes  

---

**Questions?** Check the detailed docs above or review browser console logs.
