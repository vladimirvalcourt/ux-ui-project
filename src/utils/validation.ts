import type { Slide, TextOverlay } from '../store/types';

/**
 * Component Validation Utilities
 * Provides type-safe validation and default value handling
 * Inspired by OpenUI's Zod schema approach
 */

// Validation helpers
const isInRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};

const isValidHexColor = (color: string): boolean => {
  return /^#([0-9A-F]{3}){1,2}$/i.test(color);
};

const isValidURL = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Frame validation
export const validateFrame = (frame: Slide['frame']): Slide['frame'] => {
  const validTypes = ['iphone', 'android', 'tablet', 'mac', 'none'] as const;
  const validOrientations = ['portrait', 'landscape'] as const;

  return {
    ...frame,
    type: validTypes.includes(frame.type) ? frame.type : 'iphone',
    color: isValidHexColor(frame.color) ? frame.color : '#1a1a1a',
    shadow: typeof frame.shadow === 'boolean' ? frame.shadow : true,
    shadowIntensity: isInRange(frame.shadowIntensity || 50, 0, 100) ? frame.shadowIntensity : 50,
    borderWidth: isInRange(frame.borderWidth || 7, 2, 20) ? frame.borderWidth : 7,
    borderRadius: frame.borderRadius && isInRange(frame.borderRadius, 0, 50) ? frame.borderRadius : undefined,
    orientation: frame.orientation && validOrientations.includes(frame.orientation) ? frame.orientation : 'portrait',
    showStatusBar: typeof frame.showStatusBar === 'boolean' ? frame.showStatusBar : false,
    showNotch: typeof frame.showNotch === 'boolean' ? frame.showNotch : false,
  };
};

// Background validation
export const validateBackground = (background: Slide['background']): Slide['background'] => {
  const validTypes = ['solid', 'gradient', 'image', 'pattern'] as const;
  const validBlendModes = ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten'] as const;
  const validPatternTypes = ['dots', 'grid', 'noise', 'lines'] as const;
  const validGradientTypes = ['linear', 'radial'] as const;

  const validated: Slide['background'] = {
    ...background,
    type: validTypes.includes(background.type) ? background.type : 'solid',
    color: isValidHexColor(background.color) ? background.color : '#fafafa',
    opacity: isInRange(background.opacity || 100, 0, 100) ? background.opacity : 100,
    blur: isInRange(background.blur || 0, 0, 50) ? background.blur : 0,
  };

  // Validate gradient
  if (validated.type === 'gradient' && validated.gradient) {
    validated.gradient = {
      ...validated.gradient,
      start: isValidHexColor(validated.gradient.start) ? validated.gradient.start : '#667eea',
      end: isValidHexColor(validated.gradient.end) ? validated.gradient.end : '#764ba2',
      angle: isInRange(validated.gradient.angle, 0, 360) ? validated.gradient.angle : 135,
      type: validated.gradient.type && validGradientTypes.includes(validated.gradient.type)
        ? validated.gradient.type
        : 'linear',
    };
  }

  // Validate image
  if (validated.type === 'image' && validated.image) {
    validated.image = {
      ...validated.image,
      url: validated.image.url || '',
      opacity: isInRange(validated.image.opacity, 0, 100) ? validated.image.opacity : 100,
      blendMode: validated.image.blendMode && validBlendModes.includes(validated.image.blendMode)
        ? validated.image.blendMode
        : 'normal',
    };
  }

  // Validate pattern
  if (validated.type === 'pattern' && validated.pattern) {
    validated.pattern = {
      ...validated.pattern,
      type: validPatternTypes.includes(validated.pattern.type) ? validated.pattern.type : 'dots',
      color: isValidHexColor(validated.pattern.color) ? validated.pattern.color : '#000000',
      opacity: isInRange(validated.pattern.opacity, 0, 100) ? validated.pattern.opacity : 50,
      size: isInRange(validated.pattern.size, 4, 100) ? validated.pattern.size : 20,
    };
  }

  return validated;
};

// Layout validation
export const validateLayout = (layout: Slide['layout']): Slide['layout'] => {
  const validAlignments = ['left', 'center', 'right'] as const;
  const validVerticalAlignments = ['top', 'middle', 'bottom'] as const;
  const validDistributions = ['start', 'center', 'end', 'space-between', 'space-around', 'space-evenly'] as const;

  return {
    ...layout,
    padding: isInRange(layout.padding, 0, 200) ? layout.padding : 60,
    paddingTop: layout.paddingTop !== undefined && isInRange(layout.paddingTop, 0, 200) ? layout.paddingTop : undefined,
    paddingRight: layout.paddingRight !== undefined && isInRange(layout.paddingRight, 0, 200) ? layout.paddingRight : undefined,
    paddingBottom: layout.paddingBottom !== undefined && isInRange(layout.paddingBottom, 0, 200) ? layout.paddingBottom : undefined,
    paddingLeft: layout.paddingLeft !== undefined && isInRange(layout.paddingLeft, 0, 200) ? layout.paddingLeft : undefined,
    alignment: validAlignments.includes(layout.alignment) ? layout.alignment : 'center',
    verticalAlignment: validVerticalAlignments.includes(layout.verticalAlignment) ? layout.verticalAlignment : 'middle',
    gap: isInRange(layout.gap || 16, 0, 100) ? layout.gap : 16,
    maxWidth: layout.maxWidth && isInRange(layout.maxWidth, 100, 3000) ? layout.maxWidth : undefined,
    contentDistribution: layout.contentDistribution && validDistributions.includes(layout.contentDistribution)
      ? layout.contentDistribution
      : 'start',
  };
};

