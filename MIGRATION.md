# Migration Guide: Monolithic → Feature-Driven Architecture

## Overview

This document tracks the migration from the old monolithic structure to the new feature-driven architecture.

**Status**: In Progress  
**Started**: 2026-06-11  
**Target Completion**: TBD

---

## Phase 1: Directory Restructuring ✅ COMPLETE

### Created New Structure

```bash
✅ src/features/screenshot-studio/{components,hooks,services,templates,store}
✅ src/features/image-to-code/{components,hooks,services/codeGenerators,store}
✅ src/features/app-flow-builder/{components,hooks,services,store}
✅ src/features/improve-mode/{components,services,store}
✅ src/shared/{components/ui,components/layout,hooks,lib,types,utils}
✅ src/app/
```

---

## Phase 2: File Migration ✅ IN PROGRESS

### Completed Migrations

#### Screenshot Studio Feature
- ✅ `src/components/ui/SlideCard.tsx` → `src/features/screenshot-studio/components/`
- ✅ `src/components/ui/Carousel.tsx` → `src/features/screenshot-studio/components/`
- ✅ `src/components/ui/PresetManager.tsx` → `src/features/screenshot-studio/components/`
- ✅ `src/components/ui/CanvasQuickActions.tsx` → `src/features/screenshot-studio/components/`
- ✅ `src/utils/export.ts` → `src/features/screenshot-studio/services/slideExporter.ts`
- ✅ `src/templates/*` → `src/features/screenshot-studio/templates/`
- ✅ Created `src/features/screenshot-studio/store/types.ts`

#### Image to Code Feature
- ✅ `src/components/imageToCode/*` → `src/features/image-to-code/components/`
- ✅ `src/services/imageToCode/*` → `src/features/image-to-code/services/`
- ✅ `src/utils/codeExport.ts` → `src/features/image-to-code/services/codeExporter.ts`

#### App Flow Builder Feature
- ✅ `src/components/appFlow/*` → `src/features/app-flow-builder/components/`
- ✅ `src/services/appFlow/flowGenerator.ts` → `src/features/app-flow-builder/services/`

#### Improve Mode Feature
- ✅ `src/services/designCritique.ts` → `src/features/improve-mode/services/`

#### Shared Layer
- ✅ `src/components/ui/Toast.tsx` → `src/shared/components/ui/`
- ✅ `src/components/ui/ErrorBoundary.tsx` → `src/shared/components/ui/`
- ✅ `src/components/ui/ModeSelector.tsx` → `src/shared/components/ui/`
- ✅ `src/components/ui/ContextualTip.tsx` → `src/shared/components/ui/`
- ✅ `src/components/layout/*` → `src/shared/components/layout/`
- ✅ `src/hooks/useToast.ts` → `src/shared/hooks/`
- ✅ `src/lib/storage.ts` → `src/shared/lib/`
- ✅ `src/lib/imageUtils.ts` → `src/shared/lib/`
- ✅ `src/utils/validation.ts` → `src/shared/lib/validation.ts`

#### App Shell
- ✅ `src/App.tsx` → `src/app/App.tsx`

### Remaining Migrations

- ⏳ Create feature-specific store slices (4 files)
- ⏳ Create barrel exports for each feature (4 files)
- ⏳ Update all import paths across codebase
- ⏳ Merge duplicate export utilities (`export.ts` + `screenshotExport.ts`)
- ⏳ Create shared type definitions
- ⏳ Create workflow components in features (ImageToCodeWorkflow, AppFlowBuilder, ImproveMode)

---

## Phase 3: Store Refactoring ⏳ PENDING

### Current State
- Single monolithic store: `src/store/useAppStore.ts` (719 lines)
- All types in one file: `src/store/types.ts` (428 lines)

### Target State
Four separate slices:

1. **Screenshot Studio Slice**
   - File: `src/features/screenshot-studio/store/screenshotSlice.ts`
   - Manages: slides, templates, zoom, undo/redo
   - Exports: `useScreenshotStore`

2. **Image to Code Slice**
   - File: `src/features/image-to-code/store/imageToCodeSlice.ts`
   - Manages: uploaded image, analysis status, generated code
   - Exports: `useImageToCodeStore`

3. **App Flow Builder Slice**
   - File: `src/features/app-flow-builder/store/flowBuilderSlice.ts`
   - Manages: flow configuration, generated flow
   - Exports: `useFlowBuilderStore`

4. **Improve Mode Slice**
   - File: `src/features/improve-mode/store/improveModeSlice.ts`
   - Manages: critique results, scores
   - Exports: `useImproveModeStore`

