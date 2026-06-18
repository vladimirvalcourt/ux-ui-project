import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';

export default function ModeSelector() {
  const { mode, setMode, uploadedImage, flowBuilderState, analysisStatus } = useAppStore();
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleModeChange = (newMode: 'edit' | 'compile' | 'flow' | 'improve' | 'chat') => {
    // Prevent switching during active operations
    if (isTransitioning) return;
    
    // Check for unsaved work before switching
    if (mode === 'compile' && uploadedImage) {
      if (!confirm('You have an uploaded image in Screen Compiler. Switching will discard it. Continue?')) {
        return;
      }
    }
    
    if (mode === 'flow' && flowBuilderState.generatedFlow) {
      if (!confirm('You have a generated flow. Switching will keep it but you won\'t see it. Continue?')) {
        return;
      }
    }
    
    // Check if currently analyzing in compile mode
    if (mode === 'compile' && analysisStatus !== 'idle' && analysisStatus !== 'complete' && analysisStatus !== 'error') {
      if (!confirm('Analysis is in progress. Switching will cancel it. Continue?')) {
        return;
      }
    }
    
    setIsTransitioning(true);
    setMode(newMode);
    
    // Reset transition state after a brief delay
    setTimeout(() => setIsTransitioning(false), 300);
  };

  return (
    <div className="flex items-center gap-0.5 p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
      <button
        onClick={() => handleModeChange('edit')}
        disabled={isTransitioning}
        className={`px-3.5 py-1.5 rounded-md text-caption font-semibold transition-all duration-150 ${
          isTransitioning ? 'opacity-50 cursor-not-allowed' : ''
        } ${
          mode === 'edit'
            ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
            : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
        }`}
      >
        Edit
      </button>
      <button
        onClick={() => handleModeChange('improve')}
        disabled={isTransitioning}
        className={`px-3.5 py-1.5 rounded-md text-caption font-semibold transition-all duration-150 ${
          isTransitioning ? 'opacity-50 cursor-not-allowed' : ''
        } ${
          mode === 'improve'
            ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
            : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
        }`}
      >
        Improve
      </button>
      <button
        onClick={() => handleModeChange('flow')}
        disabled={isTransitioning}
        className={`px-3.5 py-1.5 rounded-md text-caption font-semibold transition-all duration-150 ${
          isTransitioning ? 'opacity-50 cursor-not-allowed' : ''
        } ${
          mode === 'flow'
            ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
            : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
        }`}
      >
        App Flow
      </button>
      <button
        onClick={() => handleModeChange('chat')}
        disabled={isTransitioning}
        className={`px-3.5 py-1.5 rounded-md text-caption font-semibold transition-all duration-150 ${
          isTransitioning ? 'opacity-50 cursor-not-allowed' : ''
        } ${
          mode === 'chat'
            ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
            : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
        }`}
      >
        AI Chat
      </button>
      <button
        onClick={() => handleModeChange('compile')}
        disabled={isTransitioning}
        className={`px-3.5 py-1.5 rounded-md text-caption font-semibold transition-all duration-150 ${
          isTransitioning ? 'opacity-50 cursor-not-allowed' : ''
        } ${
          mode === 'compile'
            ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-sm'
            : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'
        }`}
      >
        Screen Compiler
      </button>
    </div>
  );
}
