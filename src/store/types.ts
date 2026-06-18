export interface TextOverlay {
  id: string;
  type: 'headline' | 'subheadline' | 'badge';
  text: string;
  position: { x: number; y: number };
  style: {
    fontSize: number;
    fontWeight: number;
    color: string;
    align: 'left' | 'center' | 'right';
    width: number;
    padding: number;
    letterSpacing: number;
    lineHeight: number;
    fontFamily?: string;
    textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
    opacity?: number;
    rotation?: number;
    textShadow?: {
      offsetX: number;
      offsetY: number;
      blur: number;
      color: string;
    };
    background?: {
      enabled: boolean;
      color: string;
      borderRadius: number;
      padding: number;
      opacity: number;
    };
    verticalAlign?: 'top' | 'middle' | 'bottom';
    maxWidth?: number;
  };
  visible: boolean;
}

export interface Slide {
  id: string;
  image: string | null;
  frame: {
    type: 'iphone' | 'android' | 'tablet' | 'mac' | 'none';
    color: string;
    shadow: boolean;
    shadowIntensity?: number;
    borderWidth?: number;
    borderRadius?: number;
    orientation?: 'portrait' | 'landscape';
    showStatusBar?: boolean;
    showNotch?: boolean;
  };
  background: {
    type: 'solid' | 'gradient' | 'image' | 'pattern';
    color: string;
    gradient?: {
      start: string;
      end: string;
      angle: number;
      type?: 'linear' | 'radial';
      stops?: Array<{ color: string; position: number }>;
    };
    image?: {
      url: string;
      opacity: number;
      blendMode?: 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten';
    };
    pattern?: {
      type: 'dots' | 'grid' | 'noise' | 'lines';
      color: string;
      opacity: number;
      size: number;
    };
    opacity?: number;
    blur?: number;
  };
  textOverlays: TextOverlay[];
  layout: {
    padding: number;
    paddingTop?: number;
    paddingRight?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    alignment: 'left' | 'center' | 'right';
    verticalAlignment: 'top' | 'middle' | 'bottom';
    gap?: number;
    maxWidth?: number;
    contentDistribution?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
  };
  aspectRatio: 'app-store-portrait' | 'google-play-phone' | 'tablet' | 'custom';
  canvasDimensions: {
    width: number;
    height: number;
  };
}

export interface TemplatePreset {
  id: string;
  name: string;
  description: string;
  apply: (existingSlide?: Slide) => Partial<Slide>;
}

// ============================================
// Image to Native Code Types
// ============================================

// Intermediate UI Schema (framework-agnostic)
export interface UISchema {
  metadata: {
    sourceImage: string;
    screenType: ScreenType;
    platformHints: PlatformHint[];
    confidence: number;
    generatedAt: string;
  };
  
  screen: {
    type: ScreenType;
    frameSize: { width: number; height: number };
    safeAreaInsets?: { top: number; bottom: number; left: number; right: number };
    statusBarTreatment: 'visible' | 'hidden' | 'transparent';
    navigationStructure?: 'tab-bar' | 'nav-bar' | 'drawer' | 'none';
  };
  
  layoutTree: UINode;
  
  designTokens: {
    colors: ColorToken[];
    typography: TypographyToken[];
    spacing: SpacingToken[];
    cornerRadius: CornerRadiusToken[];
    shadows: ShadowToken[];
  };
  
  assumptions: Assumption[];
  warnings: Warning[];
}

export type ScreenType = 
  | 'splash' 
  | 'onboarding' 
  | 'auth' 
  | 'dashboard' 
  | 'profile' 
  | 'settings' 
  | 'detail' 
  | 'list' 
  | 'form' 
  | 'marketing' 
  | 'unknown';

export type PlatformHint = 'ios' | 'android' | 'cross-platform';

export interface UINode {
  id: string;
  type: NodeType;
  label?: string;
  children?: UINode[];
  style: NodeStyle;
  position?: { x: number; y: number };
  size?: { width: number; height: number };
  confidence: number;
  inferredProperties: InferredProperty[];
}

