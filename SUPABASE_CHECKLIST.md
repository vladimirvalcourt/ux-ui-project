# Supabase Setup Checklist

Use this checklist to complete your Supabase integration.

## ✅ Code Integration (Complete)

- [x] Supabase client installed (`@supabase/supabase-js`)
- [x] Client configuration created (`src/lib/supabase.ts`)
- [x] Authentication hook created (`src/hooks/useAuth.ts`)
- [x] Database types defined (`src/types/database.ts`)
- [x] Database services created (`src/services/supabase/database.ts`)
- [x] Storage service created (`src/services/supabase/storage.ts`)
- [x] Environment file created (`.env.local`)
- [x] Documentation written

## 🔧 Configuration Required (Your Action Items)

### Step 1: Get Your API Key
- [ ] Go to https://supabase.com/dashboard/project/cxzmefpquubjnywkcfgw
- [ ] Navigate to **Settings** → **API**
- [ ] Copy the **anon/public** key (starts with `eyJ...`)
- [ ] Open `.env.local` file
- [ ] Replace `your_anon_key_here` with your actual key
- [ ] Save the file

**Example:**
```env
VITE_SUPABASE_URL=https://cxzmefpquubjnywkcfgw.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 2: Run Database Schema
- [ ] In Supabase dashboard, go to **SQL Editor**
- [ ] Click **New Query**
- [ ] Open `supabase/schema.sql` from your project
- [ ] Copy all the SQL code
- [ ] Paste into SQL Editor
- [ ] Click **Run** (or press Cmd/Ctrl + Enter)
- [ ] Wait for success message
- [ ] Verify by going to **Table Editor** - you should see:
  - [ ] profiles
  - [ ] projects
  - [ ] app_flows
  - [ ] image_to_code

### Step 3: Create Storage Buckets

#### Images Bucket
- [ ] Go to **Storage** in Supabase dashboard
- [ ] Click **New Bucket**
- [ ] Name: `images`
- [ ] Public: ✓ Yes (check the box)
- [ ] Click **Create bucket**

#### Exports Bucket
- [ ] Click **New Bucket** again
- [ ] Name: `exports`
- [ ] Public: ✗ No (leave unchecked)
- [ ] Click **Create bucket**

### Step 4: Configure Authentication
- [ ] Go to **Authentication** → **Providers**
- [ ] Ensure **Email** provider is enabled
- [ ] (Optional) Enable social providers:
  - [ ] Google
  - [ ] GitHub
  - [ ] Apple
- [ ] Configure email templates (optional):
  - [ ] Go to **Authentication** → **Email Templates**
  - [ ] Customize confirmation email
  - [ ] Customize password reset email

### Step 5: Test the Integration
- [ ] Start development server: `npm run dev`
- [ ] Import AuthExample component temporarily:
  ```typescript
  import { AuthExample } from './components/examples/AuthExample';
  
  function App() {
    return <AuthExample />;
  }
  ```
- [ ] Try signing up with a test email
- [ ] Check if user appears in Supabase **Authentication** → **Users**
- [ ] Check if profile was created in **Table Editor** → **profiles**
- [ ] Try signing out and back in
- [ ] Remove AuthExample when done testing

## 🎯 Integration Tasks (Future)

Once basic setup is complete, integrate Supabase into your features:

### App Flow Builder
- [ ] Add "Save to Cloud" button
- [ ] Load saved flows on mount
- [ ] Auto-save drafts periodically
- [ ] Show list of saved flows

### Image to Code
- [ ] Upload images to storage before analysis
- [ ] Save generated code to database
- [ ] Show history of conversions
- [ ] Allow re-generating from saved images

### Screenshot Studio
- [ ] Save screenshot configurations
- [ ] Export to cloud storage
- [ ] Share via public URL
- [ ] Gallery of saved screenshots

### Improve Mode
- [ ] Save design critiques
- [ ] Track improvement history
- [ ] Store before/after comparisons

## 🔒 Security Verification

- [ ] RLS policies are active (check in SQL Editor)
- [ ] Users can only see their own data
- [ ] `.env.local` is in `.gitignore`
- [ ] Never commit API keys to Git
- [ ] Test with multiple user accounts

## 📊 Monitoring Setup

- [ ] Check **Project Settings** → **Usage** regularly
- [ ] Monitor database size
- [ ] Monitor storage usage
- [ ] Set up alerts for high usage
- [ ] Review authentication logs

## 🐛 Troubleshooting

If something doesn't work:

### "Supabase environment variables are not configured"
- [ ] Check `.env.local` exists
- [ ] Verify both variables are set
- [ ] Restart dev server (`npm run dev`)

### "relation does not exist" or table errors
- [ ] Re-run the SQL schema
- [ ] Check tables exist in Table Editor
- [ ] Verify table names match exactly

### "permission denied" errors
- [ ] Check RLS policies in SQL Editor
- [ ] Verify you're authenticated
- [ ] Check user_id matches current user

### Files won't upload
- [ ] Verify buckets exist
- [ ] Check bucket permissions (public/private)
- [ ] Verify file size limits

### Authentication not working
- [ ] Check Email provider is enabled
- [ ] Verify API key is correct
- [ ] Check browser console for errors
- [ ] Try incognito mode

## 📚 Resources

- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) - Detailed setup guide
- [SUPABASE_QUICK_REFERENCE.md](./SUPABASE_QUICK_REFERENCE.md) - Code examples
- [SUPABASE_ARCHITECTURE.md](./SUPABASE_ARCHITECTURE.md) - System architecture
- [Official Docs](https://supabase.com/docs) - Complete documentation

## ✨ Done!

When all items above are checked:
- [ ] Your backend is fully configured
- [ ] Authentication is working
- [ ] Database is ready
- [ ] Storage is configured
- [ ] You can start integrating features

**Estimated Time**: 15-30 minutes

---

**Questions?** Check the documentation files or visit https://supabase.com/docs
