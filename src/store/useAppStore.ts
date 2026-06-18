import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { AppState, Slide } from './types';
import { templates } from '../templates';
import { saveToLocalStorage, loadFromLocalStorage, saveSlidesToLocalStorage, loadSlidesFromLocalStorage, saveSettingsToLocalStorage, loadSettingsFromLocalStorage, DEFAULT_SETTINGS } from '../lib/storage';
import {
  analyzeImage,
  buildSchema,
  generateSwiftUI,
  generateJetpackCompose,
  generateReactNative,
  refineCode,
  validateSchema,
} from '../services/imageToCode';
import { generateAppFlow } from '../services/appFlow/flowGenerator';
import { login as authLogin, register as authRegister, logout as authLogout } from '../services/auth';
// Note: loadAuthState removed - now using Supabase Auth via useAuth hook

const createDefaultSlide = (image?: string): Slide => {
  const { appSettings } = useAppStore.getState();
  
  return {
    id: uuidv4(),
    image: image || null,
    frame: {
      type: appSettings.defaultDeviceFrame,
      color: appSettings.defaultFrameColor,
      shadow: true,
      shadowIntensity: 50,
      borderWidth: 7,
      borderRadius: undefined,
      orientation: appSettings.defaultOrientation,
      showStatusBar: appSettings.showStatusBar,
      showNotch: appSettings.showNotch,
    },
    background: {
      type: 'solid',
      color: appSettings.defaultBackgroundColor,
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
      width: appSettings.customWidth || 1242,
      height: appSettings.customHeight || 2688,
    },
  };
};

const saved = loadFromLocalStorage();
const savedSlides = loadSlidesFromLocalStorage();
const savedSettings = loadSettingsFromLocalStorage();
// Note: savedAuth removed - authentication now managed by Supabase via useAuth hook

// Undo/Redo history management
interface HistoryState {
  past: Slide[][];
  present: Slide[];
  future: Slide[][];
}

let history: HistoryState = {
  past: [],
  present: savedSlides || [],
  future: [],
};

const MAX_HISTORY_SIZE = 50;

const pushToHistory = (slides: Slide[]) => {
  history.past.push([...history.present]);
  if (history.past.length > MAX_HISTORY_SIZE) {
    history.past.shift(); // Remove oldest state
  }
  history.present = [...slides];
  history.future = []; // Clear future on new action
};

