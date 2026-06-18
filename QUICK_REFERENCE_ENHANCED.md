# Quick Reference - Enhanced Features

## Toast Notifications

### Basic Usage
```typescript
import { useToast } from './components/ui/Toast';

function MyComponent() {
  const toast = useToast();
  
  toast.success('Success message');
  toast.error('Error message');
  toast.info('Info message');
  toast.warning('Warning message');
}
```

### Custom Duration
```typescript
toast.success('Quick', 2000);     // 2 seconds
toast.error('Important', 10000);  // 10 seconds
toast.info('Permanent', 0);       // Never auto-dismiss
```

---

## Saved Items Modal

### Show Modal
```typescript
import SavedItemsModal from './components/ui/SavedItemsModal';

const [showModal, setShowModal] = useState(false);

<button onClick={() => setShowModal(true)}>
  View Saved Items
</button>

<SavedItemsModal 
  isOpen={showModal} 
  onClose={() => setShowModal(false)} 
/>
```

### Load Data Programmatically
```typescript
const { loadSavedFlows, loadImageToCodeHistory } = useAppStore();

const flows = await loadSavedFlows();
const history = await loadImageToCodeHistory();
```

---

## Screenshot Studio Integration

### Save Configuration
```typescript
import { saveScreenshotConfigToSupabase } from './services/supabaseIntegration';
import { useToast } from './components/ui/Toast';

const toast = useToast();

await saveScreenshotConfigToSupabase(config, toast);
```

### Load Configurations
```typescript
import { loadScreenshotConfigsFromSupabase } from './services/supabaseIntegration';

const configs = await loadScreenshotConfigsFromSupabase(toast);
```

---

## Real-time Sync

### Enable in Component
```typescript
import { useRealtimeSync } from './hooks/useRealtimeSync';

function MyApp() {
  useRealtimeSync(); // Auto-enables when authenticated
  
  return <div>...</div>;
}
```

### Individual Subscriptions
```typescript
import { useRealtimeFlows, useRealtimeImageToCode } from './hooks/useRealtimeSync';

useRealtimeFlows();           // Only flows
useRealtimeImageToCode();     // Only image-to-code
```

---

## Complete Example

```typescript
import { useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { useToast } from './components/ui/Toast';
import SavedItemsModal from './components/ui/SavedItemsModal';
import { saveScreenshotConfigToSupabase } from './services/supabaseIntegration';

function MyFeature() {
  const { authState } = useAppStore();
  const toast = useToast();
  const [showModal, setShowModal] = useState(false);
  
  const handleSave = async () => {
    if (!authState.isAuthenticated) {
      toast.error('Please sign in first');
      return;
    }
    
    try {
      toast.info('Saving...');
      
      // Your save logic here
      await someSaveOperation();
      
      toast.success('Saved successfully!');
    } catch (error) {
      toast.error('Failed to save');
    }
  };
  
  return (
    <div>
      <button onClick={handleSave}>Save</button>
      <button onClick={() => setShowModal(true)}>View Saved</button>
      
      <SavedItemsModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
      />
    </div>
  );
}
```

---

## Common Patterns

### Pattern 1: Save with Feedback
```typescript
const handleSave = async () => {
  toast.info('Saving...');
  
  try {
    await saveOperation();
    toast.success('Saved!');
  } catch (error) {
    toast.error('Save failed');
  }
};
```

### Pattern 2: Load on Demand
```typescript
const handleLoad = async () => {
  setShowModal(true);
  // Modal will auto-load data when opened
};
```

### Pattern 3: Conditional Actions
```typescript
const handleAction = () => {
  if (!authState.isAuthenticated) {
    toast.error('Sign in required');
    return;
  }
  
  // Proceed with action
};
```

---

## Error Handling

### Network Errors
```typescript
try {
  await saveOperation();
} catch (error) {
  if (error.message.includes('network')) {
    toast.error('Connection error. Check your internet.');
  } else {
    toast.error('Operation failed');
  }
}
```

### Auth Errors
```typescript
if (!authState.isAuthenticated) {
  toast.error('Please sign in to continue');
  // Redirect to login or show login modal
  return;
}
```

---

## Tips

1. **Always check authentication** before operations
2. **Use toast for feedback** on all async operations
3. **Show loading states** during long operations
4. **Handle errors gracefully** with user-friendly messages
5. **Test without auth** to verify error handling
6. **Check console logs** for debugging real-time sync

---

## Debugging

### Check Toast System
```typescript
// In browser console
console.log('Toast context available:', !!useToast);
```

### Check Real-time Status
```typescript
// Look for these logs in console:
"Real-time flows subscription active"
"Real-time image-to-code subscription active"
"Flow changed:" 
"Image-to-code record changed:"
```

### Check Saved Data
```typescript
// In browser console
console.log('Saved flows:', await loadSavedFlows());
console.log('Saved configs:', localStorage.getItem('saved_screenshots'));
```

---

For complete documentation, see:
- [ENHANCED_INTEGRATION_COMPLETE.md](./ENHANCED_INTEGRATION_COMPLETE.md)
- [FRONTEND_BACKEND_INTEGRATION.md](./FRONTEND_BACKEND_INTEGRATION.md)
