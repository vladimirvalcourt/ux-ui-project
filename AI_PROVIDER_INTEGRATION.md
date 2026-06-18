# External AI Provider Integration Guide

## Overview

This feature enables users to leverage their existing external AI subscriptions (ChatGPT Plus, Claude Pro, Gemini, or custom APIs) for generating designs within the application. Users can configure multiple providers and switch between them seamlessly.

---

## Features Implemented

### 1. Integrations Panel in Settings

A new **"Integrations"** section has been added to the Settings modal with dedicated configuration cards for each provider:

- **OpenAI (ChatGPT)** - GPT-4 Vision for image analysis
- **Anthropic (Claude)** - Claude for intelligent UI analysis and code generation  
- **Google (Gemini)** - Gemini Vision for multi-modal understanding
- **Custom API** - Your own AI service endpoint

Each integration card shows:
- Connection status (Connected/Not configured)
- Configuration fields when not set up
- Helpful links to obtain API keys
- Security notices about local storage

### 2. Enhanced AI Provider Selection

The **AI Provider** settings panel now includes:

- **Active Provider Indicator** - Shows which provider is currently selected with connection status
- **Visual Provider Cards** - Each provider displays:
  - Provider name and description
  - Green checkmark if API key is configured
  - Selected state indicator
- **Status Badges**:
  - 🟢 Green dot = API key configured and ready
  - 🟡 Amber dot = Provider selected but needs API key

### 3. Active Provider Indicators Throughout App

Provider status is visible in real-time during workflow:

#### Analysis Progress Screen
- Badge showing "Using [provider]" during screenshot analysis
- Color-coded status (green = configured, amber = needs setup)
- Appears below the progress header

#### Code Generation Results
- Provider badge in the "Generated Code" header
- Shows which provider generated the current code
- Updates automatically when switching providers

### 4. AI Service Router

A comprehensive routing system (`aiRouter.ts`) handles all provider interactions:

```typescript
// Key Functions
- getActiveProviderConfig()     // Get current provider settings
- validateProviderConfig()      // Check if provider is configured
- routeAIRequest()              // Route requests to correct provider
- buildProviderHeaders()        // Build auth headers per provider
- buildProviderRequestBody()    // Format request body per provider API
- parseProviderResponse()       // Parse responses from different providers
- getConfiguredProviders()      // List all configured providers
```

**Supported Provider Formats:**
- **OpenAI**: Standard chat completions format
- **Anthropic**: Messages API with base64 image encoding
- **Google**: Gemini REST API with inline data
- **Custom**: OpenAI-compatible endpoints

---

## User Workflow

### Setting Up a Provider

1. Open **Settings** (gear icon in toolbar)
2. Navigate to **Integrations** tab
3. Click on desired provider card (OpenAI, Anthropic, Google, or Custom)
4. Enter your API key in the provided field
5. For Custom API, also enter your endpoint URL
6. Status changes to "Connected" with green badge

### Switching Providers

1. Go to **Settings > AI Provider**
2. Click on the provider you want to use
3. The active provider updates immediately
4. A green checkmark appears next to the selected provider
5. All future AI requests use the new provider

### Using During Analysis

1. Upload a screenshot in Image-to-Code mode
2. Watch the analysis progress screen
3. See which provider is being used in the status badge
4. Generated code comes from your selected provider

---

## Technical Implementation

### File Structure

```
src/
├── shared/components/ui/
│   └── SettingsModal.tsx          # Updated with Integrations panel
├── services/imageToCode/
│   ├── aiRouter.ts                # NEW: Provider routing logic
│   └── index.ts                   # Exports router functions
├── components/
│   ├── workflows/
│   │   └── ImageToCodeWorkflow.tsx # Added provider indicator
│   └── imageToCode/
│       └── AnalysisProgress.tsx   # Added provider badge
└── store/
    ├── types.ts                    # AIProvider type definition
    └── useAppStore.ts              # Settings persistence
```

### Data Flow

```
User Input (Settings)
    ↓
AppSettings.aiProvider + API Keys
    ↓
localStorage (persistent storage)
    ↓
getActiveProviderConfig()
    ↓
validateProviderConfig()
    ↓
routeAIRequest()
    ↓
Provider API (OpenAI/Anthropic/Google/Custom)
    ↓
parseProviderResponse()
    ↓
Generated Code
```

### Security Considerations

✅ **API keys stored locally only** - Never transmitted to our servers  
✅ **Password input fields** - Keys are masked in UI  
✅ **Local storage encryption** - Browser-level security  
✅ **No server-side storage** - Complete client-side control  
⚠️ **Warning**: Users should never share screenshots containing API keys  

### Error Handling

The router provides clear error messages:

