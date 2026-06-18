import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { ScreenshotStudioState, Slide } from './types';
import { templates } from '../templates';
import { saveSlidesToLocalStorage, loadSlidesFromLocalStorage } from '../../../shared/lib/storage';

// Undo/Redo history management
interface HistoryState {
  past: Slide[][];
  present: Slide[];
  future: Slide[][];
}

let history: HistoryState = {
  past: [],
  present: loadSlidesFromLocalStorage() || [],
  future: [],
};

const MAX_HISTORY_SIZE = 50;

const pushToHistory = (slides: Slide[]) => {
  history.past.push([...history.present]);
  if (history.past.length > MAX_HISTORY_SIZE) {
    history.past.shift();
  }
  history.present = [...slides];
  history.future = [];
};

const createDefaultSlide = (image?: string): Slide => ({
  id: uuidv4(),
  image: image || null,
  frame: {
    type: 'iphone',
    color: '#1a1a1a',
    shadow: true,
    shadowIntensity: 50,
    borderWidth: 7,
    borderRadius: undefined,
    orientation: 'portrait',
    showStatusBar: false,
    showNotch: false,
  },
  background: {
    type: 'solid',
    color: '#fafafa',
    opacity: 100,
    blur: 0,
  },
  textOverlays: [],
  layout: {
    padding: 60,
    paddingTop: undefined,
    paddingRight: undefined,
    paddingBottom: undefined,
    paddingLeft: undefined,
    alignment: 'center',
    verticalAlignment: 'middle',
    gap: 16,
    maxWidth: undefined,
    contentDistribution: 'start',
  },
  aspectRatio: 'app-store-portrait',
  canvasDimensions: {
    width: 1242,
    height: 2688,
  },
});

