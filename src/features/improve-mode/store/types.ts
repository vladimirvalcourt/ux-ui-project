export interface DesignCritique {
  id: string;
  category: 'spacing' | 'hierarchy' | 'consistency' | 'native-feel' | 'accessibility';
  severity: 'error' | 'warning' | 'suggestion';
  message: string;
  suggestion?: string;
  affectedElement?: string;
  confidence: number;
}

export interface DesignScore {
  overall: number;
  spacing: number;
  hierarchy: number;
  consistency: number;
  nativeFeel: number;
  accessibility: number;
}

export interface ImproveModeState {
  currentCritiques: DesignCritique[];
  currentScore: DesignScore | null;
  
  runCritique: (slide: any) => void; // Will be typed properly when Slide type is imported
  clearCritique: () => void;
}
