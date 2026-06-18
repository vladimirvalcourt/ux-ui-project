import type { Slide, TextOverlay } from '../store/types';

export interface DesignCritique {
  id: string;
  category: 'spacing' | 'hierarchy' | 'consistency' | 'native-feel' | 'accessibility';
  severity: 'error' | 'warning' | 'suggestion';
  message: string;
  suggestion?: string;
  affectedElement?: string;
  confidence: number; // 0-1
}

export interface DesignScore {
  overall: number; // 0-100
  spacing: number;
  hierarchy: number;
  consistency: number;
  nativeFeel: number;
  accessibility: number;
}

/**
 * AI-powered design critique engine
 * Analyzes slides for spacing, hierarchy, consistency, and native platform feel
 */
export function critiqueDesign(slide: Slide): { critiques: DesignCritique[]; score: DesignScore } {
  const critiques: DesignCritique[] = [];
  
  // Check text overlays
  if (slide.textOverlays && slide.textOverlays.length > 0) {
    critiques.push(...analyzeTextHierarchy(slide.textOverlays));
    critiques.push(...analyzeSpacing(slide.textOverlays, slide.layout));
    critiques.push(...analyzeConsistency(slide.textOverlays));
  }
  
  // Check frame appropriateness
  if (slide.frame.type !== 'none') {
    critiques.push(...analyzeNativeFeel(slide));
  }
  
  // Calculate scores
  const score = calculateScores(critiques);
  
  return { critiques, score };
}

function analyzeTextHierarchy(overlays: TextOverlay[]): DesignCritique[] {
  const critiques: DesignCritique[] = [];
  
  if (overlays.length === 0) return critiques;
  
  // Check for proper heading hierarchy
  const fontSizes = overlays.map(o => o.style.fontSize).sort((a, b) => b - a);
  const uniqueSizes = new Set(fontSizes);
  
  if (uniqueSizes.size < overlays.length && overlays.length > 1) {
    // Some texts share the same size - might be intentional, but check for hierarchy
    const hasClearHeading = fontSizes[0] > fontSizes[fontSizes.length - 1] * 1.5;
    
    if (!hasClearHeading && overlays.some(o => o.type === 'headline')) {
      critiques.push({
        id: `hierarchy-${Date.now()}`,
        category: 'hierarchy',
        severity: 'warning',
        message: 'Heading doesn\'t stand out enough from body text',
        suggestion: 'Increase headline size by 40-60% or reduce body text size',
        confidence: 0.75,
      });
    }
  }
  
  // Check for too many font weights
  const fontWeights = new Set(overlays.map(o => o.style.fontWeight));
  if (fontWeights.size > 3) {
    critiques.push({
      id: `weights-${Date.now()}`,
      category: 'consistency',
      severity: 'suggestion',
      message: 'Too many font weights used',
      suggestion: 'Limit to 2-3 weights for better visual consistency',
      confidence: 0.8,
    });
  }
  
  // Check text contrast (basic check)
  overlays.forEach(overlay => {
    const textColor = overlay.style.color;
    // Simple heuristic: very light text on likely light background
    if (textColor.startsWith('#fff') || textColor.startsWith('#f')) {
      critiques.push({
        id: `contrast-${overlay.id}`,
        category: 'accessibility',
        severity: 'warning',
        message: 'Light text may have poor contrast',
        affectedElement: overlay.text.substring(0, 20),
        suggestion: 'Ensure text contrast ratio is at least 4.5:1',
        confidence: 0.6,
      });
    }
  });
  
  return critiques;
}

function analyzeSpacing(overlays: TextOverlay[], layout: Slide['layout']): DesignCritique[] {
  const critiques: DesignCritique[] = [];
  
  if (overlays.length < 2) return critiques;
  
  // Check for consistent spacing between elements
  const positions = overlays.map(o => o.position.y).sort((a, b) => a - b);
  const gaps: number[] = [];
  
  for (let i = 1; i < positions.length; i++) {
    gaps.push(positions[i] - positions[i - 1]);
  }
  
  if (gaps.length > 1) {
    const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    const inconsistentGaps = gaps.filter(g => Math.abs(g - avgGap) > avgGap * 0.3);
    
    if (inconsistentGaps.length > gaps.length * 0.5) {
      critiques.push({
        id: `spacing-${Date.now()}`,
        category: 'spacing',
        severity: 'warning',
        message: 'Inconsistent vertical spacing detected',
        suggestion: `Use consistent spacing (${Math.round(avgGap)}px) between elements`,
        confidence: 0.85,
      });
    }
  }
  
  // Check padding adequacy
  const padding = layout.padding || 60;
  if (padding < 40) {
    critiques.push({
      id: `padding-${Date.now()}`,
      category: 'spacing',
      severity: 'suggestion',
      message: 'Canvas padding seems tight',
      suggestion: 'Consider increasing padding to 60-80px for better breathing room',
      confidence: 0.7,
    });
  }
  
  return critiques;
}

