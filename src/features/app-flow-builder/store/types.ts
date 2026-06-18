export type AppType = 
  | 'fintech'
  | 'marketplace'
  | 'social'
  | 'wellness'
  | 'creator'
  | 'saas'
  | 'ecommerce'
  | 'education'
  | 'productivity'
  | 'healthcare'
  | 'travel'
  | 'food-delivery'
  | 'dating'
  | 'gaming'
  | 'news-media'
  | 'custom';

export type FlowDepth = 'minimal' | 'standard' | 'full';

export type AppFeature = 
  | 'auth'
  | 'profiles'
  | 'chat'
  | 'payments'
  | 'notifications'
  | 'search'
  | 'bookmarks'
  | 'subscriptions'
  | 'onboarding'
  | 'admin'
  | 'analytics'
  | 'location'
  | 'camera'
  | 'social-sharing';

export interface FlowStage {
  id: string;
  name: string;
  description: string;
  order: number;
}

export interface FlowScreen {
  id: string;
  name: string;
  stageId: string;
  required: boolean;
  explanation: string;
  order: number;
  isVisible: boolean;
}

export interface GeneratedFlow {
  id: string;
  appType: AppType;
  depth: FlowDepth;
  features: AppFeature[];
  stages: FlowStage[];
  screens: FlowScreen[];
  generatedAt: string;
}

export interface AppFlowBuilderState {
  step: 'select-type' | 'configure' | 'review';
  selectedAppType: AppType | null;
  selectedFeatures: AppFeature[];
  selectedDepth: FlowDepth;
  generatedFlow: GeneratedFlow | null;
  
  setStep: (step: 'select-type' | 'configure' | 'review') => void;
  selectAppType: (appType: AppType) => void;
  toggleFeature: (feature: AppFeature) => void;
  selectDepth: (depth: FlowDepth) => void;
  generateFlow: () => void;
  toggleFlowScreen: (screenId: string) => void;
  reorderFlowScreens: (fromIndex: number, toIndex: number) => void;
  addFlowScreen: (screenName: string) => void;
  removeFlowScreen: (screenId: string) => void;
  convertFlowToSlides: () => void;
  resetFlowBuilder: () => void;
}
