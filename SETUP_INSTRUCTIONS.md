# 🎯 Supabase Setup - Step by Step

## ✅ I've Prepared Everything For You

The browser should have opened with your Supabase SQL Editor. If not, go to:
**https://supabase.com/dashboard/project/cxzmefpquubjnywkcfgw/editor/sql**

---

## 📋 Instructions (30 seconds)

### Step 1: Paste & Run SQL
1. In the SQL Editor, you'll see a large text area
2. **Paste** the SQL (it's already copied to your clipboard - just press `Cmd+V`)
3. Click the **"Run"** button or press `Cmd+Enter`
4. Wait for it to complete (should take 2-3 seconds)

**Expected Output:**
```
✅ Database schema created
✅ Tables: profiles, projects, app_flows, image_to_code
✅ RLS policies enabled for all tables
✅ Storage buckets: images, exports
✅ Storage policies configured
✅ User profile trigger active
```

### Step 2: Verify Buckets Were Created
1. Click **"Storage"** in the left sidebar
2. You should see two buckets:
   - ✅ `images` (public)
   - ✅ `exports` (public)

If you don't see them, they were created by the SQL but might need a page refresh.

### Step 3: Run Verification
Back in your terminal, run:
```bash
npm run verify-supabase
```

You should see:
```
✅ PASS     AUTH
✅ PASS     TABLES
✅ PASS     STORAGE
✅ PASS     RLS
✅ PASS     REALTIME

Overall: 5/5 checks passed
🎉 All systems operational!
```

---

## 🎉 That's It!

Your Supabase backend is now fully configured and ready to use!

### What This Did:
- ✅ Created 4 database tables with proper relationships
- ✅ Set up Row Level Security (users only see their own data)
- ✅ Created 2 storage buckets for file uploads
- ✅ Configured storage policies for secure file access
- ✅ Set up automatic user profile creation on signup
- ✅ Added performance indexes for fast queries

### Next Steps:
1. Start your dev server: `npm run dev`
2. Sign up with an email/password
3. Create a screenshot slide
4. Watch it auto-save to Supabase!

---

## 🐛 Troubleshooting

### If SQL fails with errors:
- Make sure you're in the correct project (cxzmefpquubjnywkcfgw)
- Check that you have admin permissions
- Try running the SQL in smaller chunks (tables first, then policies)

### If verification fails:
- Wait 30 seconds and try again (policy propagation delay)
- Refresh the Supabase dashboard
- Check that `.env.local` has the correct anon key

### If buckets don't appear:
- Refresh the Storage page
- The SQL creates them automatically, but UI might need refresh

---

## 📚 What Was Executed

The SQL file (`supabase/complete-setup.sql`) includes:

**Database Tables:**
- `profiles` - User profiles (auto-created on signup)
- `projects` - Screenshot studio configurations
- `app_flows` - App flow builder data
- `image_to_code` - Image-to-code conversion records

**Storage Buckets:**
- `images` - For uploaded screenshots
- `exports` - For exported files

**Security:**
- Row Level Security on all tables
- Storage policies restricting access to user's own files
- Automatic profile creation trigger

**Performance:**
- Indexes on user_id columns
- Optimized JSONB storage for complex data

---

**Ready to test?** Run `npm run dev` and start building! 🚀
