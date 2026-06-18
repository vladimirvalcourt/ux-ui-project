# Supabase Backend Setup - Action Required

## ⚠️ Current Status

✅ **Code Integration**: Complete - All features wired to Supabase  
⚠️ **Database Setup**: Requires manual setup in Supabase Dashboard  
⚠️ **Storage Buckets**: Need to be created  

## 🎯 Next Steps to Complete Setup

### Step 1: Apply Database Schema

1. Go to [Supabase Dashboard](https://supabase.com/dashboard/project/cxzmefpquubjnywkcfgw)
2. Navigate to **SQL Editor** (left sidebar)
3. Click **"New Query"**
4. Copy and paste the contents of `/supabase/schema.sql` from this project
5. Click **"Run"** or press `Cmd/Ctrl + Enter`
6. You should see success messages for each table creation

**Expected Output:**
```
✅ CREATE EXTENSION
✅ CREATE TABLE (profiles)
✅ CREATE TABLE (projects)
✅ CREATE TABLE (app_flows)
✅ CREATE TABLE (image_to_code)
✅ CREATE INDEX (multiple)
✅ ALTER TABLE (RLS enabled)
✅ CREATE POLICY (multiple policies)
✅ CREATE FUNCTION
✅ CREATE TRIGGER
```

### Step 2: Create Storage Buckets

1. In Supabase Dashboard, go to **Storage** (left sidebar)
2. Click **"New Bucket"**

**Create "images" bucket:**
- Name: `images`
- Public: ✅ Yes (toggle on)
- Click **"Create bucket"**

**Create "exports" bucket:**
- Name: `exports`
- Public: ✅ Yes (toggle on)
- Click **"Create bucket"**

### Step 3: Configure Storage Policies

After creating buckets, you need to add RLS policies for storage:

1. Go to **Storage** → Click on `images` bucket
2. Click **"Policies"** tab
3. Click **"New Policy"** → **"For full customization"**
4. Add this policy:

**Policy Name**: `Users can upload their own images`
```sql
CREATE POLICY "Users can upload their own images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can view their own images"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

5. Repeat for `exports` bucket (replace `images` with `exports`)

### Step 4: Verify Setup

Run the verification script:

```bash
npm run verify-supabase
```

**Expected Result:**
```
✅ PASS     AUTH
✅ PASS     TABLES
✅ PASS     STORAGE
✅ PASS     RLS
✅ PASS     REALTIME

Overall: 5/5 checks passed
🎉 All systems operational!
```

## 🔍 Troubleshooting

### "Invalid API key" Error

If you see this error after applying the schema:

1. **Check the anon key is correct:**
   - Go to Supabase Dashboard → Settings → API
   - Copy the `anon public` key
   - Update `.env.local` with the correct key
   - Restart your dev server: `npm run dev`

2. **Verify the key format:**
   ```bash
   # Should start with eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
   echo $VITE_SUPABASE_ANON_KEY
   ```

### Tables Not Found

If tables don't exist after running schema.sql:

1. Check SQL Editor for error messages
2. Make sure you're connected to the correct project
3. Try running the schema in smaller chunks (table by table)
4. Check that the `uuid-ossp` extension is enabled

### Storage Buckets Not Accessible

If buckets show as inaccessible:

1. Verify bucket names are exactly `images` and `exports` (lowercase)
2. Ensure buckets are set to **Public**
3. Check that storage policies are applied
4. Wait 30 seconds and retry (policy propagation delay)

### Real-time Not Working

If real-time subscription fails:

1. Go to Supabase Dashboard → Settings → Realtime
2. Ensure Realtime is **Enabled**
3. Check that the tables you want to monitor are listed under "Realtime-enabled tables"
4. Add tables if needed: Click **"Enable Realtime"** next to each table

## 📋 Quick Checklist

Before testing the app:

- [ ] Schema applied in SQL Editor
- [ ] `images` bucket created (public)
- [ ] `exports` bucket created (public)
- [ ] Storage policies configured
- [ ] Verification script passes (5/5 checks)
- [ ] Dev server restarted after .env changes

## 🧪 Testing the Integration

Once setup is complete:

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Test Authentication:**
   - Sign up with email/password
   - Verify profile is created in `profiles` table
   - Check browser console for auth logs

3. **Test Screenshot Studio:**
   - Create a new slide
   - Wait 2 seconds (auto-save trigger)
   - Check browser console: "Auto-saved to Supabase"
   - Refresh page - data should persist

4. **Test App Flow Builder:**
   - Generate a flow
   - Check console: "Flow saved to Supabase"
   - Reload and load saved flows

5. **Test Image-to-Code:**
   - Upload an image
   - Check console: "Image uploaded to Supabase"
   - Verify image appears in Storage → images bucket
   - Generate code and check it saves to `image_to_code` table

## 🎨 What's Been Wired

### Auto-Save Features
- ✅ Screenshot Studio (2-second debounce)
- ✅ App Flow Builder (on generation)
- ✅ Image-to-Code (after analysis)

### Manual Save/Load
- ✅ `saveScreenshotProject()` - Save current project
- ✅ `loadScreenshotProjects()` - Load all projects
- ✅ `loadProjectById(id)` - Load specific project
- ✅ `loadSavedFlows()` - Load flow history
- ✅ `loadImageToCodeHistory()` - Load code history

### File Operations
- ✅ `uploadImage(file, userId)` - Upload screenshots
- ✅ `uploadExport(file, userId)` - Upload exports
- ✅ Automatic public URL generation

### Real-time Sync
- ✅ `useRealtimeSync(table, userId)` - Generic hook
- ✅ `useRecordSync(table, recordId)` - Specific record
- ✅ Event-driven updates via CustomEvents

## 📊 Database Schema Overview

```
profiles
├── id (UUID, PK, references auth.users)
├── email (TEXT)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

projects
├── id (UUID, PK)
├── user_id (UUID, FK → auth.users)
├── name (TEXT)
├── description (TEXT)
├── data (JSONB) ← Full screenshot config
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

app_flows
├── id (UUID, PK)
├── user_id (UUID, FK → auth.users)
├── project_id (UUID, FK → projects, nullable)
├── flow_type (TEXT)
├── depth (INTEGER)
├── features (TEXT[])
├── screens (JSONB) ← Flow screen data
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

image_to_code
├── id (UUID, PK)
├── user_id (UUID, FK → auth.users)
├── image_url (TEXT) ← Supabase Storage URL
├── framework (TEXT)
├── generated_code (TEXT)
├── assumptions (TEXT[])
├── warnings (TEXT[])
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

## 🚀 Ready to Deploy?

Once everything is working locally:

1. **Production Environment Variables:**
   - Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your hosting platform
   - Never commit `.env.local` to git (already in `.gitignore`)

2. **Database Migrations:**
   - The schema.sql file serves as your migration
   - For production, consider using Supabase migrations feature

3. **Security Audit:**
   - Review RLS policies in Supabase Dashboard
   - Test that users cannot access other users' data
   - Verify storage policies prevent unauthorized uploads

4. **Monitoring:**
   - Enable Supabase logs for debugging
   - Monitor database usage and performance
   - Set up alerts for errors

---

**Need Help?**
- Check [SUPABASE_INTEGRATION_COMPLETE.md](./SUPABASE_INTEGRATION_COMPLETE.md) for detailed documentation
- Review error logs in browser console
- Check Supabase Dashboard → Logs for server-side errors