export const useAppStore = create<AppState>((set, get) => ({
  projectName: saved?.projectName || 'My Screenshot Project',
  theme: saved?.theme || 'light',
  slides: savedSlides && savedSlides.length > 0 ? savedSlides : [],
  activeSlideId: null,
  selectedTextOverlayId: null,
  templates,
  activeTemplateId: saved?.activeTemplateId || 'minimal-clean',
  zoom: saved?.zoom || 1,

  // Authentication state
  // Authentication state - now managed by Supabase Auth via useAuth hook
  // These fields are kept for backward compatibility but should not be used directly
  authState: {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    token: null,
  },

  // Image to Code state
  mode: 'edit',
  uploadedImage: null,
  analysisStatus: 'idle',
  analysisError: null,
  currentSchema: null,
  selectedFramework: 'swiftui',
  generatedCode: {
    swiftui: null,
    'jetpack-compose': null,
    'react-native': null,
  },
  activeTab: 'schema',

  // App Flow Builder state
  flowBuilderState: {
    step: 'select-type',
    selectedAppType: null,
    selectedFeatures: [],
    selectedDepth: 'standard',
    generatedFlow: null,
  },

  // App Settings
  appSettings: savedSettings || DEFAULT_SETTINGS,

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

  toggleTheme: () => {
    set((state) => ({
      theme: state.theme === 'light' ? 'dark' : 'light',
    }));
  },

  setZoom: (zoom: number) => {
    set({ zoom: Math.max(0.25, Math.min(2, zoom)) });
  },

  setProjectName: (name: string) => {
    // Validate and sanitize project name
    const sanitizedName = name.trim().slice(0, 100); // Max 100 characters
    set({ projectName: sanitizedName });
    
    // Persist to localStorage
    try {
      const savedState = localStorage.getItem('screenshot-studio-state');
      if (savedState) {
        const state = JSON.parse(savedState);
        state.projectName = sanitizedName;
        localStorage.setItem('screenshot-studio-state', JSON.stringify(state));
      }
    } catch (error) {
      console.error('Failed to persist project name:', error);
    }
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

  // Undo/Redo actions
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

  // Image to Code actions
  setMode: (newMode) => set((state) => {
    const oldMode = state.mode;
    
    // If switching to the same mode, no action needed
    if (oldMode === newMode) return state;
    
    // Cleanup based on the mode we're leaving
    let updates: Partial<AppState> = { mode: newMode };
    
    // Leaving compile mode - reset compilation state
    if (oldMode === 'compile') {
      updates = {
        ...updates,
        uploadedImage: null,
        analysisStatus: 'idle',
        currentSchema: null,
        generatedCode: {
          swiftui: null,
          'jetpack-compose': null,
          'react-native': null,
        },
        activeTab: 'schema',
      };
    }
    
    // Leaving flow mode - keep flow state for potential return
    // but could add a flag to indicate it's stale if needed
    
    // Leaving edit mode - nothing special to clean up
    // Slides are persisted in localStorage
    
    return updates;
  }),

  uploadImage: (imageData) => set({ 
    uploadedImage: imageData,
    analysisStatus: 'uploading'
  }),

  startAnalysis: async () => {
    const { uploadedImage, authState } = get();
    if (!uploadedImage) return;

    // Clear any previous error and begin
    set({ analysisStatus: 'analyzing-layout', analysisError: null });

    try {
      // Upload image to Supabase Storage if authenticated
      let imageUrl = uploadedImage;
      if (authState.isAuthenticated && authState.user && uploadedImage.startsWith('data:')) {
        try {
          // Convert data URL to File
          const response = await fetch(uploadedImage);
          const blob = await response.blob();
          const file = new File([blob], 'screenshot.png', { type: 'image/png' });

          const { storageService } = await import('../services/supabase');
          imageUrl = await storageService.uploadImage(file, authState.user.id);
        } catch (error) {
          console.error('Failed to upload image to Supabase:', error);
          // Continue with local data URL if upload fails
        }
      }

      // Simulate processing delays for UX
      await new Promise(resolve => setTimeout(resolve, 800));
      set({ analysisStatus: 'extracting-text' });

      await new Promise(resolve => setTimeout(resolve, 600));
      set({ analysisStatus: 'identifying-components' });

      await new Promise(resolve => setTimeout(resolve, 700));
      set({ analysisStatus: 'building-schema' });

      // Build schema
      const analysis = analyzeImage(uploadedImage);
      const schema = buildSchema(analysis);

      set({
        currentSchema: schema,
        analysisStatus: 'generating-code'
      });

      await new Promise(resolve => setTimeout(resolve, 500));

      // Generate code for all frameworks
      const swiftuiCode = generateSwiftUI(schema);
      const composeCode = generateJetpackCompose(schema);
      const rnCode = generateReactNative(schema);

      set({ analysisStatus: 'refining-output' });

      await new Promise(resolve => setTimeout(resolve, 400));

      // Refine
      const refinedSwiftUI = refineCode(swiftuiCode, 'swiftui');
      const refinedCompose = refineCode(composeCode, 'jetpack-compose');
      const refinedRN = refineCode(rnCode, 'react-native');

      // Validate
      const validation = validateSchema(schema);

      set({
        generatedCode: {
          swiftui: refinedSwiftUI,
          'jetpack-compose': refinedCompose,
          'react-native': refinedRN,
        },
        analysisStatus: 'complete',
      });

      // Save to Supabase in background if authenticated
      if (authState.isAuthenticated && authState.user) {
        import('../services/supabaseIntegration').then(({ saveImageToCodeToSupabase }) => {
          saveImageToCodeToSupabase(
            imageUrl,
            'multi-framework',
            JSON.stringify({ swiftui: refinedSwiftUI, compose: refinedCompose, rn: refinedRN }),
            validation.warnings.map(w => w.message),
            []
          ).catch(err => {
            console.error('Failed to auto-save image-to-code:', err);
          });
        });
      }
    } catch (error: any) {
      console.error('Analysis failed:', error);
      set({
        analysisStatus: 'error',
        analysisError: error?.message || 'Analysis failed. Please try again.',
      });
    }
  },

  selectFramework: (framework) => set({ selectedFramework: framework }),

  regenerateCode: async () => {
    const { currentSchema } = get();
    if (!currentSchema) return;
    
    set({ analysisStatus: 'generating-code' });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate code for all frameworks
    const swiftuiCode = generateSwiftUI(currentSchema);
    const composeCode = generateJetpackCompose(currentSchema);
    const rnCode = generateReactNative(currentSchema);
    
    set({ analysisStatus: 'refining-output' });
    
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Refine
    const refinedSwiftUI = refineCode(swiftuiCode, 'swiftui');
    const refinedCompose = refineCode(composeCode, 'jetpack-compose');
    const refinedRN = refineCode(rnCode, 'react-native');
    
    set({
      generatedCode: {
        swiftui: refinedSwiftUI,
        'jetpack-compose': refinedCompose,
        'react-native': refinedRN,
      },
      analysisStatus: 'complete',
    });
  },

  resetCompilation: () => set({
    uploadedImage: null,
    analysisStatus: 'idle',
    currentSchema: null,
    generatedCode: {
      swiftui: null,
      'jetpack-compose': null,
      'react-native': null,
    },
    activeTab: 'schema',
  }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  // App Flow Builder actions
  setFlowBuilderState: (updates) => set((state) => ({
    flowBuilderState: { ...state.flowBuilderState, ...updates },
  })),

  generateFlow: () => {
    const state = get();
    const { selectedAppType, selectedDepth, selectedFeatures } = state.flowBuilderState;
    if (!selectedAppType) return state;
    
    const flow = generateAppFlow(selectedAppType, selectedDepth, selectedFeatures);
    
    // Save to Supabase in background (don't block UI)
    if (state.authState.isAuthenticated) {
      import('../services/supabaseIntegration').then(({ saveAppFlowToSupabase }) => {
        saveAppFlowToSupabase().catch(err => {
          console.error('Failed to auto-save flow:', err);
        });
      });
    }
    
    return {
      flowBuilderState: {
        ...state.flowBuilderState,
        generatedFlow: flow,
        step: 'review',
      },
    };
  },

  toggleFlowScreen: (screenId) => set((state) => {
    const { generatedFlow } = state.flowBuilderState;
    if (!generatedFlow) return state;
    
    const updatedScreens = generatedFlow.screens.map((screen) =>
      screen.id === screenId ? { ...screen, isVisible: !screen.isVisible } : screen
    );
    
    return {
      flowBuilderState: {
        ...state.flowBuilderState,
        generatedFlow: {
          ...generatedFlow,
          screens: updatedScreens,
        },
      },
    };
  }),

  reorderFlowScreens: (fromIndex, toIndex) => set((state) => {
    const { generatedFlow } = state.flowBuilderState;
    if (!generatedFlow) return state;
    
    const visibleScreens = generatedFlow.screens.filter((s) => s.isVisible);
    const newScreens = [...visibleScreens];
    const [removed] = newScreens.splice(fromIndex, 1);
    newScreens.splice(toIndex, 0, removed);
    
    // Update order property
    const reorderedScreens = newScreens.map((screen, index) => ({
      ...screen,
      order: index + 1,
    }));
    
    // Merge back with hidden screens
    const allScreens = generatedFlow.screens.map((screen) => {
      const reordered = reorderedScreens.find((s) => s.id === screen.id);
      return reordered || screen;
    });
    
    return {
      flowBuilderState: {
        ...state.flowBuilderState,
        generatedFlow: {
          ...generatedFlow,
          screens: allScreens,
        },
      },
    };
  }),

  addFlowScreen: (screenName) => set((state) => {
    const { generatedFlow } = state.flowBuilderState;
    if (!generatedFlow) return state;
    
    const newScreen = {
      id: uuidv4(),
      name: screenName,
      stageId: 'core',
      required: false,
      explanation: 'Custom screen added by user.',
      order: generatedFlow.screens.length + 1,
      isVisible: true,
    };
    
    return {
      flowBuilderState: {
        ...state.flowBuilderState,
        generatedFlow: {
          ...generatedFlow,
          screens: [...generatedFlow.screens, newScreen],
        },
      },
    };
  }),

  removeFlowScreen: (screenId) => set((state) => {
    const { generatedFlow } = state.flowBuilderState;
    if (!generatedFlow) return state;
    
    const updatedScreens = generatedFlow.screens.filter((screen) => screen.id !== screenId);
    
    return {
      flowBuilderState: {
        ...state.flowBuilderState,
        generatedFlow: {
          ...generatedFlow,
          screens: updatedScreens,
        },
      },
    };
  }),

  convertFlowToSlides: () => set((state) => {
    const { generatedFlow } = state.flowBuilderState;
    if (!generatedFlow) return state;
    
    // Convert each visible screen to a slide
    const newSlides: Slide[] = generatedFlow.screens
      .filter((screen) => screen.isVisible)
      .map((screen) => ({
        id: uuidv4(),
        image: null,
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
        textOverlays: [
          {
            id: uuidv4(),
            type: 'headline' as const,
            text: screen.name,
            position: { x: 50, y: 120 },
            style: {
              fontSize: 48,
              fontWeight: 600,
              color: '#171717',
              align: 'center' as const,
              width: 700,
              padding: 0,
              letterSpacing: -0.5,
              lineHeight: 1.2,
            },
            visible: true,
          },
          {
            id: uuidv4(),
            type: 'subheadline' as const,
            text: screen.explanation,
            position: { x: 50, y: 220 },
            style: {
              fontSize: 18,
              fontWeight: 400,
              color: '#525252',
              align: 'center' as const,
              width: 600,
              padding: 0,
              letterSpacing: 0,
              lineHeight: 1.5,
            },
            visible: true,
          },
        ],
        layout: {
          padding: 60,
          paddingTop: undefined,
          paddingRight: undefined,
          paddingBottom: undefined,
          paddingLeft: undefined,
          alignment: 'center' as const,
          verticalAlignment: 'middle' as const,
          gap: 16,
          maxWidth: undefined,
          contentDistribution: 'start' as const,
        },
        aspectRatio: 'app-store-portrait' as const,
        canvasDimensions: {
          width: 1242,
          height: 2688,
        },
      }));
    
    pushToHistory(newSlides);
    saveSlidesToLocalStorage(newSlides);
    
    return {
      slides: newSlides,
      activeSlideId: newSlides.length > 0 ? newSlides[0].id : null,
      mode: 'edit',
    };
  }),

  resetFlowBuilder: () => set({
    flowBuilderState: {
      step: 'select-type',
      selectedAppType: null,
      selectedFeatures: [],
      selectedDepth: 'standard',
      generatedFlow: null,
    },
  }),

  // Settings actions
  updateSettings: (updates) => set((state) => {
    const newSettings = { ...state.appSettings, ...updates };
    saveSettingsToLocalStorage(newSettings);
    return { appSettings: newSettings };
  }),

  resetSettings: () => {
    saveSettingsToLocalStorage(DEFAULT_SETTINGS);
    set({ appSettings: DEFAULT_SETTINGS });
  },
  
  // Authentication actions - DEPRECATED
  // These are kept for backward compatibility but are no longer used.
  // Use the useAuth() hook directly in components instead.
  login: async (email, password) => {
    set((state) => ({
      authState: { ...state.authState, isLoading: true, error: null }
    }));
    
    try {
      const result = await authLogin({ email, password });
      
      if (result.success && result.user && result.token) {
        set({
          authState: {
            user: result.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            token: result.token,
          }
        });
        return { success: true };
      } else {
        set({
          authState: {
            ...get().authState,
            isLoading: false,
            error: result.error || 'Login failed',
          }
        });
        return { success: false, error: result.error };
      }
    } catch (error) {
      set({
        authState: {
          ...get().authState,
          isLoading: false,
          error: 'Network error. Please check your connection.',
        }
      });
      return { success: false, error: 'Network error' };
    }
  },
  
  register: async (email, password, name) => {
    // DEPRECATED - Use useAuth().signUp() instead
    console.warn('useAppStore.register() is deprecated. Use useAuth().signUp() instead.');
    set((state) => ({
      authState: { ...state.authState, isLoading: true, error: null }
    }));
    
    try {
      const result = await authRegister({ email, password, name });
      
      if (result.success && result.user && result.token) {
        set({
          authState: {
            user: result.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            token: result.token,
          }
        });
        return { success: true };
      } else {
        set({
          authState: {
            ...get().authState,
            isLoading: false,
            error: result.error || 'Registration failed',
          }
        });
        return { success: false, error: result.error };
      }
    } catch (error) {
      set({
        authState: {
          ...get().authState,
          isLoading: false,
          error: 'Network error. Please check your connection.',
        }
      });
      return { success: false, error: 'Network error' };
    }
  },
  
  logout: () => {
    // DEPRECATED - Use useAuth().signOut() instead
    console.warn('useAppStore.logout() is deprecated. Use useAuth().signOut() instead.');
    authLogout();
    set({
      authState: {
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        token: null,
      }
    });
  },

  // Supabase integration actions
  loadSavedFlows: async () => {
    const state = get();
    if (!state.authState.isAuthenticated || !state.authState.user) {
      return [];
    }

    try {
      const { loadAppFlowsFromSupabase } = await import('../services/supabaseIntegration');
      const flows = await loadAppFlowsFromSupabase();
      return flows;
    } catch (error) {
      console.error('Failed to load saved flows:', error);
      return [];
    }
  },

  loadImageToCodeHistory: async () => {
    const state = get();
    if (!state.authState.isAuthenticated || !state.authState.user) {
      return [];
    }

    try {
      const { loadImageToCodeHistoryFromSupabase } = await import('../services/supabaseIntegration');
      const records = await loadImageToCodeHistoryFromSupabase();
      return records;
    } catch (error) {
      console.error('Failed to load image-to-code history:', error);
      return [];
    }
  },

  saveScreenshotProject: async (toast?: any) => {
    const state = get();
    if (!state.authState.isAuthenticated || !state.authState.user) {
      toast?.error('Please sign in to save projects');
      return null;
    }

    try {
      const { saveScreenshotConfigToSupabase } = await import('../services/supabaseIntegration');
      const config = {
        projectName: state.projectName,
        slides: state.slides,
        activeSlideId: state.activeSlideId,
        theme: state.theme,
        appSettings: state.appSettings,
      };
      const saved = await saveScreenshotConfigToSupabase(config, toast);
      return saved;
    } catch (error) {
      console.error('Failed to save screenshot project:', error);
      toast?.error('Failed to save project');
      return null;
    }
  },

  loadScreenshotProjects: async (toast?: any) => {
    const state = get();
    if (!state.authState.isAuthenticated || !state.authState.user) {
      toast?.error('Please sign in to load projects');
      return [];
    }

    try {
      const { loadScreenshotConfigsFromSupabase } = await import('../services/supabaseIntegration');
      const projects = await loadScreenshotConfigsFromSupabase(toast);
      return projects;
    } catch (error) {
      console.error('Failed to load screenshot projects:', error);
      toast?.error('Failed to load projects');
      return [];
    }
  },

  loadProjectById: async (projectId: string, toast?: any) => {
    const state = get();
    if (!state.authState.isAuthenticated || !state.authState.user) {
      toast?.error('Please sign in to load project');
      return null;
    }

    try {
      const { projectService } = await import('../services/supabase');
      const project = await projectService.getById(projectId);
      
      if (project && project.data) {
        // Restore project state
        set({
          projectName: project.name,
          slides: project.data.slides || [],
          activeSlideId: project.data.activeSlideId || null,
          theme: project.data.theme || 'light',
          appSettings: project.data.appSettings || state.appSettings,
        });
        toast?.success('Project loaded successfully');
        return project;
      }
      return null;
    } catch (error) {
      console.error('Failed to load project:', error);
      toast?.error('Failed to load project');
      return null;
    }
  },
}));

// Autosave preferences
let saveTimeout: ReturnType<typeof setTimeout>;
useAppStore.subscribe((state) => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    saveToLocalStorage({
      projectName: state.projectName,
      theme: state.theme,
      activeTemplateId: state.activeTemplateId,
      zoom: state.zoom,
    });
  }, 500);
});

// Auto-sync to Supabase when authenticated (debounced)
import { supabase } from '../lib/supabase';

let supabaseSyncTimeout: ReturnType<typeof setTimeout>;
let currentUser: string | null = null;

// Listen for Supabase auth state changes
supabase.auth.onAuthStateChange((event, session) => {
  currentUser = session?.user?.id || null;
});

useAppStore.subscribe((state) => {
  // Only sync if user is authenticated via Supabase and in edit mode
  if (!currentUser || state.mode !== 'edit') return;
  
  clearTimeout(supabaseSyncTimeout);
  supabaseSyncTimeout = setTimeout(async () => {
    try {
      const { saveScreenshotConfigToSupabase } = await import('../services/supabaseIntegration');
      const config = {
        projectName: state.projectName,
        slides: state.slides,
        activeSlideId: state.activeSlideId,
        theme: state.theme,
        appSettings: state.appSettings,
      };
      // Silent save - no toast notifications for auto-save
      await saveScreenshotConfigToSupabase(config);
      console.log('Auto-saved to Supabase');
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  }, 2000); // Debounce for 2 seconds
});
