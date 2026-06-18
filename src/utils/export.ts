import type { Slide } from '../store/types';
import { toPng, toJpeg } from 'html-to-image';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useAppStore } from '../store/useAppStore';

/**
 * Creates a temporary off-screen DOM element that renders the slide
 * at full export resolution, then captures it as PNG/JPG/WebP via html-to-image.
 */
export async function exportSlide(slide: Slide): Promise<Blob> {
  const { appSettings } = useAppStore.getState();
  const { width, height } = slide.canvasDimensions;
  
  // Validate canvas dimensions
  if (!width || !height || width <= 0 || height <= 0) {
    throw new Error('Invalid canvas dimensions');
  }
  
  // Apply resolution multiplier based on settings
  let renderWidth = width;
  let renderHeight = height;
  
  if (appSettings.screenshotResolution === 'high') {
    renderWidth *= 2;
    renderHeight *= 2;
  } else if (appSettings.screenshotResolution === 'ultra') {
    renderWidth *= 3;
    renderHeight *= 3;
  }
  
  // Use custom dimensions if set
  if (appSettings.customWidth && appSettings.customHeight) {
    renderWidth = appSettings.customWidth;
    renderHeight = appSettings.customHeight;
  }

  // Create off-screen container
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-99999px';
  container.style.top = '0';
  container.style.width = `${renderWidth}px`;
  container.style.height = `${renderHeight}px`;
  container.style.overflow = 'hidden';
  document.body.appendChild(container);

  // Inner render container
  const inner = document.createElement('div');
  inner.style.position = 'relative';
  inner.style.width = `${width}px`;
  inner.style.height = `${height}px`;
  inner.style.overflow = 'hidden';
  inner.style.fontFamily = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

  // Background
  if (slide.background.type === 'solid') {
    inner.style.backgroundColor = slide.background.color;
  } else if (slide.background.type === 'gradient' && slide.background.gradient) {
    inner.style.background = `linear-gradient(${slide.background.gradient.angle}deg, ${slide.background.gradient.start}, ${slide.background.gradient.end})`;
  }

  // Device frame + image
  if (slide.image) {
    const frameEl = document.createElement('div');
    frameEl.style.position = 'absolute';
    frameEl.style.inset = '0';
    frameEl.style.display = 'flex';
    frameEl.style.alignItems = slide.layout.verticalAlignment === 'top'
      ? 'flex-start'
      : slide.layout.verticalAlignment === 'bottom'
        ? 'flex-end'
        : 'center';
    frameEl.style.justifyContent = slide.layout.alignment === 'left'
      ? 'flex-start'
      : slide.layout.alignment === 'right'
        ? 'flex-end'
        : 'center';
    frameEl.style.padding = `${slide.layout.padding * (width / 1242)}px`;

    const img = document.createElement('img');
    img.src = slide.image;
    img.style.maxWidth = '100%';
    img.style.maxHeight = '100%';
    img.style.objectFit = 'contain';
    img.style.display = 'block';

    if (slide.frame.type !== 'none') {
      const frameBorder = getFrameBorder(slide.frame.type, slide.frame.color);
      img.style.borderRadius = frameBorder.radius;
      img.style.border = frameBorder.border;
      if (slide.frame.shadow) {
        img.style.boxShadow = '0 25px 60px rgba(0,0,0,0.25), 0 10px 20px rgba(0,0,0,0.15)';
      }
    }

    frameEl.appendChild(img);
    inner.appendChild(frameEl);
  }

  // Text overlays
  for (const overlay of slide.textOverlays) {
    if (!overlay.visible) continue;

    const textEl = document.createElement('div');
    textEl.style.position = 'absolute';
    textEl.style.left = `${overlay.position.x * (width / 1242)}px`;
    textEl.style.top = `${overlay.position.y * (height / 2688)}px`;
    textEl.style.fontSize = `${overlay.style.fontSize * (width / 1242)}px`;
    textEl.style.fontWeight = String(overlay.style.fontWeight);
    textEl.style.color = overlay.style.color;
    textEl.style.textAlign = overlay.style.align;
    textEl.style.width = `${overlay.style.width * (width / 1242)}px`;
    textEl.style.padding = `${overlay.style.padding * (width / 1242)}px`;
    textEl.style.letterSpacing = `${overlay.style.letterSpacing}px`;
    textEl.style.lineHeight = String(overlay.style.lineHeight);
    textEl.textContent = overlay.text;

    // Badge styling
    if (overlay.type === 'badge') {
      textEl.style.display = 'inline-block';
      textEl.style.borderRadius = '6px';
      textEl.style.backgroundColor = overlay.style.color;
      textEl.style.color = '#ffffff';
    }

    inner.appendChild(textEl);
  }

  container.appendChild(inner);

  try {
    // Wait for images to load
    await new Promise<void>((resolve) => {
      const images = inner.querySelectorAll('img');
      if (images.length === 0) {
        resolve();
        return;
      }
      let loaded = 0;
      images.forEach((img) => {
        if (img.complete) {
          loaded++;
          if (loaded === images.length) resolve();
        } else {
          img.addEventListener('load', () => {
            loaded++;
            if (loaded === images.length) resolve();
          });
          img.addEventListener('error', () => {
            loaded++;
            if (loaded === images.length) resolve();
          });
        }
      });
    });

    const { appSettings } = useAppStore.getState();
    
    // Choose export format based on settings
    let dataUrl: string;
    const exportOptions = {
      width: renderWidth,
      height: renderHeight,
      pixelRatio: 1,
      cacheBust: true,
      backgroundColor: slide.background.color,
      quality: appSettings.exportQuality / 100,
    };
    
    if (appSettings.defaultExportFormat === 'jpg') {
      dataUrl = await toJpeg(inner, exportOptions);
    } else if (appSettings.defaultExportFormat === 'webp') {
      // WebP not supported by html-to-image, fallback to PNG
      dataUrl = await toPng(inner, exportOptions);
    } else {
      dataUrl = await toPng(inner, exportOptions);
    }

    const response = await fetch(dataUrl);
    const blob = await response.blob();
    
    // Validate blob was created successfully
    if (!blob || blob.size === 0) {
      throw new Error('Failed to generate image blob');
    }
    
    return blob;
  } catch (error) {
    throw new Error(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  } finally {
    // Always clean up DOM
    try {
      if (document.body.contains(container)) {
        document.body.removeChild(container);
      }
    } catch (cleanupError) {
      console.warn('Cleanup warning:', cleanupError);
    }
  }
}

function getFrameBorder(
  type: Slide['frame']['type'],
  color: string
): { radius: string; border: string } {
  switch (type) {
    case 'iphone':
      return { radius: '40px', border: `8px solid ${color}` };
    case 'android':
      return { radius: '24px', border: `6px solid ${color}` };
    case 'tablet':
      return { radius: '20px', border: `10px solid ${color}` };
    default:
      return { radius: '0px', border: 'none' };
  }
}

export async function exportAllSlidesAsZIP(slides: Slide[]): Promise<void> {
  const { appSettings } = useAppStore.getState();
  const zip = new JSZip();
  const extension = appSettings.defaultExportFormat === 'jpg' ? 'jpg' : 'png';

  for (let i = 0; i < slides.length; i++) {
    const blob = await exportSlide(slides[i]);
    zip.file(`screenshot-${i + 1}.${extension}`, blob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, `app-store-screenshots.${extension === 'jpg' ? 'zip' : 'zip'}`);
}

export async function exportSingleSlide(slide: Slide, index: number): Promise<void> {
  const { appSettings } = useAppStore.getState();
  const extension = appSettings.defaultExportFormat === 'jpg' ? 'jpg' : 'png';
  const blob = await exportSlide(slide);
  saveAs(blob, `screenshot-${index + 1}.${extension}`);
}
