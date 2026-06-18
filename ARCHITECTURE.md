# Architecture Guide

## Overview

This codebase follows a **feature-driven architecture** with clear separation between:
- **Features**: Self-contained product capabilities (screenshot editor, image-to-code, etc.)
- **Shared**: Reusable infrastructure and UI primitives
- **App Shell**: Application bootstrap and routing

## Directory Structure

```
src/
├── app/                    # Application shell
│   ├── App.tsx            # Root component
│   ├── providers.tsx      # Context providers
│   └── routes.tsx         # Route definitions
│
├── features/              # Feature modules (domain-driven)
│   ├── screenshot-studio/ # Screenshot editor & exporter
│   ├── image-to-code/     # Image → Native code generator
│   ├── app-flow-builder/  # App structure generator
│   └── improve-mode/      # AI design critique
│
├── shared/                # Cross-cutting concerns
│   ├── components/        # Reusable UI
│   ├── hooks/             # Shared custom hooks
│   ├── lib/               # Infrastructure utilities
│   ├── types/             # Shared type definitions
│   └── utils/             # Generic helpers
│
└── styles/                # Global styles
```

## Feature Module Structure

Each feature follows this pattern:

```
features/{feature-name}/
├── components/    # Feature-specific React components
├── hooks/         # Feature-specific custom hooks
├── services/      # Business logic (pure functions)
├── store/         # State management (Zustand slice)
│   ├── types.ts   # Feature-specific types
│   └── {feature}Slice.ts
└── index.ts       # Public API (barrel export)
```

### Rules

1. **Features are isolated**: No imports between features
2. **Features own their types**: Types co-located with implementation
3. **Services are pure**: No React dependencies in services
4. **Public API via index.ts**: Only export what other modules need

## Shared Layer

The `/shared/` directory contains truly reusable code:

- **UI Components**: Framework-agnostic primitives (Button, Toast, Modal)
- **Hooks**: Reusable logic (useToast, useLocalStorage)
- **Lib**: Infrastructure (storage, validation, image processing)
- **Types**: Cross-feature type definitions
- **Utils**: Generic helper functions

### When to Add to Shared

✅ Add to shared if:
- Used by 2+ features
- Has no feature-specific logic
- Could be extracted to a separate package

❌ Keep in feature if:
- Only used by one feature
- Contains business logic specific to that feature
- Tightly coupled to feature implementation

## State Management

We use **Zustand** with feature slices:

```typescript
// Each feature has its own slice
const useScreenshotStore = create<ScreenshotState>((set) => ({
  // ... state and actions
}));

// Compose in app-level store if needed
export const useAppStore = () => ({
  ...useScreenshotStore(),
  ...useImageToCodeStore(),
  ...useFlowBuilderStore(),
});
```

### Benefits

- Features can be developed/tested in isolation
- Clear ownership of state
- Easier to extract features later
- Smaller bundle sizes (tree-shaking)

## Import Conventions

```typescript
// ✅ Correct: Import from feature
import { useScreenshotStore } from '@/features/screenshot-studio';
import type { Slide } from '@/features/screenshot-studio/types';

// ✅ Correct: Import from shared
import { Button } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

// ❌ Wrong: Cross-feature import
import { useImageToCodeStore } from '@/features/image-to-code';
// (screenshot-studio should NOT import from image-to-code)

// ❌ Wrong: Deep imports
import { something } from '@/features/screenshot-studio/components/Something';
// (use the barrel export from index.ts instead)
```

## Adding New Features

1. Create feature directory: `src/features/new-feature/`
2. Follow the standard structure (components, hooks, services, store)
3. Create `index.ts` with public API
4. Import only from `/shared/` or own feature
5. Register in app shell if needed

## Adding Shared Code

1. Determine if truly cross-feature
2. Add to appropriate `/shared/` subdirectory
3. Export from barrel file if needed
4. Document usage in component/service JSDoc

## Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Components | PascalCase | `SlideCard.tsx` |
| Hooks | camelCase + use prefix | `useSlideOperations.ts` |
| Services | camelCase | `slideExporter.ts` |
| Types | PascalCase interfaces | `Slide`, `TextOverlay` |
| Features | kebab-case folders | `screenshot-studio/` |
| Files | Match exported symbol | `SlideCard.tsx` exports `SlideCard` |

## Dependency Flow

```
app/
  ↓
features/
  ↓
shared/
```

**Never:**
- Features importing from other features
- Shared importing from features
- Circular dependencies

## Testing Strategy

Each feature should be independently testable:

```typescript
// Test feature in isolation
import { useScreenshotStore } from '@/features/screenshot-studio';

describe('Screenshot Studio', () => {
  it('adds slides correctly', () => {
    // Test without needing other features
  });
});
```

## Migration Notes

This architecture was introduced to replace the previous monolithic structure where:
- All types were in one giant `types.ts` (428 lines)
- One store managed all features (719 lines)
- Components were mixed by abstraction level
- No clear feature boundaries

See `MIGRATION.md` for detailed migration steps.
