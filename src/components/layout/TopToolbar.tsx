import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { exportAllSlidesAsZIP, exportSingleSlide } from '../../utils/export';
import ModeSelector from '../ui/ModeSelector';
import { PresetManager } from '../ui/PresetManager';
import { Toast } from '../../shared/components/ui/Toast';
import { useToast } from '../../hooks/useToast';
import SettingsModal from '../../shared/components/ui/SettingsModal';

export default function TopToolbar() {
  const {
    projectName,
    setProjectName,
    theme,
    toggleTheme,
    slides,
    activeSlideId,
    activeTemplateId,
    applyTemplate,
    templates,
    mode,
  } = useAppStore();

  const [isExporting, setIsExporting] = useState(false);
  const { toast, showToast, hideToast } = useToast();
  const [showPresetManager, setShowPresetManager] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const presetManagerRef = useRef<HTMLDivElement>(null);

  const activeSlideIndex = slides.findIndex((s) => s.id === activeSlideId);

  const handleExportAll = async () => {
    if (slides.length === 0) {
      showToast('No slides to export', 'error');
      return;
    }
    
    setIsExporting(true);
    try {
      await exportAllSlidesAsZIP(slides);
      showToast(`Successfully exported ${slides.length} slide${slides.length !== 1 ? 's' : ''}!`, 'success');
    } catch (error) {
      console.error('Export failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      showToast(`Export failed: ${errorMessage}`, 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCurrent = async () => {
    const activeSlide = slides.find((s) => s.id === activeSlideId);
    if (!activeSlide) {
      showToast('No slide selected', 'error');
      return;
    }
    
    setIsExporting(true);
    try {
      await exportSingleSlide(activeSlide, activeSlideIndex);
      showToast('Successfully exported slide!', 'success');
    } catch (error) {
      console.error('Export failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      showToast(`Export failed: ${errorMessage}`, 'error');
    } finally {
      setIsExporting(false);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + S → Export current slide
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        if (activeSlideId && !isExporting) {
          handleExportCurrent();
        }
      }
      
      // Cmd/Ctrl + Shift + E → Export all slides
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'E' || e.key === 'e')) {
        e.preventDefault();
        if (slides.length > 0 && !isExporting) {
          handleExportAll();
        }
      }
      
      // Cmd/Ctrl + T → Toggle theme
      if ((e.metaKey || e.ctrlKey) && e.key === 't') {
        e.preventDefault();
        toggleTheme();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSlideId, isExporting, slides.length, toggleTheme]);

  // Click outside to close Preset Manager
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showPresetManager &&
        presetManagerRef.current &&
        !presetManagerRef.current.contains(event.target as Node)
      ) {
        setShowPresetManager(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPresetManager]);

  return (
    <header className="h-14 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between px-6 z-10 shrink-0">
      {/* Left: Project Title */}
      <div className="flex items-center gap-3 min-w-0">
        <input
          type="text"
          value={projectName}
          onChange={(e) => {
            const value = e.target.value;
            // Validate: max 100 chars, no leading/trailing whitespace issues
            if (value.length <= 100) {
              setProjectName(value);
            }
          }}
          onBlur={() => {
            // Trim on blur
            if (projectName !== projectName.trim()) {
              setProjectName(projectName.trim());
            }
          }}
          onKeyDown={(e) => {
            // Prevent control characters except common ones
            if (e.ctrlKey || e.metaKey) {
              return; // Allow Ctrl/Cmd shortcuts
            }
          }}
          className="px-3 py-1.5 bg-transparent border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 focus:border-accent-500 rounded-md text-body text-neutral-600 dark:text-neutral-400 focus:text-neutral-900 dark:focus:text-neutral-100 focus:outline-none transition-colors w-48 truncate font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800"
          placeholder="Project name"
          aria-label="Project name"
          maxLength={100}
          title="Project name (max 100 characters)"
        />
        {projectName.length > 80 && (
          <span className="text-micro text-neutral-500 dark:text-neutral-400" title={`${projectName.length}/100 characters`}>
            {projectName.length}/100
          </span>
        )}
      </div>

      {/* Center: Mode Selector & Template */}
      <div className="flex items-center gap-3">
        <ModeSelector />
        
        {mode === 'edit' && (
          <>
            <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-700 animate-in fade-in duration-200" />
            <label htmlFor="template-select" className="text-caption font-medium text-neutral-600 dark:text-neutral-400 shrink-0 flex items-center animate-in fade-in duration-200">
              Template
            </label>
            <select
              id="template-select"
              value={activeTemplateId}
              onChange={(e) => applyTemplate(e.target.value)}
              className="px-3.5 py-2 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg text-body text-neutral-700 dark:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100 cursor-pointer min-w-[180px] transition-all hover:border-neutral-300 dark:hover:border-neutral-600 animate-in fade-in slide-in-from-left-2 duration-200"
            >
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>

            {/* Preset Manager Toggle */}
            <button
              onClick={() => setShowPresetManager(!showPresetManager)}
              className={`p-2 rounded-lg border transition-all group relative animate-in fade-in duration-200 ${
                showPresetManager
                  ? 'bg-accent-50 dark:bg-accent-950/20 border-accent-300 dark:border-accent-700 text-accent-600 dark:text-accent-400'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
              }`}
              title="Manage presets"
              aria-label="Toggle preset manager"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              {/* Tooltip */}
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs font-medium text-white bg-neutral-900 dark:bg-neutral-700 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                Manage presets
              </span>
            </button>
          </>
        )}
      </div>

      {/* Preset Manager Panel */}
      {showPresetManager && (
        <div 
          ref={presetManagerRef}
          className="absolute top-14 left-1/2 -translate-x-1/2 z-20 w-80 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-float-intense p-4 animate-in slide-in-from-top-2"
        >
          <PresetManager />
        </div>
      )}

      {/* Right: Theme Toggle, Settings & Export */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowSettings(true)}
          className="btn-icon group relative h-9 w-9 flex items-center justify-center"
          aria-label="Open settings"
          title="Settings"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {/* Tooltip */}
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs font-medium text-white bg-neutral-900 dark:bg-neutral-700 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            Settings
          </span>
        </button>

        <button
          onClick={toggleTheme}
          className="btn-icon group relative h-9 w-9 flex items-center justify-center"
          aria-label="Toggle theme"
          title="Toggle theme (Cmd/Ctrl + T)"
        >
          {theme === 'light' ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          )}
          {/* Tooltip */}
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs font-medium text-white bg-neutral-900 dark:bg-neutral-700 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            Toggle theme
          </span>
        </button>

        {activeSlideId && (
          <button
            onClick={handleExportCurrent}
            disabled={isExporting}
            className="btn-secondary text-body disabled:opacity-50 group relative flex items-center gap-2"
            title="Export current slide (Cmd/Ctrl + S)"
          >
            Export Current
            {/* Tooltip */}
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs font-medium text-white bg-neutral-900 dark:bg-neutral-700 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              Export current slide
            </span>
          </button>
        )}

        <button
          onClick={handleExportAll}
          disabled={isExporting || slides.length === 0}
          className="btn-primary flex items-center gap-2 text-body group relative"
          title="Export all slides (Cmd/Ctrl + Shift + E)"
        >
          {isExporting ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="leading-none">Exporting...</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span className="leading-none">Export All</span>
            </>
          )}
          {/* Tooltip */}
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs font-medium text-white bg-neutral-900 dark:bg-neutral-700 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
            Export all slides
          </span>
        </button>
      </div>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)}
        onNavigateToCompile={() => {
          useAppStore.getState().setMode('compile');
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}
    </header>
  );
}
