# Supabase Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     UX:UI Studio App                         │
│                   (React + TypeScript)                       │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   App Flow   │  │ Image to     │  │ Screenshot   │       │
│  │   Builder    │  │ Code         │  │ Studio       │       │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘       │
│         │                 │                  │                │
│         └─────────────────┼──────────────────┘                │
│                           │                                   │
│                  ┌────────▼────────┐                          │
│                  │  Zustand Store  │                          │
│                  └────────┬────────┘                          │
│                           │                                   │
│         ┌─────────────────┼──────────────────┐               │
│         │                 │                  │               │
│  ┌──────▼───────┐  ┌──────▼───────┐  ┌──────▼───────┐       │
│  │ Auth Hook    │  │ Database     │  │ Storage      │       │
│  │ useAuth()    │  │ Services     │  │ Service      │       │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘       │
│         │                 │                  │                │
│         └─────────────────┼──────────────────┘                │
│                           │                                   │
│                  ┌────────▼────────┐                          │
│                  │  Supabase Client │                         │
│                  │  @supabase/     │                          │
│                  │  supabase-js    │                          │
│                  └────────┬────────┘                          │
└───────────────────────────┼──────────────────────────────────┘
                            │ HTTPS
                            │
┌───────────────────────────▼──────────────────────────────────┐
│                    Supabase Backend                           │
│              https://cxzmefpquubjnywkcfgw.supabase.co        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Auth        │  │  PostgreSQL  │  │  Storage     │       │
│  │  Service     │  │  Database    │  │  (S3)        │       │
│  │              │  │              │  │              │       │
│  │ • Email      │  │ • profiles   │  │ • images     │       │
│  │ • OAuth      │  │ • projects   │  │ • exports    │       │
│  │ • Sessions   │  │ • app_flows  │  │              │       │
│  │ • JWT        │  │ • image_to_  │  │              │       │
│  │              │  │   code       │  │              │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│         │                 │                  │                │
│         │          ┌──────▼───────┐         │                │
│         │          │ Row Level    │         │                │
│         │          │ Security     │         │                │
│         │          │ (RLS)        │         │                │
│         │          └──────────────┘         │                │
└─────────┼──────────────────┼────────────────┼────────────────┘
          │                  │                │
          └──────────────────┴────────────────┘
                     All data isolated per user
```

## Data Flow Examples

### Authentication Flow
```
User Input → useAuth() → Supabase Auth → JWT Token → Session State
                                    ↓
                              Auto-create Profile
                                    ↓
                              profiles table
```

### Save Project Flow
```
User Action → projectService.create() → Supabase Client
                                          ↓
                                    RLS Policy Check
                                          ↓
                                    Insert into projects
                                          ↓
                                    Return created record
```

### Upload Image Flow
```
File Select → storageService.uploadFile() → Supabase Storage
                                               ↓
                                         Upload to bucket
                                               ↓
                                         Return file path
                                               ↓
                                    Generate public URL
```

## Security Model

```
┌────────────────────────────────────────┐
│         User Authentication            │
│         (Email/Password)               │
└──────────────┬─────────────────────────┘
               │
               ▼
┌────────────────────────────────────────┐
│         JWT Session Token              │
│         (Stored in browser)            │
└──────────────┬─────────────────────────┘
               │
               ▼
┌────────────────────────────────────────┐
│     Row Level Security Policies        │
│                                        │
│  auth.uid() = user_id                  │
│  (Users see only their own data)       │
└──────────────┬─────────────────────────┘
               │
               ▼
┌────────────────────────────────────────┐
│         Database Operations            │
│         (Filtered by user_id)          │
└────────────────────────────────────────┘
```

## Feature Integration Points

### App Flow Builder
```typescript
// Current: In-memory state
const [flows, setFlows] = useState([]);

// With Supabase: Persistent storage
const flows = await appFlowService.getByUserId(user.id);
await appFlowService.create({ user_id: user.id, ...flowData });
```

### Image to Code
```typescript
// Current: Local storage only
localStorage.setItem('generatedCode', code);

// With Supabase: Cloud storage
await storageService.uploadFile('images', path, imageFile);
await imageToCodeService.create({ 
  user_id: user.id, 
  image_url: url,
  generated_code: code 
});
```

### Screenshot Studio
```typescript
// Current: Download immediately
downloadScreenshot(canvas);

// With Supabase: Save and share
await storageService.uploadFile('exports', path, screenshot);
const shareUrl = storageService.getPublicUrl('exports', path);
```

## Environment Configuration

```
.env.local
├── VITE_SUPABASE_URL
│   └── https://cxzmefpquubjnywkcfgw.supabase.co
└── VITE_SUPABASE_ANON_KEY
    └── Your public API key from Supabase dashboard
```

## File Structure

```
src/
├── lib/
│   └── supabase.ts              # Client initialization
├── hooks/
│   └── useAuth.ts               # Authentication hook
├── types/
│   └── database.ts              # TypeScript types
├── services/
│   └── supabase/
│       ├── index.ts             # Exports
│       ├── database.ts          # CRUD operations
│       └── storage.ts           # File operations
└── components/
    └── examples/
        └── AuthExample.tsx      # Usage example
```

## Performance Considerations

1. **Caching**: Consider adding React Query or SWR for automatic caching
2. **Real-time**: Use Supabase subscriptions for live updates
3. **Pagination**: Implement pagination for large datasets
4. **Indexes**: Database schema includes indexes on user_id columns
5. **Optimistic Updates**: Update UI immediately, sync with backend async

## Monitoring & Analytics

Track these metrics in Supabase dashboard:
- Authentication success/failure rates
- Database query performance
- Storage usage and bandwidth
- Real-time connection counts
- API request volume
