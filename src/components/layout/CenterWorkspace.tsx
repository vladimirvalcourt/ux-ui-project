import { useRef, useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import type { Slide } from '../../store/types';
import { CanvasQuickActions } from '../ui/CanvasQuickActions';

const CANVAS_DISPLAY_SCALE = 0.22;

function getFrameStyle(frame: Slide['frame']): {
  borderRadius: string;
  border: string;
  boxShadow: string;
  padding: string;
} {
  const color = frame.color;
  const borderWidth = frame.borderWidth || 7;
  const customBorderRadius = frame.borderRadius;
  
  // Calculate shadow intensity (0-100%)
  const shadowIntensity = frame.shadowIntensity || 50;
  const shadowOpacity = shadowIntensity / 100;
  
  switch (frame.type) {
    case 'iphone':
      return {
        borderRadius: customBorderRadius ? `${customBorderRadius}px` : '36px',
        border: `${borderWidth}px solid ${color}`,
        boxShadow: frame.shadow
          ? `0 ${30 * shadowOpacity}px ${60 * shadowOpacity}px rgba(0,0,0,${0.18 * shadowOpacity}), 0 ${12 * shadowOpacity}px ${24 * shadowOpacity}px rgba(0,0,0,${0.12 * shadowOpacity})`
          : 'none',
        padding: '4px',
      };
    case 'android':
      return {
        borderRadius: customBorderRadius ? `${customBorderRadius}px` : '20px',
        border: `${borderWidth}px solid ${color}`,
        boxShadow: frame.shadow
          ? `0 ${24 * shadowOpacity}px ${48 * shadowOpacity}px rgba(0,0,0,${0.16 * shadowOpacity}), 0 ${10 * shadowOpacity}px ${20 * shadowOpacity}px rgba(0,0,0,${0.1 * shadowOpacity})`
          : 'none',
        padding: '3px',
      };
    case 'tablet':
      return {
        borderRadius: customBorderRadius ? `${customBorderRadius}px` : '18px',
        border: `${borderWidth}px solid ${color}`,
        boxShadow: frame.shadow
          ? `0 ${30 * shadowOpacity}px ${60 * shadowOpacity}px rgba(0,0,0,${0.2 * shadowOpacity}), 0 ${12 * shadowOpacity}px ${24 * shadowOpacity}px rgba(0,0,0,${0.14 * shadowOpacity})`
          : 'none',
        padding: '6px',
      };
    case 'mac':
      return {
        borderRadius: customBorderRadius ? `${customBorderRadius}px` : '12px',
        border: `${borderWidth}px solid ${color}`,
        boxShadow: frame.shadow
          ? `0 ${40 * shadowOpacity}px ${80 * shadowOpacity}px rgba(0,0,0,${0.25 * shadowOpacity}), 0 ${16 * shadowOpacity}px ${32 * shadowOpacity}px rgba(0,0,0,${0.18 * shadowOpacity})`
          : 'none',
        padding: '0px',
      };
    default:
      return {
        borderRadius: '0px',
        border: 'none',
        boxShadow: 'none',
        padding: '0px',
      };
  }
}

function SlideCanvas({ slide }: { slide: Slide }) {
  const { setSelectedTextOverlay, selectedTextOverlayId } = useAppStore();

  const displayWidth = slide.canvasDimensions.width * CANVAS_DISPLAY_SCALE;
  const displayHeight = slide.canvasDimensions.height * CANVAS_DISPLAY_SCALE;
  const scaleFactor = displayWidth / slide.canvasDimensions.width;

  const frameStyle = getFrameStyle(slide.frame);

  const handleTextClick = (e: React.MouseEvent, overlayId: string) => {
    e.stopPropagation();
    setSelectedTextOverlay(overlayId);
  };

  const handleCanvasClick = () => {
    setSelectedTextOverlay(null);
  };

  return (
    <div
      className="relative bg-white dark:bg-neutral-800 rounded-lg overflow-hidden transition-shadow duration-200"
      style={{
        width: displayWidth,
        height: displayHeight,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)',
      }}
      onClick={handleCanvasClick}
    >
      {/* Background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: slide.background.type === 'solid'
              ? slide.background.color
              : undefined,
            background: slide.background.type === 'gradient' && slide.background.gradient
              ? `${slide.background.gradient.type === 'radial' ? 'radial-gradient' : 'linear-gradient'}(${slide.background.gradient.angle}deg, ${slide.background.gradient.start}, ${slide.background.gradient.end})`
              : undefined,
            backgroundImage: slide.background.type === 'image' && slide.background.image
              ? `url(${slide.background.image.url})`
              : undefined,
            backgroundSize: slide.background.type === 'image' ? 'cover' : undefined,
            backgroundPosition: slide.background.type === 'image' ? 'center' : undefined,
            opacity: (slide.background.opacity ?? 100) / 100,
            filter: slide.background.blur ? `blur(${slide.background.blur}px)` : undefined,
            backgroundBlendMode: slide.background.type === 'image' && slide.background.image?.blendMode
              ? slide.background.image.blendMode
              : undefined,
          }}
        />

        {/* Pattern Overlay */}
        {slide.background.type === 'pattern' && slide.background.pattern && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              opacity: slide.background.pattern.opacity,
              backgroundImage: slide.background.pattern.type === 'dots'
                ? `radial-gradient(circle, ${slide.background.pattern.color} 1px, transparent 1px)`
                : slide.background.pattern.type === 'grid'
                  ? `linear-gradient(to right, ${slide.background.pattern.color} 1px, transparent 1px), linear-gradient(to bottom, ${slide.background.pattern.color} 1px, transparent 1px)`
                  : slide.background.pattern.type === 'lines'
                    ? `repeating-linear-gradient(45deg, ${slide.background.pattern.color} 0px, ${slide.background.pattern.color} 1px, transparent 1px, transparent ${slide.background.pattern.size * 2}px)`
                    : `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' fill='${slide.background.pattern.color}'/%3E%3C/svg%3E")`,
              backgroundSize: slide.background.pattern.type === 'dots'
                ? `${slide.background.pattern.size * 2}px ${slide.background.pattern.size * 2}px`
                : slide.background.pattern.type === 'grid'
                  ? `${slide.background.pattern.size}px ${slide.background.pattern.size}px`
                  : undefined,
            }}
          />
        )}

        {/* Content Area with Layout */}
        <div
          className="absolute inset-0 flex"
          style={{
            paddingTop: Math.round((slide.layout.paddingTop ?? slide.layout.padding) * scaleFactor),
            paddingRight: Math.round((slide.layout.paddingRight ?? slide.layout.padding) * scaleFactor),
            paddingBottom: Math.round((slide.layout.paddingBottom ?? slide.layout.padding) * scaleFactor),
            paddingLeft: Math.round((slide.layout.paddingLeft ?? slide.layout.padding) * scaleFactor),
            gap: Math.round((slide.layout.gap || 16) * scaleFactor),
            maxWidth: slide.layout.maxWidth ? slide.layout.maxWidth * scaleFactor : undefined,
            margin: slide.layout.maxWidth ? '0 auto' : undefined,
            alignItems:
              slide.layout.verticalAlignment === 'top'
                ? 'flex-start'
                : slide.layout.verticalAlignment === 'bottom'
                  ? 'flex-end'
                  : 'center',
            justifyContent:
              slide.layout.alignment === 'left'
                ? 'flex-start'
                : slide.layout.alignment === 'right'
                  ? 'flex-end'
                  : 'center',
            alignContent: slide.layout.contentDistribution === 'space-between'
              ? 'space-between'
              : slide.layout.contentDistribution === 'space-around'
                ? 'space-around'
                : slide.layout.contentDistribution === 'space-evenly'
                  ? 'space-evenly'
                  : undefined,
          }}
        >
          {/* Device Frame + Image */}
          {slide.image && (
            <div
              style={{
                ...frameStyle,
                maxWidth: '90%',
                maxHeight: '95%',
                overflow: 'hidden',
                backgroundColor: slide.frame.type !== 'none' ? slide.frame.color : undefined,
              }}
            >
              <img
                src={slide.image}
                alt=""
                className="w-full h-full object-cover block"
                style={{ borderRadius: '2px' }}
                draggable={false}
                loading="eager"
              />
            </div>
          )}
        </div>

        {/* Text Overlays */}
        {slide.textOverlays.map((overlay) => {
          if (!overlay.visible) return null;
          const isSelected = selectedTextOverlayId === overlay.id;

          // Build text shadow CSS
          const textShadowCSS = overlay.style.textShadow
            ? `${overlay.style.textShadow.offsetX}px ${overlay.style.textShadow.offsetY}px ${overlay.style.textShadow.blur}px ${overlay.style.textShadow.color}`
            : 'none';

          // Build background badge styles
          const bgStyle = overlay.style.background?.enabled ? {
            backgroundColor: overlay.style.background.color,
            borderRadius: overlay.style.background.borderRadius * scaleFactor,
            padding: overlay.style.background.padding * scaleFactor,
            opacity: overlay.style.background.opacity,
          } : {};

          return (
            <div
              key={overlay.id}
              className={`absolute cursor-pointer transition-outline duration-100 ${
                isSelected
                  ? 'outline outline-2 outline-accent-500 outline-offset-2'
                  : 'hover:outline hover:outline-1 hover:outline-neutral-400 hover:outline-offset-1'
              }`}
              style={{
                left: overlay.position.x * scaleFactor,
                top: overlay.position.y * scaleFactor,
                fontSize: overlay.style.fontSize * scaleFactor,
                fontWeight: overlay.style.fontWeight,
                color: overlay.style.color,
                textAlign: overlay.style.align,
                width: overlay.style.width * scaleFactor,
                padding: overlay.style.padding * scaleFactor,
                letterSpacing: overlay.style.letterSpacing * scaleFactor,
                lineHeight: overlay.style.lineHeight,
                fontFamily: overlay.style.fontFamily ? `'${overlay.style.fontFamily}', sans-serif` : "'Inter', sans-serif",
                textTransform: overlay.style.textTransform || 'none',
                opacity: (overlay.style.opacity ?? 100) / 100,
                transform: overlay.style.rotation ? `rotate(${overlay.style.rotation}deg)` : undefined,
                textShadow: textShadowCSS,
                maxWidth: overlay.style.maxWidth ? overlay.style.maxWidth * scaleFactor : undefined,
                ...bgStyle,
              }}
              onClick={(e) => handleTextClick(e, overlay.id)}
            >
              {overlay.text}
            </div>
          );
        })}
    </div>
  );
}

