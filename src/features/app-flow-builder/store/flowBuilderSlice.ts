import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { AppFlowBuilderState } from './types';
import { generateAppFlow } from '../services/flowGenerator';

export const useFlowBuilderStore = create<AppFlowBuilderState>((set) => ({
  step: 'select-type',
  selectedAppType: null,
  selectedFeatures: [],
  selectedDepth: 'standard',
  generatedFlow: null,

  setStep: (step) => set({ step }),

  selectAppType: (appType) => set({ selectedAppType: appType }),

  toggleFeature: (feature) => set((state) => ({
    selectedFeatures: state.selectedFeatures.includes(feature)
      ? state.selectedFeatures.filter((f) => f !== feature)
      : [...state.selectedFeatures, feature],
  })),

  selectDepth: (depth) => set({ selectedDepth: depth }),

  generateFlow: () => set((state) => {
    const { selectedAppType, selectedDepth, selectedFeatures } = state;
    if (!selectedAppType) return state;
    
    const flow = generateAppFlow(selectedAppType, selectedDepth, selectedFeatures);
    return {
      generatedFlow: flow,
      step: 'review',
    };
  }),

  toggleFlowScreen: (screenId) => set((state) => {
    const { generatedFlow } = state;
    if (!generatedFlow) return state;
    
    const updatedScreens = generatedFlow.screens.map((screen) =>
      screen.id === screenId ? { ...screen, isVisible: !screen.isVisible } : screen
    );
    
    return {
      generatedFlow: {
        ...generatedFlow,
        screens: updatedScreens,
      },
    };
  }),

  reorderFlowScreens: (fromIndex, toIndex) => set((state) => {
    const { generatedFlow } = state;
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
      generatedFlow: {
        ...generatedFlow,
        screens: allScreens,
      },
    };
  }),

  addFlowScreen: (screenName) => set((state) => {
    const { generatedFlow } = state;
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
      generatedFlow: {
        ...generatedFlow,
        screens: [...generatedFlow.screens, newScreen],
      },
    };
  }),

  removeFlowScreen: (screenId) => set((state) => {
    const { generatedFlow } = state;
    if (!generatedFlow) return state;
    
    const updatedScreens = generatedFlow.screens.filter((screen) => screen.id !== screenId);
    
    return {
      generatedFlow: {
        ...generatedFlow,
        screens: updatedScreens,
      },
    };
  }),

  // Note: convertFlowToSlides requires cross-feature coordination
  // This should be handled at the app level or via event emission
  convertFlowToSlides: () => {
    console.warn('convertFlowToSlides requires integration with screenshot store');
    // Implementation will be in app-level orchestrator
  },

  resetFlowBuilder: () => set({
    step: 'select-type',
    selectedAppType: null,
    selectedFeatures: [],
    selectedDepth: 'standard',
    generatedFlow: null,
  }),
}));