export type NodeType = 
  | 'container' 
  | 'scroll-view' 
  | 'text' 
  | 'image' 
  | 'button' 
  | 'card' 
  | 'list-item' 
  | 'avatar' 
  | 'icon' 
  | 'divider' 
  | 'input' 
  | 'badge' 
  | 'hero-block' 
  | 'nav-bar' 
  | 'tab-bar' 
  | 'status-bar';

export interface NodeStyle {
  backgroundColor?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  letterSpacing?: number;
  padding?: { top: number; right: number; bottom: number; left: number };
  margin?: { top: number; right: number; bottom: number; left: number };
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  shadow?: { offsetX: number; offsetY: number; blur: number; color: string };
  opacity?: number;
  alignment?: 'start' | 'center' | 'end' | 'stretch';
  direction?: 'vertical' | 'horizontal';
  gap?: number;
  flex?: number;
}

export interface ColorToken {
  name: string;
  value: string;
  usage: 'primary' | 'secondary' | 'background' | 'surface' | 'text' | 'border' | 'accent';
  role?: 'success' | 'warning' | 'error' | 'info';
}

export interface TypographyToken {
  name: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
  usage: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label' | 'button';
}

export interface SpacingToken {
  name: string;
  value: number;
  usage: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
}

export interface CornerRadiusToken {
  name: string;
  value: number;
  usage: 'small' | 'medium' | 'large' | 'full';
}

export interface ShadowToken {
  name: string;
  offsetX: number;
  offsetY: number;
  blur: number;
  spread?: number;
  color: string;
  elevation: 'low' | 'medium' | 'high';
}

export interface Assumption {
  id: string;
  category: 'layout' | 'typography' | 'color' | 'behavior' | 'structure' | 'assets';
  description: string;
  confidence: 'high' | 'medium' | 'low';
  affectedNodes?: string[];
  suggestion?: string;
}

export interface Warning {
  id: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  actionable?: boolean;
  nodeIds?: string[];
}

export interface InferredProperty {
  property: string;
  value: any;
  reason: string;
  confidence: number;
}

// Framework-specific generated code
export interface GeneratedCode {
  framework: Framework;
  code: string;
  files: CodeFile[];
  dependencies: string[];
  notes: string[];
}

export type Framework = 'swiftui' | 'jetpack-compose' | 'react-native';

export interface CodeFile {
  path: string;
  content: string;
  language: 'swift' | 'kotlin' | 'typescript' | 'jsx';
}

export type AnalysisStatus = 
  | 'idle' 
  | 'uploading' 
  | 'analyzing-layout' 
  | 'extracting-text' 
  | 'identifying-components' 
  | 'building-schema' 
  | 'generating-code' 
  | 'refining-output' 
  | 'complete' 
  | 'error';

// ============================================
// App Flow Builder Types
// ============================================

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
  name: string; // e.g., "Entry", "Setup", "Core Experience", "Account"
  description: string;
  order: number;
}

export interface FlowScreen {
  id: string;
  name: string; // e.g., "Splash Screen", "Welcome", "Onboarding"
  stageId: string;
  required: boolean;
  explanation: string; // Why this screen exists in plain language
  order: number;
  isVisible: boolean; // Can be toggled off by user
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
}

export interface AppState {
  projectName: string;
  theme: 'light' | 'dark';
  slides: Slide[];
  activeSlideId: string | null;
  selectedTextOverlayId: string | null;
  templates: TemplatePreset[];
  activeTemplateId: string;
  zoom: number;

  // Authentication state
  authState: AuthState;

  // Image to Code state
  mode: 'create' | 'edit' | 'improve' | 'export' | 'compile' | 'flow' | 'chat';
  uploadedImage: string | null;
  analysisStatus: AnalysisStatus;
  analysisError: string | null;
  currentSchema: UISchema | null;
  selectedFramework: Framework;
  generatedCode: Record<Framework, GeneratedCode | null>;
  activeTab: 'schema' | 'code' | 'assumptions';

