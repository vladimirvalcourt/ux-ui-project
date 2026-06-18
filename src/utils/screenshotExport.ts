import html2canvas from 'html2canvas';

/**
 * Export canvas as PNG screenshot
 */
export async function exportAsPNG(elementId: string, filename: string = 'screenshot.png'): Promise<void> {
  const element = document.getElementById(elementId);
  
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found`);
  }

  try {
    const canvas = await html2canvas(element, {
      backgroundColor: null,
      scale: 2, // High resolution
      useCORS: true,
      logging: false,
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    console.error('Failed to export as PNG:', error);
    throw error;
  }
}

/**
 * Export canvas as JPG screenshot
 */
export async function exportAsJPG(
  elementId: string, 
  filename: string = 'screenshot.jpg',
  quality: number = 0.9
): Promise<void> {
  const element = document.getElementById(elementId);
  
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found`);
  }

  try {
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false,
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/jpeg', quality);
    link.click();
  } catch (error) {
    console.error('Failed to export as JPG:', error);
    throw error;
  }
}

/**
 * Generate App Store screenshot templates
 */
export interface AppStoreTemplate {
  name: string;
  dimensions: { width: number; height: number };
  label: string;
}

export const APP_STORE_TEMPLATES: AppStoreTemplate[] = [
  {
    name: 'iphone-6.5',
    dimensions: { width: 1284, height: 2778 },
    label: 'iPhone 6.5" (App Store)',
  },
  {
    name: 'iphone-5.5',
    dimensions: { width: 1242, height: 2208 },
    label: 'iPhone 5.5" (App Store)',
  },
  {
    name: 'ipad-pro',
    dimensions: { width: 2048, height: 2732 },
    label: 'iPad Pro 12.9" (App Store)',
  },
];

/**
 * Create marketing creative with device frame and background
 */
export async function generateStoreCreative(
  elementId: string,
  template: AppStoreTemplate,
  options?: {
    backgroundColor?: string;
    addDeviceFrame?: boolean;
    addShadow?: boolean;
  }
): Promise<void> {
  const element = document.getElementById(elementId);
  
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found`);
  }

  try {
    // Capture the element
    const sourceCanvas = await html2canvas(element, {
      backgroundColor: options?.backgroundColor || '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false,
    });

    // Create final canvas with template dimensions
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = template.dimensions.width;
    finalCanvas.height = template.dimensions.height;
    
    const ctx = finalCanvas.getContext('2d');
    if (!ctx) throw new Error('Could not get canvas context');

    // Fill background
    ctx.fillStyle = options?.backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

    // Calculate centering
    const sourceAspect = sourceCanvas.width / sourceCanvas.height;
    const targetAspect = template.dimensions.width / template.dimensions.height;
    
    let drawWidth, drawHeight, offsetX, offsetY;
    
    if (sourceAspect > targetAspect) {
      // Source is wider
      drawWidth = template.dimensions.width * 0.8;
      drawHeight = drawWidth / sourceAspect;
      offsetX = (template.dimensions.width - drawWidth) / 2;
      offsetY = (template.dimensions.height - drawHeight) / 2;
    } else {
      // Source is taller
      drawHeight = template.dimensions.height * 0.8;
      drawWidth = drawHeight * sourceAspect;
      offsetX = (template.dimensions.width - drawWidth) / 2;
      offsetY = (template.dimensions.height - drawHeight) / 2;
    }

    // Add shadow if requested
    if (options?.addShadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 20;
    }

    // Draw the captured content
    ctx.drawImage(sourceCanvas, offsetX, offsetY, drawWidth, drawHeight);

    // Download
    const link = document.createElement('a');
    link.download = `${template.name}-creative.png`;
    link.href = finalCanvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    console.error('Failed to generate store creative:', error);
    throw error;
  }
}
