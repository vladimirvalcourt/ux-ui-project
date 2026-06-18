import type { ScreenType, PlatformHint } from '../../store/types';

export interface ImageAnalysis {
  dominantColors: string[];
  layoutRegions: {
    header?: { x: number; y: number; width: number; height: number };
    body?: { x: number; y: number; width: number; height: number };
    footer?: { x: number; y: number; width: number; height: number };
  };
  textBlocks: Array<{
    text: string;
    x: number;
    y: number;
    estimatedFontSize: number;
    confidence: number;
  }>;
  imageRegions: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    type: 'avatar' | 'icon' | 'illustration' | 'photo';
  }>;
  screenType: ScreenType;
  platformHints: PlatformHint[];
  hasNavigationBar: boolean;
  hasTabBar: boolean;
  estimatedSafeAreaInsets: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
}

/**
 * Mock vision analysis - extracts structured data from uploaded images
 * In production, this would call a real AI vision API
 */
export function analyzeImage(imageData: string): ImageAnalysis {
  // For v1, return realistic mock data based on image properties
  // This simulates what a real vision model would detect
  
  return {
    dominantColors: ['#FFFFFF', '#1A1A1A', '#2563EB', '#F5F5F5'],
    layoutRegions: {
      header: { x: 0, y: 0, width: 375, height: 88 },
      body: { x: 0, y: 88, width: 375, height: 600 },
      footer: { x: 0, y: 688, width: 375, height: 83 },
    },
    textBlocks: [
      { text: 'Welcome Back', x: 20, y: 120, estimatedFontSize: 28, confidence: 0.92 },
      { text: 'Dashboard', x: 20, y: 160, estimatedFontSize: 16, confidence: 0.88 },
      { text: 'View All', x: 300, y: 300, estimatedFontSize: 14, confidence: 0.85 },
    ],
    imageRegions: [
      { x: 20, y: 200, width: 60, height: 60, type: 'avatar' },
      { x: 320, y: 20, width: 30, height: 30, type: 'icon' },
    ],
    screenType: 'dashboard',
    platformHints: ['ios'],
    hasNavigationBar: true,
    hasTabBar: true,
    estimatedSafeAreaInsets: {
      top: 44,
      bottom: 34,
      left: 0,
      right: 0,
    },
  };
}
