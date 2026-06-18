import React, { useRef, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { validatePreset } from '../../utils/validation';

export const PresetManager: React.FC = () => {
  const { activeSlideId, updateSlide, slides } = useAppStore();
  const [showExport, setShowExport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportPreset = () => {
    const activeSlide = slides.find(s => s.id === activeSlideId);
    if (!activeSlide) return;

    // Create a clean preset object (remove id and image)
    const preset = {
      name: `Custom Preset ${new Date().toLocaleDateString()}`,
      description: 'Exported from Screenshot Studio',
      frame: activeSlide.frame,
      background: activeSlide.background,
      layout: activeSlide.layout,
    };

    const blob = new Blob([JSON.stringify(preset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `preset-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setShowExport(false);
  };

  const handleImportPreset = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !activeSlideId) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rawData = JSON.parse(e.target?.result as string);
        
        // Validate preset structure using validation utility
        const preset = validatePreset(rawData);
        
        if (!preset) {
          alert('Invalid preset file format');
          return;
        }

        const currentSlide = slides.find(s => s.id === activeSlideId);
        if (!currentSlide) return;
        
        // Confirm before overwriting current settings
        const confirmed = window.confirm(
          `Are you sure you want to apply preset "${preset.name || 'Untitled'}"? This will replace your current frame, background, and layout settings.`
        );
        
        if (!confirmed) return;

        // Apply validated preset to current slide
        updateSlide(activeSlideId, {
          ...(preset.frame && { frame: { ...currentSlide.frame, ...preset.frame } }),
          ...(preset.background && { background: { ...currentSlide.background, ...preset.background } }),
          ...(preset.layout && { layout: { ...currentSlide.layout, ...preset.layout } }),
        });

        alert(`Preset "${preset.name || 'Imported'}" applied successfully!`);
      } catch (error) {
        alert('Error loading preset file');
        console.error('Preset import error:', error);
      }
    };
    reader.readAsText(file);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      {/* Export Button */}
      <button
        onClick={() => setShowExport(!showExport)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setShowExport(!showExport);
          }
        }}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg text-caption font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-all focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100 focus:ring-offset-2"
        aria-label="Save current settings as preset"
        tabIndex={0}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
        </svg>
        {showExport ? 'Cancel Export' : 'Save Current as Preset'}
      </button>

      {/* Export Confirmation */}
      {showExport && (
        <div className="bg-accent-50 dark:bg-accent-950/20 border border-accent-200 dark:border-accent-800 rounded-lg p-3 space-y-3">
          <p className="text-micro text-accent-700 dark:text-accent-300">
            This will export your current frame, background, and layout settings as a reusable preset.
          </p>
          <button
            onClick={handleExportPreset}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleExportPreset();
              }
            }}
            className="w-full px-3 py-2 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-micro font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100 focus:ring-offset-2"
            aria-label="Download preset"
            tabIndex={0}
          >
            Download Preset
          </button>
        </div>
      )}

      {/* Import Button */}
      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-neutral-200 dark:border-neutral-700 rounded-lg text-caption font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100 focus:ring-offset-2"
        aria-label="Load preset from file"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
        Load Preset from File
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImportPreset}
        className="hidden"
      />

      {/* Info */}
      <div className="text-micro text-neutral-500 dark:text-neutral-400 text-center">
        Share presets with your team or reuse across projects
      </div>
    </div>
  );
};