  // App Flow Builder state
  flowBuilderState: AppFlowBuilderState;

  // App Settings
  appSettings: AppSettings;

  addSlide: (image?: string) => void;
  deleteSlide: (id: string) => void;
  duplicateSlide: (id: string) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  setActiveSlide: (id: string) => void;
  updateSlide: (id: string, updates: Partial<Slide>) => void;
  applyTemplate: (templateId: string) => void;
  toggleTheme: () => void;
  setZoom: (zoom: number) => void;
  setProjectName: (name: string) => void;
  setSelectedTextOverlay: (id: string | null) => void;
  initializeDemoSlides: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  
  // Image to Code actions
  setMode: (mode: 'edit' | 'improve' | 'compile' | 'flow' | 'chat') => void;
  uploadImage: (imageData: string) => void;
  startAnalysis: () => Promise<void>;
  selectFramework: (framework: Framework) => void;
  regenerateCode: () => Promise<void>;
  resetCompilation: () => void;
  setActiveTab: (tab: 'schema' | 'code' | 'assumptions') => void;
  
  // App Flow Builder actions
  setFlowBuilderState: (updates: Partial<AppFlowBuilderState>) => void;
  generateFlow: () => void;
  toggleFlowScreen: (screenId: string) => void;
  reorderFlowScreens: (fromIndex: number, toIndex: number) => void;
  addFlowScreen: (screenName: string) => void;
  removeFlowScreen: (screenId: string) => void;
  convertFlowToSlides: () => void;
  resetFlowBuilder: () => void;
  
  // Settings actions
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetSettings: () => void;
  
  // Authentication actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  
  // Supabase integration
  loadSavedFlows: () => Promise<any[]>;
  loadImageToCodeHistory: () => Promise<any[]>;
}

// ============================================
// App Settings Types
// ============================================

export type ExportFormat = 'png' | 'jpg' | 'webp';
export type DeviceFrame = 'iphone' | 'android' | 'tablet' | 'mac' | 'none';
export type ScreenshotResolution = 'standard' | 'high' | 'ultra';
export type AIProvider = 'openai' | 'anthropic' | 'google' | 'custom';
export type DesignStyle = 'minimal' | 'premium' | 'bold' | 'editorial';
export type OutputTarget = 'image' | 'swiftui' | 'react-native' | 'jetpack-compose';

// ============================================
// Authentication Types
// ============================================

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  token: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  name: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}

export interface AppSettings {
  // Export preferences
  defaultExportFormat: ExportFormat;
  exportQuality: number; // 0-100 for jpg/webp
  includeWatermark: boolean;
  watermarkText?: string;
  watermarkPosition: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'center';
  watermarkOpacity: number; // 0-100
  
  // Device frame defaults
  defaultDeviceFrame: DeviceFrame;
  defaultOrientation: 'portrait' | 'landscape';
  defaultFrameColor: string;
  showStatusBar: boolean;
  showNotch: boolean;
  
  // Resolution preferences
  screenshotResolution: ScreenshotResolution;
  customWidth?: number;
  customHeight?: number;
  
  // AI provider settings
  aiProvider: AIProvider;
  openaiApiKey?: string;
  anthropicApiKey?: string;
  googleApiKey?: string;
  customApiEndpoint?: string;
  customApiKey?: string;
  
  // Design style defaults
  preferredDesignStyle: DesignStyle;
  defaultBackgroundColor: string;
  defaultTextColor: string;
  defaultFontFamily?: string;
  
  // Flow starter defaults
  defaultAppType: AppType | null;
  defaultFlowDepth: FlowDepth;
  defaultFeatures: AppFeature[];
  
  // Output target
  defaultOutputTarget: OutputTarget;
  
  // UI/UX preferences
  autoSaveEnabled: boolean;
  autoSaveInterval: number; // seconds
  showTips: boolean;
  enableAnimations: boolean;
  compactMode: boolean;
}
