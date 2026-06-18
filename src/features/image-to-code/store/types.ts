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

export interface ImageToCodeState {
  uploadedImage: string | null;
  analysisStatus: AnalysisStatus;
  currentSchema: UISchema | null;
  selectedFramework: Framework;
  generatedCode: Record<Framework, GeneratedCode | null>;
  activeTab: 'schema' | 'code' | 'assumptions';
  
  uploadImage: (imageData: string) => void;
  startAnalysis: () => Promise<void>;
  selectFramework: (framework: Framework) => void;
  regenerateCode: () => Promise<void>;
  resetCompilation: () => void;
  setActiveTab: (tab: 'schema' | 'code' | 'assumptions') => void;
}
