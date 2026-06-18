import { v4 as uuidv4 } from 'uuid';
import type { ImageAnalysis } from './visionAnalyzer';
import type { UISchema, UINode, Assumption, Warning, ColorToken, TypographyToken, SpacingToken } from '../../store/types';

/**
 * Converts vision analysis into framework-agnostic UI schema
 */
export function buildSchema(analysis: ImageAnalysis): UISchema {
  const now = new Date().toISOString();
  
  // Build root screen node
  const rootNode: UINode = {
    id: uuidv4(),
    type: 'container',
    label: 'Screen',
    children: buildNodeTree(analysis),
    style: {
      backgroundColor: analysis.dominantColors[0] || '#FFFFFF',
      padding: { top: 16, right: 16, bottom: 16, left: 16 },
    },
    confidence: 0.9,
    inferredProperties: [],
  };
  
  // Extract design tokens
  const colors: ColorToken[] = extractColorTokens(analysis);
  const typography: TypographyToken[] = extractTypographyTokens(analysis);
  const spacing: SpacingToken[] = extractSpacingTokens();
  
  // Generate assumptions
  const assumptions: Assumption[] = generateAssumptions(analysis);
  const warnings: Warning[] = generateWarnings(analysis);
  
  return {
    metadata: {
      sourceImage: 'data:image/png;base64,...', // Would be actual image data
      screenType: analysis.screenType,
      platformHints: analysis.platformHints,
      confidence: 0.85,
      generatedAt: now,
    },
    screen: {
      type: analysis.screenType,
      frameSize: { width: 375, height: 812 }, // iPhone dimensions
      safeAreaInsets: analysis.estimatedSafeAreaInsets,
      statusBarTreatment: 'visible',
      navigationStructure: analysis.hasTabBar ? 'tab-bar' : analysis.hasNavigationBar ? 'nav-bar' : 'none',
    },
    layoutTree: rootNode,
    designTokens: {
      colors,
      typography,
      spacing,
      cornerRadius: [
        { name: 'small', value: 8, usage: 'small' },
        { name: 'medium', value: 12, usage: 'medium' },
        { name: 'large', value: 16, usage: 'large' },
        { name: 'full', value: 999, usage: 'full' },
      ],
      shadows: [
        { name: 'sm', offsetX: 0, offsetY: 1, blur: 2, color: 'rgba(0,0,0,0.05)', elevation: 'low' },
        { name: 'md', offsetX: 0, offsetY: 4, blur: 6, color: 'rgba(0,0,0,0.1)', elevation: 'medium' },
      ],
    },
    assumptions,
    warnings,
  };
}

function buildNodeTree(analysis: ImageAnalysis): UINode[] {
  const nodes: UINode[] = [];
  
  // Add status bar if detected
  if (analysis.layoutRegions.header) {
    nodes.push({
      id: uuidv4(),
      type: 'status-bar',
      label: 'Status Bar',
      style: {},
      confidence: 0.95,
      inferredProperties: [],
    });
  }
  
  // Add navigation bar if present
  if (analysis.hasNavigationBar) {
    nodes.push({
      id: uuidv4(),
      type: 'nav-bar',
      label: 'Navigation Bar',
      style: {
        backgroundColor: analysis.dominantColors[0],
      },
      confidence: 0.9,
      inferredProperties: [],
    });
  }
  
  // Add scroll view for body content
  if (analysis.layoutRegions.body) {
    const scrollView: UINode = {
      id: uuidv4(),
      type: 'scroll-view',
      label: 'Content',
      children: [],
      style: {
        flex: 1,
      },
      confidence: 0.85,
      inferredProperties: [],
    };
    
    // Add text blocks as text nodes
    analysis.textBlocks.forEach((block) => {
      scrollView.children?.push({
        id: uuidv4(),
        type: 'text',
        label: block.text,
        style: {
          fontSize: block.estimatedFontSize,
          textColor: analysis.dominantColors[1] || '#000000',
        },
        position: { x: block.x, y: block.y },
        confidence: block.confidence,
        inferredProperties: [],
      });
    });
    
    // Add image regions
    analysis.imageRegions.forEach((region) => {
      scrollView.children?.push({
        id: uuidv4(),
        type: region.type === 'avatar' ? 'avatar' : 'image',
        label: region.type,
        style: {},
        position: { x: region.x, y: region.y },
        size: { width: region.width, height: region.height },
        confidence: 0.8,
        inferredProperties: [],
      });
    });
    
    nodes.push(scrollView);
  }
  
  // Add tab bar if present
  if (analysis.hasTabBar) {
    nodes.push({
      id: uuidv4(),
      type: 'tab-bar',
      label: 'Tab Bar',
      style: {
        backgroundColor: analysis.dominantColors[0],
      },
      confidence: 0.92,
      inferredProperties: [],
    });
  }
  
  return nodes;
}