// Text overlay validation
export const validateTextOverlay = (overlay: TextOverlay): TextOverlay => {
  const validTypes = ['headline', 'subheadline', 'badge'] as const;
  const validAligns = ['left', 'center', 'right'] as const;
  const validTransforms = ['none', 'uppercase', 'lowercase', 'capitalize'] as const;
  const validVerticalAligns = ['top', 'middle', 'bottom'] as const;

  return {
    ...overlay,
    type: validTypes.includes(overlay.type) ? overlay.type : 'headline',
    text: overlay.text || 'New text',
    position: {
      x: typeof overlay.position.x === 'number' ? overlay.position.x : 0,
      y: typeof overlay.position.y === 'number' ? overlay.position.y : 0,
    },
    style: {
      ...overlay.style,
      fontSize: isInRange(overlay.style.fontSize, 8, 200) ? overlay.style.fontSize : 48,
      fontWeight: isInRange(overlay.style.fontWeight, 100, 900) ? overlay.style.fontWeight : 700,
      color: isValidHexColor(overlay.style.color) ? overlay.style.color : '#000000',
      align: validAligns.includes(overlay.style.align) ? overlay.style.align : 'center',
      width: isInRange(overlay.style.width, 50, 2000) ? overlay.style.width : 400,
      padding: isInRange(overlay.style.padding, 0, 100) ? overlay.style.padding : 16,
      letterSpacing: isInRange(overlay.style.letterSpacing, -5, 20) ? overlay.style.letterSpacing : 0,
      lineHeight: isInRange(overlay.style.lineHeight, 0.8, 3) ? overlay.style.lineHeight : 1.4,
      fontFamily: overlay.style.fontFamily || undefined,
      textTransform: overlay.style.textTransform && validTransforms.includes(overlay.style.textTransform)
        ? overlay.style.textTransform
        : 'none',
      opacity: isInRange(overlay.style.opacity || 100, 0, 100) ? overlay.style.opacity : 100,
      rotation: overlay.style.rotation && isInRange(overlay.style.rotation, -180, 180) ? overlay.style.rotation : undefined,
      maxWidth: overlay.style.maxWidth && isInRange(overlay.style.maxWidth, 50, 2000) ? overlay.style.maxWidth : undefined,
      verticalAlign: overlay.style.verticalAlign && validVerticalAligns.includes(overlay.style.verticalAlign)
        ? overlay.style.verticalAlign
        : 'middle',
    },
    visible: typeof overlay.visible === 'boolean' ? overlay.visible : true,
  };
};

// Full slide validation
export const validateSlide = (slide: Slide): Slide => {
  return {
    ...slide,
    frame: validateFrame(slide.frame),
    background: validateBackground(slide.background),
    layout: validateLayout(slide.layout),
    textOverlays: slide.textOverlays.map(validateTextOverlay),
  };
};

// Preset validation (for import/export)
export interface PresetData {
  name?: string;
  description?: string;
  frame?: Partial<Slide['frame']>;
  background?: Partial<Slide['background']>;
  layout?: Partial<Slide['layout']>;
}

export const validatePreset = (data: unknown): PresetData | null => {
  if (!data || typeof data !== 'object') {
    return null;
  }

  const preset = data as PresetData;
  const validated: PresetData = {};

  if (preset.name && typeof preset.name === 'string') {
    validated.name = preset.name.slice(0, 100); // Limit length
  }

  if (preset.description && typeof preset.description === 'string') {
    validated.description = preset.description.slice(0, 500);
  }

  if (preset.frame && typeof preset.frame === 'object') {
    validated.frame = validateFrame({
      type: 'iphone',
      color: '#1a1a1a',
      shadow: true,
      ...preset.frame,
    } as Slide['frame']);
  }

  if (preset.background && typeof preset.background === 'object') {
    validated.background = validateBackground({
      type: 'solid',
      color: '#fafafa',
      ...preset.background,
    } as Slide['background']);
  }

  if (preset.layout && typeof preset.layout === 'object') {
    validated.layout = validateLayout({
      padding: 60,
      alignment: 'center',
      verticalAlignment: 'middle',
      ...preset.layout,
    } as Slide['layout']);
  }

  return Object.keys(validated).length > 0 ? validated : null;
};
