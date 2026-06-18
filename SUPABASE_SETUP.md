# Supabase Integration Guide

## Overview
Your UX:UI Studio project is now integrated with Supabase backend at `https://cxzmefpquubjnywkcfgw.supabase.co`.

## Quick Setup

### 1. Get Your Supabase API Key

1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/cxzmefpquubjnywkcfgw
2. Navigate to **Settings** > **API**
3. Copy the **anon/public** key
4. Update `.env.local` file:

```env
VITE_SUPABASE_URL=https://cxzmefpquubjnywkcfgw.supabase.co
VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here
```

### 2. Set Up Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/schema.sql`
3. Paste and run the SQL script
4. This will create all necessary tables with Row Level Security (RLS) policies

### 3. Create Storage Buckets

In your Supabase dashboard, go to **Storage** and create these buckets:

#### Images Bucket
- Name: `images`
- Public: Yes (for uploaded design images)
- RLS Policy: Allow authenticated users to upload/download their own files

#### Exports Bucket
- Name: `exports`
- Public: No (for private exports)
- RLS Policy: Allow authenticated users to manage their own exports

### 4. Enable Authentication

1. Go to **Authentication** > **Providers**
2. Enable **Email** provider
3. Configure email templates if desired
4. Optionally enable social providers (Google, GitHub, etc.)

## Features Available

### Authentication
Use the `useAuth` hook for authentication:

```typescript
import { useAuth } from './services/supabase';

function MyComponent() {
  const { user, loading, signIn, signUp, signOut } = useAuth();
  
  // Use auth methods
}
```

### Database Operations

#### Projects
```typescript
import { projectService } from './services/supabase';

// Create project
const project = await projectService.create({
  user_id: user.id,
  name: 'My Project',
  description: 'Project description'
});

// Get all projects
const projects = await projectService.getAll();

// Update project
await projectService.update(projectId, { name: 'Updated Name' });

// Delete project
await projectService.delete(projectId);
```

#### App Flows
```typescript
import { appFlowService } from './services/supabase';

// Create flow
const flow = await appFlowService.create({
  user_id: user.id,
  flow_type: 'mobile',
  depth: 3,
  features: ['login', 'dashboard'],
  screens: []
});

// Get user's flows
const flows = await appFlowService.getByUserId(user.id);
```

#### Image to Code
```typescript
import { imageToCodeService } from './services/supabase';

// Save generated code
const record = await imageToCodeService.create({
  user_id: user.id,
  image_url: 'https://...',
  framework: 'react',
  generated_code: '...',
  assumptions: [],
  warnings: []
});
```

### File Storage
```typescript
import { storageService } from './services/supabase';

// Upload file
await storageService.uploadFile('images', 'user-id/file.png', file);

// Get public URL
const url = storageService.getPublicUrl('images', 'user-id/file.png');

// Download file
const blob = await storageService.downloadFile('images', 'user-id/file.png');

// Delete file
await storageService.deleteFile('images', 'user-id/file.png');
```

## Security

### Row Level Security (RLS)
All tables have RLS enabled by default. Users can only access their own data. The schema includes:
- Profiles: Users can view/update their own profile
- Projects: Full CRUD for user's own projects
- App Flows: Full CRUD for user's own flows
- Image to Code: Full CRUD for user's own records

### Environment Variables
Never commit `.env.local` to version control. The `.gitignore` file already excludes it.

## Next Steps

1. **Update .env.local** with your actual anon key
2. **Run the SQL schema** in Supabase SQL Editor
3. **Create storage buckets** in Supabase dashboard
4. **Test authentication** by creating a login/signup component
5. **Integrate database operations** into your existing features

## Troubleshooting

### "Supabase environment variables are not configured"
Make sure you've set both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` and restarted your dev server.

### "relation does not exist"
Run the SQL schema in Supabase SQL Editor to create all tables.

### "permission denied" errors
Check that RLS policies are correctly set up in the SQL schema.

### Files not uploading
Ensure storage buckets are created and have appropriate RLS policies.

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Supabase Storage Guide](https://supabase.com/docs/guides/storage)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