export default function CenterWorkspace() {
  const { slides, activeSlideId, zoom, setZoom } = useAppStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeSlide = slides.find((s) => s.id === activeSlideId);

  // Keyboard shortcuts for zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          setZoom(Math.min(zoom + 0.1, 2));
        } else if (e.key === '-') {
          e.preventDefault();
          setZoom(Math.max(zoom - 0.1, 0.25));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoom, setZoom]);

  if (!activeSlide) {
    return (
      <main className="flex-1 bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center">
        <div className="text-center max-w-xs">
          <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-neutral-200/60 dark:bg-neutral-800/60 flex items-center justify-center">
            <svg className="w-10 h-10 text-neutral-400 dark:text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-body font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
            No Slide Selected
          </h3>
          <p className="text-caption text-neutral-500 dark:text-neutral-400 leading-relaxed mb-4">
            Upload a screenshot or select a slide from the left panel to start editing.
          </p>
          <button
            onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}
            className="btn-primary inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload Image
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-neutral-100 dark:bg-neutral-950 relative overflow-hidden flex flex-col">
      {/* Canvas Area */}
      <div
        ref={scrollRef}
        className="flex-1 flex items-center justify-center overflow-auto custom-scrollbar"
        style={{ padding: '40px' }}
      >
        <SlideCanvas slide={activeSlide} />
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 shadow-sm px-1.5 py-1">
        <button
          onClick={() => setZoom(zoom - 0.1)}
          className="btn-icon !p-1"
          disabled={zoom <= 0.25}
          aria-label="Zoom out"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
          </svg>
        </button>
        <button
          onClick={() => setZoom(1)}
          className="text-micro font-medium text-neutral-600 dark:text-neutral-400 min-w-[36px] text-center hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors px-1"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          onClick={() => setZoom(zoom + 0.1)}
          className="btn-icon !p-1"
          disabled={zoom >= 2}
          aria-label="Zoom in"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <div className="w-px h-4 bg-neutral-200 dark:bg-neutral-700 mx-0.5" />
        <button
          onClick={() => setZoom(1)}
          className="text-micro font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors px-1.5 py-0.5"
        >
          Fit
        </button>
      </div>

      {/* Canvas Info */}
      <div className="absolute bottom-4 left-4 text-micro text-neutral-400 dark:text-neutral-500 bg-white/80 dark:bg-neutral-900/80 rounded px-2 py-1">
        {activeSlide.canvasDimensions.width} x {activeSlide.canvasDimensions.height}
      </div>

      {/* Quick Actions Toolbar */}
      <CanvasQuickActions />
    </main>
  );
}
