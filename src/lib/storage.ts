import type { Slide, AppSettings } from '../store/types';

const STORAGE_KEY = 'screenshot-studio-state';
const SLIDES_STORAGE_KEY = 'screenshot-studio-slides';
const SETTINGS_STORAGE_KEY = 'screenshot-studio-settings';

interface PersistedState {
  projectName: string;
  theme: 'light' | 'dark';
  activeTemplateId: string;
  zoom: number;
  activePlatform?: 'ios' | 'android';
  activeDevice?: string;
  locales?: string[];
  connectedCanvasMode?: boolean;
}

// Default settings
export const DEFAULT_SETTINGS: AppSettings = {
  // Export preferences
  defaultExportFormat: 'png',
  exportQuality: 95,
  includeWatermark: false,
  watermarkText: undefined,
  watermarkPosition: 'bottom-right',
  watermarkOpacity: 50,
  
  // Device frame defaults
  defaultDeviceFrame: 'iphone',
  defaultOrientation: 'portrait',
  defaultFrameColor: '#1a1a1a',
  showStatusBar: false,
  showNotch: false,
  
  // Resolution preferences
  screenshotResolution: 'standard',
  customWidth: undefined,
  customHeight: undefined,
  
  // AI provider settings
  aiProvider: 'openai',
  openaiApiKey: undefined,
  anthropicApiKey: undefined,
  googleApiKey: undefined,
  customApiEndpoint: undefined,
  customApiKey: undefined,
  
  // Design style defaults
  preferredDesignStyle: 'minimal',
  defaultBackgroundColor: '#fafafa',
  defaultTextColor: '#171717',
  defaultFontFamily: undefined,
  
  // Flow starter defaults
  defaultAppType: null,
  defaultFlowDepth: 'standard',
  defaultFeatures: [],
  
  // Output target
  defaultOutputTarget: 'image',
  
  // UI/UX preferences
  autoSaveEnabled: true,
  autoSaveInterval: 30,
  showTips: true,
  enableAnimations: true,
  compactMode: false,
};

// Save full app state including slides
export function saveToLocalStorage(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save preferences to localStorage:', error);
  }
}

// Load preferences only
export function loadFromLocalStorage(): Partial<PersistedState> | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load preferences from localStorage:', error);
  }
  return null;
}

// Save slides separately (they can be large)
export function saveSlidesToLocalStorage(slides: Slide[]): void {
  try {
    localStorage.setItem(SLIDES_STORAGE_KEY, JSON.stringify(slides));
  } catch (error) {
    console.error('Failed to save slides to localStorage:', error);
  }
}

// Load slides from localStorage
export function loadSlidesFromLocalStorage(): Slide[] | null {
  try {
    const data = localStorage.getItem(SLIDES_STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load slides from localStorage:', error);
  }
  return null;
}

// Save settings to localStorage.
// API keys are intentionally stripped before persisting — they must be stored
// server-side (encrypted in provider_credentials via the validate-api-key
// Edge Function) and never kept in localStorage where XSS or extensions
// could read them.
export function saveSettingsToLocalStorage(settings: AppSettings): void {
  try {
    const safe: AppSettings = {
      ...settings,
      openaiApiKey: undefined,
      anthropicApiKey: undefined,
      googleApiKey: undefined,
      customApiKey: undefined,
    };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(safe));
  } catch (error) {
    console.error('Failed to save settings to localStorage:', error);
  }
}

// Load settings from localStorage.
// Any API key fields that may have been stored by a previous version are
// stripped on load so they cannot be read from the in-memory store.
export function loadSettingsFromLocalStorage(): AppSettings | null {
  try {
    const data = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (data) {
      const loaded = JSON.parse(data);
      // Merge with defaults to ensure all fields exist, then strip any keys
      const merged: AppSettings = { ...DEFAULT_SETTINGS, ...loaded };
      merged.openaiApiKey = undefined;
      merged.anthropicApiKey = undefined;
      merged.googleApiKey = undefined;
      merged.customApiKey = undefined;
      return merged;
    }
  } catch (error) {
    console.error('Failed to load settings from localStorage:', error);
  }
  return null;
}
