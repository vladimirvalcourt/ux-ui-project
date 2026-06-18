import type { Slide } from '@/store/types';

const STORAGE_KEY = 'screenshot-studio-state';
const SLIDES_STORAGE_KEY = 'screenshot-studio-slides';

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