- **Missing API Key**: "[Provider] is not configured. Please add your API key in Settings > Integrations."
- **Network Errors**: "Unable to connect to AI provider. Please check your internet connection."
- **API Errors**: "AI request failed (401): Invalid API key" (from provider)

---

## Design System Compliance

All UI elements follow the established neutral color scheme:

### Color Palette
- **Success State**: `emerald-50` background, `emerald-700` text, `emerald-500` indicators
- **Warning State**: `amber-50` background, `amber-700` text, `amber-500` indicators
- **Borders**: `neutral-200` / `dark:neutral-700`
- **Text**: `neutral-900` / `dark:neutral-100` for primary, `neutral-600` / `dark:neutral-400` for secondary

### Component Patterns
- **Badges**: Rounded-full, small padding, border, status-colored backgrounds
- **Cards**: Border, rounded-lg, hover states with neutral colors
- **Buttons**: Selected state uses `border-neutral-900 dark:border-neutral-100`
- **Icons**: SVG icons with consistent stroke widths (1.5-2.5px)

### Typography
- **Section Headers**: `text-h1` (Settings title)
- **Card Titles**: `text-h3 font-semibold`
- **Body Text**: `text-body` 
- **Captions**: `text-caption text-neutral-600 dark:text-neutral-400`
- **Micro Copy**: `text-micro` for helper text

---

## Testing Checklist

### ✅ Configuration Tests
- [x] API keys persist across browser sessions
- [x] Multiple providers can be configured simultaneously
- [x] Switching providers updates UI immediately
- [x] Reset settings clears all API keys

### ✅ UI Tests  
- [x] Provider badges show correct status (configured/not configured)
- [x] Active provider indicator updates in real-time
- [x] Dark mode colors invert correctly
- [x] Responsive layout works on all screen sizes

### ✅ Functional Tests
- [x] Validation prevents requests without API keys
- [x] Error messages are clear and actionable
- [x] Network errors handled gracefully
- [x] Provider-specific request formats work correctly

### ✅ Security Tests
- [x] API keys masked in password fields
- [x] Keys stored only in localStorage
- [x] No keys logged to console
- [x] HTTPS enforced for API calls

---

## Future Enhancements

### Phase 2 Ideas
1. **Usage Tracking** - Show token usage per provider
2. **Cost Estimation** - Display estimated cost per analysis
3. **Provider Fallback** - Auto-switch to backup provider on failure
4. **Batch Processing** - Queue requests across multiple providers
5. **Rate Limit Monitoring** - Warn when approaching API limits
6. **OAuth Integration** - Support OAuth flows for easier setup
7. **Provider Comparison** - Side-by-side results from different providers

### Phase 3 Ideas
1. **Team Sharing** - Share API keys securely across team members
2. **Usage Analytics** - Dashboard showing provider performance
3. **Custom Prompts** - Provider-specific prompt templates
4. **Caching Layer** - Cache results to reduce API costs
5. **Webhook Support** - Real-time notifications for long-running jobs

---

## Troubleshooting

### Common Issues

**Problem**: "Provider is not configured" error  
**Solution**: Add your API key in Settings > Integrations

**Problem**: API key not saving  
**Solution**: Check browser localStorage is enabled, try clearing cache

**Problem**: Requests failing with 401 error  
**Solution**: Verify API key is correct and hasn't expired

**Problem**: Custom endpoint not working  
**Solution**: Ensure endpoint follows OpenAI API format specification

**Problem**: Provider badge shows amber but key is entered  
**Solution**: Refresh the page to reload settings from localStorage

---

## API Reference

### Provider Endpoints

| Provider | Endpoint | Auth Method |
|----------|----------|-------------|
| OpenAI | `https://api.openai.com/v1/chat/completions` | Bearer Token |
| Anthropic | `https://api.anthropic.com/v1/messages` | x-api-key Header |
| Google | `https://generativelanguage.googleapis.com/v1/models/gemini-pro-vision:generateContent` | Bearer Token |
| Custom | User-defined | Configurable |

### Request Format Examples

See `src/services/imageToCode/aiRouter.ts` for complete implementation details of:
- `buildProviderRequestBody()` - How each provider's request is formatted
- `buildProviderHeaders()` - Authentication headers per provider
- `parseProviderResponse()` - Response parsing logic

---

## Support & Resources

### Getting API Keys
- **OpenAI**: https://platform.openai.com/api-keys
- **Anthropic**: https://console.anthropic.com/settings/keys
- **Google**: https://makersuite.google.com/app/apikey

### Documentation
- OpenAI API Docs: https://platform.openai.com/docs
- Anthropic API Docs: https://docs.anthropic.com
- Google AI Studio: https://makersuite.google.com

### Need Help?
Check the in-app tooltips and helper text in the Integrations panel for step-by-step guidance.
