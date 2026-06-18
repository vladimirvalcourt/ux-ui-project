import React from 'react';
import type { Slide } from '@/store/types';

interface SlideCardProps {
  slide: Slide;
  index: number;
  isActive: boolean;
  onClick: () => void;
  onDuplicate: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
}

export const SlideCard: React.FC<SlideCardProps> = ({
  slide,
  index,
  isActive,
  onClick,
  onDuplicate,
  onDelete,
}) => {
  return (
    <div
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Select slide ${index + 1}${slide.textOverlays.length > 0 ? ` with ${slide.textOverlays.length} text overlays` : ''}`}
      aria-pressed={isActive}
      className={`group relative rounded-xl border-2 cursor-pointer transition-all duration-150 overflow-hidden ${
        isActive
          ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800 shadow-lift'
          : 'border-transparent hover:border-neutral-200 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 shadow-card shadow-card-hover'
      }`}
    >
      {/* Thumbnail */}
      <div className="w-full h-40 bg-neutral-100 dark:bg-neutral-800 relative overflow-hidden">
        {slide.image ? (
          <img
            src={slide.image}
            alt=""
            className="w-full h-full object-cover"
            draggable={false}
            loading="lazy"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              backgroundColor: slide.background.type === 'solid'
                ? slide.background.color
                : slide.background.type === 'image' && slide.background.image
                  ? 'transparent'
                  : undefined,
              backgroundImage: slide.background.type === 'gradient' && slide.background.gradient
                ? `${slide.background.gradient.type === 'radial' ? 'radial-gradient' : 'linear-gradient'}(${slide.background.gradient.angle}deg, ${slide.background.gradient.start}, ${slide.background.gradient.end})`
                : slide.background.type === 'image' && slide.background.image
                  ? `url(${slide.background.image})`
                  : undefined,
              backgroundSize: slide.background.type === 'image' ? 'cover' : undefined,
              backgroundPosition: slide.background.type === 'image' ? 'center' : undefined,
            }}
          />
        )}

        {/* Overlay with actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 dark:group-hover:bg-white/5 transition-colors flex items-start justify-end p-2 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto z-[5]">
          <div className="flex gap-1">
            <button
              onClick={onDuplicate}
              className="p-2.5 bg-white/90 dark:bg-neutral-800/90 backdrop-blur-sm rounded-md text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2"
              title="Duplicate slide"
              aria-label="Duplicate slide"
              tabIndex={-1}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
            <button
              onClick={onDelete}
              className="p-2.5 bg-white/90 dark:bg-neutral-800/90 backdrop-blur-sm rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              title="Delete slide"
              aria-label="Delete slide"
              tabIndex={-1}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Active indicator */}
        {isActive && (
          <div className="absolute top-2 left-2 px-2 py-1 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-[10px] font-semibold rounded-md shadow-sm">
            Active
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-semibold text-neutral-700 dark:text-neutral-200 truncate">
            Slide {index + 1}
          </p>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            {slide.textOverlays.length} text{slide.textOverlays.length !== 1 ? 's' : ''}
          </span>
        </div>
        
        {slide.textOverlays.length > 0 && (
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
            {slide.textOverlays[0].text}
          </p>
        )}

        {/* Frame type badge */}
        <div className="flex items-center gap-1.5 pt-1">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[10px] font-medium text-neutral-700 dark:text-neutral-200">
            {slide.frame.type === 'none' ? 'No frame' : slide.frame.type.charAt(0).toUpperCase() + slide.frame.type.slice(1)}
          </span>
          {slide.frame.orientation && slide.frame.type !== 'none' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[10px] font-medium text-neutral-700 dark:text-neutral-200">
              {slide.frame.orientation === 'portrait' ? '↕' : '↔'} {slide.frame.orientation}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
