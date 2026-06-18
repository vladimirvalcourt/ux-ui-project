import React, { useRef, useState } from 'react';

interface CarouselProps {
  children: React.ReactNode[];
  activeIndex: number;
  onChange: (index: number) => void;
  itemWidth?: number;
  showArrows?: boolean;
  showDots?: boolean;
}

export const Carousel: React.FC<CarouselProps> = ({
  children,
  activeIndex,
  onChange,
  itemWidth = 240,
  showArrows = true,
  showDots = false,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [screenWidth, setScreenWidth] = React.useState(typeof window !== 'undefined' ? window.innerWidth : 0);

  React.useEffect(() => {
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Dynamically adjust item width based on screen size
  const dynamicItemWidth = screenWidth < 640 ? 200 : itemWidth;

  const updateScrollIndicators = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = dynamicItemWidth + 16; // item width + gap
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      // Update scroll indicators after scrolling
      setTimeout(updateScrollIndicators, 300);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, direction: 'left' | 'right') => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scroll(direction);
    }
  };

  const scrollToIndex = (index: number) => {
    if (scrollRef.current) {
      const scrollPosition = index * (dynamicItemWidth + 16);
      scrollRef.current.scrollTo({
        left: scrollPosition,
        behavior: 'smooth',
      });
    }
  };

  React.useEffect(() => {
    scrollToIndex(activeIndex);
  }, [activeIndex]);

  return (
    <div className="relative">
      {/* Left Arrow */}
      {showArrows && canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          onKeyDown={(e) => handleKeyDown(e, 'left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white dark:bg-neutral-800 rounded-full shadow-lg border border-neutral-300 dark:border-neutral-600 flex items-center justify-center hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2"
          aria-label="Scroll left"
          tabIndex={0}
        >
          <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}
      
      {/* Carousel Container */}
      <div
        ref={scrollRef}
        onScroll={updateScrollIndicators}
        className="flex gap-4 overflow-x-auto custom-scrollbar pb-2 snap-x snap-mandatory px-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {children.map((child, index) => (
          <div
            key={index}
            className="shrink-0 snap-start"
            style={{ width: dynamicItemWidth }}
            onClick={() => onChange(index)}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Right Arrow */}
      {showArrows && canScrollRight && (
        <button
          onClick={() => scroll('right')}
          onKeyDown={(e) => handleKeyDown(e, 'right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white dark:bg-neutral-800 rounded-full shadow-lg border border-neutral-300 dark:border-neutral-600 flex items-center justify-center hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2"
          aria-label="Scroll right"
          tabIndex={0}
        >
          <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
      
      {/* Dots Indicator */}
      {showDots && (
        <div className="flex justify-center gap-1.5 mt-3">
          {children.map((_, index) => (
            <button
              key={index}
              onClick={() => onChange(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === activeIndex
                  ? 'bg-neutral-900 dark:bg-neutral-100 w-6'
                  : 'bg-neutral-300 dark:bg-neutral-600 hover:bg-neutral-400 dark:hover:bg-neutral-500'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};