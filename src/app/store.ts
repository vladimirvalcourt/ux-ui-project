// Temporary composed store for backward compatibility during migration
// This allows gradual migration of components without breaking everything at once

import { useScreenshotStore } from '../features/screenshot-studio';
import { useImageToCodeStore } from '../features/image-to-code';
import { useFlowBuilderStore } from '../features/app-flow-builder';
import { useImproveModeStore } from '../features/improve-mode';

/**
 * Composed store that combines all feature stores
 * DEPRECATED: Use individual feature stores directly instead
 * This is only for backward compatibility during migration
 */
export const useAppStore = () => {
  const screenshot = useScreenshotStore();
  const imageToCode = useImageToCodeStore();
  const flowBuilder = useFlowBuilderStore();
  const improveMode = useImproveModeStore();

  return {
    // Screenshot Studio
    ...screenshot,
    
    // Image to Code
    ...imageToCode,
    
    // App Flow Builder
    ...flowBuilder,
    
    // Improve Mode
    ...improveMode,
    
    // Legacy mode switching (should be moved to app-level routing)
    mode: 'edit' as 'edit' | 'compile' | 'flow' | 'improve',
    setMode: (_newMode: 'edit' | 'compile' | 'flow' | 'improve') => {
      console.warn('setMode is deprecated - use app-level routing instead');
      // Mode switching should trigger route changes, not state changes
    },
    
    // Project name and theme (should be in app-level settings)
    projectName: 'My Screenshot Project',
    setProjectName: (_name: string) => {
      console.warn('setProjectName should be in app-level settings');
    },
    theme: 'light' as 'light' | 'dark',
    toggleTheme: () => {
      console.warn('toggleTheme should be in app-level theme context');
    },
  };
};

// Export individual stores for new code
export { useScreenshotStore } from '../features/screenshot-studio';
export { useImageToCodeStore } from '../features/image-to-code';
export { useFlowBuilderStore } from '../features/app-flow-builder';
export { useImproveModeStore } from '../features/improve-mode';
