// Screenshot Studio Feature - Public API
export { useScreenshotStore } from './store/screenshotSlice';
export type { Slide, TextOverlay, TemplatePreset, ScreenshotStudioState } from './store/types';
export { SlideCard } from './components/SlideCard';
export { Carousel } from './components/Carousel';
export { PresetManager } from './components/PresetManager';
export { CanvasQuickActions } from './components/CanvasQuickActions';
export { exportSlideAsPNG, exportAllSlidesAsZIP, exportSingleSlide } from './services/slideExporter';
