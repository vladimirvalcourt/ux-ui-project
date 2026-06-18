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

export interface ScreenshotStudioState {
  slides: Slide[];
  activeSlideId: string | null;
  selectedTextOverlayId: string | null;
  activeTemplateId: string;
  zoom: number;
  
  addSlide: (image?: string) => void;
  deleteSlide: (id: string) => void;
  duplicateSlide: (id: string) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  setActiveSlide: (id: string) => void;
  updateSlide: (id: string, updates: Partial<Slide>) => void;
  applyTemplate: (templateId: string) => void;
  setZoom: (zoom: number) => void;
  setSelectedTextOverlay: (id: string | null) => void;
  initializeDemoSlides: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}
