# Supabase Quick Reference

## Authentication

### Sign Up
```typescript
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'securepassword'
});
```

### Sign In
```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'securepassword'
});
```

### Sign Out
```typescript
await supabase.auth.signOut();
```

### Get Current User
```typescript
const { data: { user } } = await supabase.auth.getUser();
```

### Listen to Auth Changes
```typescript
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth event:', event);
  console.log('Session:', session);
});
```

## Database Operations

### Insert
```typescript
const { data, error } = await supabase
  .from('projects')
  .insert([{ name: 'My Project', user_id: userId }])
  .select()
  .single();
```

### Select All
```typescript
const { data, error } = await supabase
  .from('projects')
  .select('*')
  .order('created_at', { ascending: false });
```

### Select with Filter
```typescript
const { data, error } = await supabase
  .from('projects')
  .select('*')
  .eq('user_id', userId);
```

### Update
```typescript
const { data, error } = await supabase
  .from('projects')
  .update({ name: 'Updated Name' })
  .eq('id', projectId)
  .select()
  .single();
```

### Delete
```typescript
const { error } = await supabase
  .from('projects')
  .delete()
  .eq('id', projectId);
```

### Upsert (Insert or Update)
```typescript
const { data, error } = await supabase
  .from('projects')
  .upsert({ id: projectId, name: 'Project', user_id: userId })
  .select()
  .single();
```

## Storage Operations

### Upload File
```typescript
const { data, error } = await supabase.storage
  .from('images')
  .upload('user-id/file.png', file);
```

### Get Public URL
```typescript
const { data } = supabase.storage
  .from('images')
  .getPublicUrl('user-id/file.png');
  
console.log(data.publicUrl);
```

### Download File
```typescript
const { data, error } = await supabase.storage
  .from('images')
  .download('user-id/file.png');
```

### Delete File
```typescript
const { error } = await supabase.storage
  .from('images')
  .remove(['user-id/file.png']);
```

### List Files
```typescript
const { data, error } = await supabase.storage
  .from('images')
  .list('user-id/');
```

## Real-time Subscriptions

### Subscribe to Table Changes
```typescript
const channel = supabase
  .channel('public:projects')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'projects',
      filter: `user_id=eq.${userId}`
    },
    (payload) => {
      console.log('Change received!', payload);
    }
  )
  .subscribe();
```

### Unsubscribe
```typescript
supabase.removeChannel(channel);
```

## Common Patterns

### Check if User is Authenticated
```typescript
const { data: { session } } = await supabase.auth.getSession();
if (!session) {
  // Redirect to login
}
```

### Get User Profile
```typescript
const { data: profile } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userId)
  .single();
```

### Create Record with Current User
```typescript
const { data: { user } } = await supabase.auth.getUser();

const { data, error } = await supabase
  .from('projects')
  .insert([{ 
    name: 'My Project',
    user_id: user?.id 
  }])
  .select()
  .single();
```

### Batch Operations
```typescript
// Insert multiple records
const { data, error } = await supabase
  .from('app_flows')
  .insert([
    { user_id: userId, flow_type: 'mobile', depth: 1 },
    { user_id: userId, flow_type: 'web', depth: 2 }
  ])
  .select();
```

## Error Handling

### Basic Error Handling
```typescript
try {
  const { data, error } = await supabase
    .from('projects')
    .select('*');
    
  if (error) throw error;
  
  return data;
} catch (err) {
  console.error('Error:', err.message);
}
```

### Type-Safe Error Handling
```typescript
const { data, error } = await supabase
  .from('projects')
  .select('*');

if (error) {
  switch (error.code) {
    case 'PGRST116':
      console.error('No rows found');
      break;
    case '23505':
      console.error('Duplicate entry');
      break;
    default:
      console.error('Database error:', error.message);
  }
}
```

## Tips

1. **Always handle errors** - Supabase operations can fail due to network issues, permissions, etc.
2. **Use RLS policies** - Row Level Security ensures users only access their own data
3. **Cache responses** - Consider using React Query or SWR for better performance
4. **Use environment variables** - Never hardcode Supabase credentials
5. **Test in Supabase Dashboard** - Use the SQL Editor and API playground for testing queries