function analyzeConsistency(overlays: TextOverlay[]): DesignCritique[] {
  const critiques: DesignCritique[] = [];
  
  // Check for mixed alignment
  const alignments = new Set(overlays.map(o => o.style.align));
  if (alignments.size > 2) {
    critiques.push({
      id: `align-${Date.now()}`,
      category: 'consistency',
      severity: 'warning',
      message: 'Multiple text alignments used',
      suggestion: 'Stick to 1-2 alignments (typically left or center)',
      confidence: 0.75,
    });
  }
  
  // Check for color consistency
  const colors = new Set(overlays.map(o => o.style.color));
  if (colors.size > 4 && overlays.length < 10) {
    critiques.push({
      id: `colors-${Date.now()}`,
      category: 'consistency',
      severity: 'suggestion',
      message: 'Many different text colors',
      suggestion: 'Limit to 2-3 colors for cohesive design',
      confidence: 0.7,
    });
  }
  
  return critiques;
}

function analyzeNativeFeel(slide: Slide): DesignCritique[] {
  const critiques: DesignCritique[] = [];
  
  // Platform-specific checks
  if (slide.frame.type === 'iphone') {
    // iOS specific
    if (slide.frame.showStatusBar === false && slide.textOverlays.some(o => o.position.y < 100)) {
      critiques.push({
        id: `ios-status-${Date.now()}`,
        category: 'native-feel',
        severity: 'suggestion',
        message: 'Content overlaps with iOS status bar area',
        suggestion: 'Add 44px top padding for iOS status bar',
        confidence: 0.8,
      });
    }
  } else if (slide.frame.type === 'android') {
    // Android specific
    if (slide.frame.showStatusBar === false && slide.textOverlays.some(o => o.position.y < 80)) {
      critiques.push({
        id: `android-status-${Date.now()}`,
        category: 'native-feel',
        severity: 'suggestion',
        message: 'Content overlaps with Android status bar area',
        suggestion: 'Add 24-32px top padding for Android status bar',
        confidence: 0.8,
      });
    }
  }
  
  return critiques;
}

function calculateScores(critiques: DesignCritique[]): DesignScore {
  // Start with perfect scores
  let spacing = 100;
  let hierarchy = 100;
  let consistency = 100;
  let nativeFeel = 100;
  let accessibility = 100;
  
  // Deduct based on critiques
  critiques.forEach(critique => {
    const deduction = critique.severity === 'error' ? 20 : critique.severity === 'warning' ? 10 : 5;
    const weightedDeduction = deduction * critique.confidence;
    
    switch (critique.category) {
      case 'spacing':
        spacing -= weightedDeduction;
        break;
      case 'hierarchy':
        hierarchy -= weightedDeduction;
        break;
      case 'consistency':
        consistency -= weightedDeduction;
        break;
      case 'native-feel':
        nativeFeel -= weightedDeduction;
        break;
      case 'accessibility':
        accessibility -= weightedDeduction;
        break;
    }
  });
  
  // Clamp scores
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  
  const overall = Math.round((spacing + hierarchy + consistency + nativeFeel + accessibility) / 5);
  
  return {
    overall: clamp(overall),
    spacing: clamp(spacing),
    hierarchy: clamp(hierarchy),
    consistency: clamp(consistency),
    nativeFeel: clamp(nativeFeel),
    accessibility: clamp(accessibility),
  };
}

/**
 * Auto-fix suggestions based on critiques
 */
export function generateAutoFixes(critiques: DesignCritique[], slide: Slide): Partial<Slide> {
  const fixes: Partial<Slide> = {};
  
  // Example: Fix spacing issues
  const spacingCritiques = critiques.filter(c => c.category === 'spacing');
  if (spacingCritiques.length > 0) {
    fixes.layout = {
      ...slide.layout,
      padding: Math.max(slide.layout.padding || 60, 60),
    };
  }
  
  return fixes;
}