export const useScreenshotStore = create<ScreenshotStudioState>((set, get) => ({
  slides: loadSlidesFromLocalStorage() || [],
  activeSlideId: null,
  selectedTextOverlayId: null,
  activeTemplateId: 'minimal-clean',
  zoom: 1,

  addSlide: (image?: string) => {
    const newSlide = createDefaultSlide(image);
    set((state) => {
      const newSlides = [...state.slides, newSlide];
      pushToHistory(newSlides);
      saveSlidesToLocalStorage(newSlides);
      return {
        slides: newSlides,
        activeSlideId: newSlide.id,
      };
    });
  },

  deleteSlide: (id: string) => {
    set((state) => {
      const newSlides = state.slides.filter((s) => s.id !== id);
      const activeSlideId =
        state.activeSlideId === id
          ? newSlides.length > 0
            ? newSlides[0].id
            : null
          : state.activeSlideId;
      pushToHistory(newSlides);
      saveSlidesToLocalStorage(newSlides);
      return { slides: newSlides, activeSlideId };
    });
  },

  duplicateSlide: (id: string) => {
    set((state) => {
      const slideToDuplicate = state.slides.find((s) => s.id === id);
      if (!slideToDuplicate) return state;
      const duplicatedSlide: Slide = {
        ...slideToDuplicate,
        id: uuidv4(),
        textOverlays: slideToDuplicate.textOverlays.map((t) => ({
          ...t,
          id: uuidv4(),
        })),
      };
      const currentIndex = state.slides.findIndex((s) => s.id === id);
      const newSlides = [
        ...state.slides.slice(0, currentIndex + 1),
        duplicatedSlide,
        ...state.slides.slice(currentIndex + 1),
      ];
      pushToHistory(newSlides);
      saveSlidesToLocalStorage(newSlides);
      return { slides: newSlides, activeSlideId: duplicatedSlide.id };
    });
  },

  reorderSlides: (fromIndex: number, toIndex: number) => {
    set((state) => {
      const newSlides = [...state.slides];
      const [removed] = newSlides.splice(fromIndex, 1);
      newSlides.splice(toIndex, 0, removed);
      pushToHistory(newSlides);
      saveSlidesToLocalStorage(newSlides);
      return { slides: newSlides };
    });
  },

  setActiveSlide: (id: string) => {
    set({ activeSlideId: id });
  },

  updateSlide: (id: string, updates: Partial<Slide>) => {
    set((state) => {
      const newSlides = state.slides.map((slide) =>
        slide.id === id ? { ...slide, ...updates } : slide
      );
      pushToHistory(newSlides);
      saveSlidesToLocalStorage(newSlides);
      return { slides: newSlides };
    });
  },

  applyTemplate: (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (!template) return;
    set((state) => {
      if (!state.activeSlideId) return state;
      const currentSlide = state.slides.find((s) => s.id === state.activeSlideId);
      if (!currentSlide) return state;
      const templateUpdates = template.apply(currentSlide);
      const updatedSlide = { ...currentSlide, ...templateUpdates };
      return {
        slides: state.slides.map((s) =>
          s.id === state.activeSlideId ? updatedSlide : s
        ),
        activeTemplateId: templateId,
      };
    });
  },

  setZoom: (zoom: number) => {
    set({ zoom: Math.max(0.25, Math.min(2, zoom)) });
  },

  setSelectedTextOverlay: (id: string | null) => {
    set({ selectedTextOverlayId: id });
  },

  initializeDemoSlides: () => {
    const demoSlides: Slide[] = [
      {
        ...createDefaultSlide(),
        id: uuidv4(),
        background: { type: 'solid', color: '#fafafa' },
        textOverlays: [
          {
            id: uuidv4(),
            type: 'headline',
            text: 'Welcome to Screenshot Studio',
            position: { x: 50, y: 100 },
            style: { fontSize: 48, fontWeight: 600, color: '#171717', align: 'center', width: 700, padding: 0, letterSpacing: -0.5, lineHeight: 1.2 },
            visible: true,
          },
          {
            id: uuidv4(),
            type: 'subheadline',
            text: 'Create stunning app store screenshots in minutes',
            position: { x: 50, y: 190 },
            style: { fontSize: 20, fontWeight: 400, color: '#525252', align: 'center', width: 600, padding: 0, letterSpacing: 0, lineHeight: 1.5 },
            visible: true,
          },
        ],
      },
      {
        ...createDefaultSlide(),
        id: uuidv4(),
        background: { type: 'gradient', color: '#1a1a1a', gradient: { start: '#262626', end: '#0a0a0a', angle: 135 } },
        textOverlays: [
          {
            id: uuidv4(),
            type: 'headline',
            text: 'Premium Templates',
            position: { x: 50, y: 120 },
            style: { fontSize: 52, fontWeight: 600, color: '#ffffff', align: 'center', width: 700, padding: 0, letterSpacing: -0.8, lineHeight: 1.15 },
            visible: true,
          },
        ],
      },
      {
        ...createDefaultSlide(),
        id: uuidv4(),
        background: { type: 'solid', color: '#ffffff' },
        textOverlays: [
          {
            id: uuidv4(),
            type: 'headline',
            text: 'Export & Publish',
            position: { x: 50, y: 120 },
            style: { fontSize: 48, fontWeight: 600, color: '#0a0a0a', align: 'center', width: 650, padding: 0, letterSpacing: -0.6, lineHeight: 1.2 },
            visible: true,
          },
          {
            id: uuidv4(),
            type: 'subheadline',
            text: 'High-resolution PNGs ready for App Store submission',
            position: { x: 50, y: 210 },
            style: { fontSize: 19, fontWeight: 400, color: '#525252', align: 'center', width: 600, padding: 0, letterSpacing: 0, lineHeight: 1.5 },
            visible: true,
          },
        ],
      },
    ];
    pushToHistory(demoSlides);
    saveSlidesToLocalStorage(demoSlides);
    set({ slides: demoSlides, activeSlideId: demoSlides[0].id });
  },

  undo: () => {
    if (history.past.length === 0) return;
    
    const previous = history.past.pop()!;
    history.future.push([...history.present]);
    history.present = [...previous];
    
    saveSlidesToLocalStorage(previous);
    set((state) => ({
      slides: previous,
      activeSlideId: state.activeSlideId && previous.find(s => s.id === state.activeSlideId)
        ? state.activeSlideId
        : previous.length > 0 ? previous[0].id : null,
    }));
  },

  redo: () => {
    if (history.future.length === 0) return;
    
    const next = history.future.pop()!;
    history.past.push([...history.present]);
    history.present = [...next];
    
    saveSlidesToLocalStorage(next);
    set((state) => ({
      slides: next,
      activeSlideId: state.activeSlideId && next.find(s => s.id === state.activeSlideId)
        ? state.activeSlideId
        : next.length > 0 ? next[0].id : null,
    }));
  },

  canUndo: () => history.past.length > 0,
  canRedo: () => history.future.length > 0,
}));
