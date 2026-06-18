import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';

export const CanvasQuickActions: React.FC = () => {
  const { activeSlideId, updateSlide, slides } = useAppStore();
  
  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const toolbarRef = useRef<HTMLDivElement>(null);
  
  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };
  
  
  const activeSlide = slides.find(s => s.id === activeSlideId);

  // Initialize position to bottom center on mount
  useEffect(() => {
    if (!activeSlide || !toolbarRef.current) return;
    
    const rect = toolbarRef.current.getBoundingClientRect();
    // Position at bottom center of viewport
    setPosition({
      x: (window.innerWidth - rect.width) / 2,
      y: window.innerHeight - rect.height - 24, // 24px from bottom
    });
  }, [activeSlide]);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag if clicking on the toolbar itself, not buttons
    if ((e.target as HTMLElement).closest('button')) return;
    
    setIsDragging(true);
    const rect = toolbarRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !toolbarRef.current) return;
    
    // Get viewport dimensions
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    // Calculate new position relative to viewport
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    // Constrain within viewport bounds
    const maxX = viewportWidth - toolbarRef.current.offsetWidth;
    const maxY = viewportHeight - toolbarRef.current.offsetHeight;
    
    setPosition({
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY)),
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (!isDragging) return;
    
    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [isDragging]);

  if (!activeSlide) return null;

  const toggleOrientation = () => {
    const currentOrientation = activeSlide.frame.orientation || 'portrait';
    const newOrientation = currentOrientation === 'portrait' ? 'landscape' : 'portrait';
    
    // Swap dimensions when toggling orientation
    const newDimensions = {
      width: activeSlide.canvasDimensions.height,
      height: activeSlide.canvasDimensions.width,
    };
    
    updateSlide(activeSlideId!, {
      frame: { ...activeSlide.frame, orientation: newOrientation },
      canvasDimensions: newDimensions,
    });
  };

  const toggleShadow = () => {
    updateSlide(activeSlideId!, {
      frame: { ...activeSlide.frame, shadow: !activeSlide.frame.shadow },
    });
  };

  const resetBackground = () => {
    updateSlide(activeSlideId!, {
      background: {
        type: 'solid',
        color: '#fafafa',
        opacity: 100,
        blur: 0,
      },
    });
  };

  const centerLayout = () => {
    updateSlide(activeSlideId!, {
      layout: {
        ...activeSlide.layout,
        alignment: 'center',
        verticalAlignment: 'middle',
        contentDistribution: 'start',
      },
    });
  };

  return (
    <div
      ref={toolbarRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      className={`fixed transition-all duration-200 ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${
        isMinimized ? 'w-auto' : ''
      }`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'none',
        zIndex: 1000,
      }}
    >
      {/* Minimized State - Show only toggle button */}
      {isMinimized ? (
        <button
          onClick={() => setIsMinimized(false)}
          onKeyDown={(e) => handleKeyDown(e, () => setIsMinimized(false))}
          className="flex items-center gap-2 px-3 py-2 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm rounded-xl border border-neutral-200 dark:border-neutral-700 shadow-float hover:shadow-float-intense transition-shadow focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100 focus:ring-offset-2"
          title="Expand quick actions"
          aria-label="Expand toolbar"
          tabIndex={0}
        >
          <svg className="w-4 h-4 text-accent-600 dark:text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
          <span className="text-micro font-medium text-accent-600 dark:text-accent-400">Quick Actions</span>
        </button>
      ) : (
        /* Expanded State - Full toolbar */
        <div className="flex items-center gap-2 px-3 py-2 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm rounded-xl border border-neutral-200 dark:border-neutral-700 shadow-float">
          {/* Minimize Button */}
          <button
            onClick={() => setIsMinimized(true)}
            onKeyDown={(e) => handleKeyDown(e, () => setIsMinimized(true))}
            className="p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors group focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100 focus:ring-offset-2"
            title="Minimize toolbar"
            aria-label="Minimize toolbar"
            tabIndex={0}
          >
            <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-400 group-hover:text-accent-600 dark:group-hover:text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-700" />
      {/* Orientation Toggle */}
      <button
        onClick={toggleOrientation}
        onKeyDown={(e) => handleKeyDown(e, toggleOrientation)}
        className="flex items-center gap-2 px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors group focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2"
        title={`Switch to ${activeSlide.frame.orientation === 'portrait' ? 'landscape' : 'portrait'}`}
        aria-label="Toggle orientation"
        tabIndex={0}
      >
        <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-400 group-hover:text-accent-600 dark:group-hover:text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          {activeSlide.frame.orientation === 'portrait' ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
          )}
        </svg>
        <span className="text-micro font-medium text-neutral-600 dark:text-neutral-400 group-hover:text-accent-600 dark:group-hover:text-accent-400">
          {activeSlide.frame.orientation === 'portrait' ? 'Portrait' : 'Landscape'}
        </span>
      </button>

      <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-700" />

      {/* Shadow Toggle */}
      <button
        onClick={toggleShadow}
        onKeyDown={(e) => handleKeyDown(e, toggleShadow)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors group focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100 focus:ring-offset-2 ${
          activeSlide.frame.shadow
            ? 'bg-accent-50 dark:bg-accent-950/20 text-accent-600 dark:text-accent-400'
            : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
        }`}
        title="Toggle device shadow"
        aria-label="Toggle shadow"
        tabIndex={0}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <span className="text-micro font-medium">Shadow</span>
      </button>

      <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-700" />

      {/* Reset Background */}
      <button
        onClick={resetBackground}
        onKeyDown={(e) => handleKeyDown(e, resetBackground)}
        className="flex items-center gap-2 px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors group focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2"
        title="Reset background to default"
        aria-label="Reset background"
        tabIndex={0}
      >
        <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-400 group-hover:text-accent-600 dark:group-hover:text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        <span className="text-micro font-medium text-neutral-600 dark:text-neutral-400 group-hover:text-accent-600 dark:group-hover:text-accent-400">
          Reset BG
        </span>
      </button>

          <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-700" />

          {/* Center Layout */}
          <button
            onClick={centerLayout}
            onKeyDown={(e) => handleKeyDown(e, centerLayout)}
            className="flex items-center gap-2 px-3 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors group focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2"
            title="Center all content"
            aria-label="Center layout"
            tabIndex={0}
          >
            <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-400 group-hover:text-accent-600 dark:group-hover:text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
            <span className="text-micro font-medium text-neutral-600 dark:text-neutral-400 group-hover:text-accent-600 dark:group-hover:text-accent-400">
              Center
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