function extractColorTokens(analysis: ImageAnalysis): ColorToken[] {
  return analysis.dominantColors.map((color, index) => ({
    name: `color-${index}`,
    value: color,
    usage: index === 0 ? 'background' : index === 1 ? 'text' : 'accent',
  }));
}

function extractTypographyTokens(analysis: ImageAnalysis): TypographyToken[] {
  const sizes = [...new Set(analysis.textBlocks.map(b => b.estimatedFontSize))].sort((a, b) => b - a);
  
  return sizes.map((size, index) => ({
    name: `text-${index}`,
    fontSize: size,
    fontWeight: index === 0 ? 700 : 400,
    lineHeight: size * 1.4,
    letterSpacing: 0,
    usage: index === 0 ? 'h1' : index === 1 ? 'body' : 'caption',
  }));
}

function extractSpacingTokens(): SpacingToken[] {
  return [
    { name: 'xs', value: 4, usage: 'xs' },
    { name: 'sm', value: 8, usage: 'sm' },
    { name: 'md', value: 16, usage: 'md' },
    { name: 'lg', value: 24, usage: 'lg' },
    { name: 'xl', value: 32, usage: 'xl' },
    { name: 'xxl', value: 48, usage: 'xxl' },
  ];
}

function generateAssumptions(analysis: ImageAnalysis): Assumption[] {
  const assumptions: Assumption[] = [
    {
      id: uuidv4(),
      category: 'layout',
      description: 'Detected standard mobile screen layout with header, body, and footer regions',
      confidence: 'high',
    },
    {
      id: uuidv4(),
      category: 'typography',
      description: 'Estimated typography scale based on visual hierarchy and text block sizes',
      confidence: 'medium',
      suggestion: 'Verify font sizes match your design system',
    },
    {
      id: uuidv4(),
      category: 'color',
      description: 'Extracted dominant colors from image - may need refinement for accessibility',
      confidence: 'medium',
      suggestion: 'Check color contrast ratios for WCAG compliance',
    },
  ];
  
  if (analysis.hasTabBar) {
    assumptions.push({
      id: uuidv4(),
      category: 'structure',
      description: 'Detected tab bar navigation pattern at bottom of screen',
      confidence: 'high',
    });
  }
  
  if (analysis.imageRegions.length > 0) {
    assumptions.push({
      id: uuidv4(),
      category: 'assets',
      description: 'Placeholder assets used for detected images and icons',
      confidence: 'low',
      suggestion: 'Replace with actual image assets',
    });
  }
  
  return assumptions;
}

function generateWarnings(analysis: ImageAnalysis): Warning[] {
  const warnings: Warning[] = [
    {
      id: uuidv4(),
      severity: 'warning',
      message: 'Text content extracted using OCR approximation - verify accuracy',
      actionable: true,
    },
    {
      id: uuidv4(),
      severity: 'info',
      message: 'Color values approximated from dominant image colors',
      actionable: false,
    },
  ];
  
  if (analysis.textBlocks.length === 0) {
    warnings.push({
      id: uuidv4(),
      severity: 'warning',
      message: 'No text blocks detected - screen may be image-heavy',
      actionable: true,
    });
  }
  
  return warnings;
}
