import { create } from 'zustand';
import type { ImproveModeState, DesignCritique, DesignScore } from './types';
import { critiqueDesign } from '../services/designCritique';

export const useImproveModeStore = create<ImproveModeState>((set) => ({
  currentCritiques: [],
  currentScore: null,

  runCritique: (slide) => {
    const result = critiqueDesign(slide);
    set({
      currentCritiques: result.critiques,
      currentScore: result.score,
    });
  },

  clearCritique: () => set({
    currentCritiques: [],
    currentScore: null,
  }),
}));