### Composition Pattern

```typescript
// src/app/providers.tsx or similar
import { useScreenshotStore } from '@/features/screenshot-studio';
import { useImageToCodeStore } from '@/features/image-to-code';
import { useFlowBuilderStore } from '@/features/app-flow-builder';
import { useImproveModeStore } from '@/features/improve-mode';

// Compose for backward compatibility during migration
export const useAppStore = () => ({
  ...useScreenshotStore(),
  ...useImageToCodeStore(),
  ...useFlowBuilderStore(),
  ...useImproveModeStore(),
});
```

---

## Phase 4: Import Path Updates ⏳ PENDING

### Old Pattern
```typescript
import { useAppStore } from '../../store/useAppStore';
import type { Slide } from '../../store/types';
import { exportSlideAsPNG } from '../../utils/export';
```

### New Pattern
```typescript
import { useScreenshotStore } from '@/features/screenshot-studio';
import type { Slide } from '@/features/screenshot-studio/types';
import { exportSlideAsPNG } from '@/features/screenshot-studio/services/slideExporter';
```

### Files Requiring Updates (Estimated 50+ files)

**Components:**
- All files in `src/components/` (moved to features/shared)
- All workflow components
- All layout components

**Services:**
- All service files now in feature directories

**Hooks:**
- Custom hooks in features

---

## Phase 5: Cleanup ⏳ PENDING

After verifying all imports work correctly:

```bash
# Remove old directories
rm -rf src/store/
rm -rf src/services/
rm -rf src/templates/
rm -rf src/utils/
rm -rf src/lib/
rm -rf src/hooks/
rm -rf src/components/
```

---

## Phase 6: Verification Checklist ⏳ PENDING

- [ ] Application builds without errors (`npm run build`)
- [ ] No TypeScript errors (`tsc --noEmit`)
- [ ] All features functional in development mode
- [ ] Undo/redo works correctly
- [ ] Export functionality works
- [ ] Image-to-code pipeline works
- [ ] App flow builder works
- [ ] Improve mode works
- [ ] Theme switching works
- [ ] LocalStorage persistence works
- [ ] No console errors
- [ ] Performance not degraded

---

## Known Issues & Technical Debt

### Issue 1: Duplicate Export Utilities
- `src/utils/export.ts` and `src/utils/screenshotExport.ts` have overlapping functionality
- **Action**: Audit both files, merge into single `slideExporter.ts`, remove duplicate

### Issue 2: Workflow Components Location
- `ImageToCodeWorkflow.tsx`, `AppFlowBuilder.tsx`, `ImproveMode.tsx` are orchestrators
- **Decision Needed**: Should they live in:
  - Option A: `src/features/{feature}/workflows/` (within feature)
  - Option B: `src/app/workflows/` (app-level orchestration)
  - Option C: Keep in root of feature directory

### Issue 3: CenterWorkspace Component
- Currently in `src/components/layout/CenterWorkspace.tsx`
- Contains logic for ALL modes (edit, compile, flow, improve)
- **Decision Needed**: Should be split into:
  - `src/features/screenshot-studio/components/Workspace.tsx`
  - `src/features/image-to-code/components/Workspace.tsx`
  - etc.

### Issue 4: Mode Selector
- `ModeSelector.tsx` controls app-wide mode switching
- **Location**: Currently moved to `/shared/components/ui/`
- **Question**: Should it be in `/app/` instead since it's app-level concern?

---

## Next Steps (Immediate)

1. **Create store slices** for each feature (highest priority)
2. **Update import paths** in moved files to use new locations
3. **Create barrel exports** (`index.ts`) for each feature
4. **Test compilation** after each major change
5. **Document decisions** for issues above

---

## Rollback Plan

If migration encounters critical issues:

1. All original files still exist in old locations (we used `cp` not `mv`)
2. Revert by:
   ```bash
   git checkout HEAD -- src/
   rm -rf src/features/ src/shared/ src/app/
   ```
3. Investigate issues and retry

---

## Success Criteria

Migration is complete when:

✅ No files remain in old structure (`src/store/`, `src/services/`, etc.)  
✅ All imports use new feature-driven paths  
✅ Application builds and runs without errors  
✅ All features functional  
✅ Architecture documentation accurate  
✅ Team can onboard using new structure  

---

## Questions for Team Review

1. Should workflow orchestrators live in features or app shell?
2. Is the composed store pattern acceptable, or should we use separate stores per route?
3. Do we need a migration script to automate import path updates?
4. Should we add ESLint rules to enforce import boundaries?
5. What's the timeline for completing this migration?
