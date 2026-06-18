import { useRef, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { Carousel } from '../ui/Carousel';
import { SlideCard } from '../ui/SlideCard';
import { compressImage, validateImageFile } from '../../lib/imageUtils';
import { Toast } from '../../shared/components/ui/Toast';

export default function LeftSidebar() {
  const {
    slides,
    activeSlideId,
    setActiveSlide,
    addSlide,
    deleteSlide,
    duplicateSlide,
  } = useAppStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleFileUpload = async (files: FileList) => {
    setIsUploading(true);
    let successCount = 0;
    let errorCount = 0;
    
    for (const file of Array.from(files)) {
      // Validate file
      const validation = validateImageFile(file);
      if (!validation.valid) {
        errorCount++;
        continue;
      }

      try {
        // Compress image
        const compressedDataUrl = await compressImage(file, 1920, 1920, 0.85);
        addSlide(compressedDataUrl);
        successCount++;
      } catch (error) {
        console.error('Failed to process image:', error);
        errorCount++;
      }
    }

    // Show feedback toast
    if (successCount > 0) {
      setToastMessage({
        message: `Successfully added ${successCount} image${successCount > 1 ? 's' : ''}`,
        type: 'success',
      });
      setTimeout(() => setToastMessage(null), 3000);
    }
    
    if (errorCount > 0) {
      setToastMessage({
        message: `${errorCount} file${errorCount > 1 ? 's' : ''} failed to upload`,
        type: 'error',
      });
      setTimeout(() => setToastMessage(null), 3000);
    }
    
    setIsUploading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  return (
    <aside className="w-[280px] bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 flex flex-col shrink-0">
      {/* Import Section */}
      <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
        <button
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          disabled={isUploading}
          className={`w-full px-4 py-4 border-2 border-dashed rounded-xl transition-all duration-150 text-caption ${
            isUploading
              ? 'border-neutral-300 dark:border-neutral-600 bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-not-allowed'
              : isDragOver
                ? 'border-accent-500 bg-accent-50 dark:bg-accent-950/20 text-accent-600 dark:text-accent-400 shadow-md'
                : 'border-neutral-200 dark:border-neutral-700 text-neutral-500 dark:text-neutral-400 hover:border-neutral-300 dark:hover:border-neutral-600 hover:text-neutral-600 dark:hover:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
          }`}
        >
          <div className="flex flex-col items-center gap-2">
            {isUploading ? (
              <svg className="animate-spin w-6 h-6" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            )}
            <span className="font-semibold">
              {isUploading ? 'Uploading...' : isDragOver ? 'Drop files here' : 'Import Images'}
            </span>
            <span className="text-micro text-neutral-400 dark:text-neutral-500">
              PNG, JPG, WebP up to 10MB
            </span>
          </div>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={(e) => {
            if (e.target.files) handleFileUpload(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
      </div>

      {/* Slides List - Carousel */}
      <div className="flex-1 overflow-hidden p-4 rounded-xl">
        {slides.length > 0 ? (
          <Carousel
            activeIndex={slides.findIndex(s => s.id === activeSlideId)}
            onChange={(index) => setActiveSlide(slides[index].id)}
            itemWidth={240}
            showArrows={true}
            showDots={false}
          >
            {slides.map((slide, index) => (
              <SlideCard
                key={slide.id}
                slide={slide}
                index={index}
                isActive={activeSlideId === slide.id}
                onClick={() => setActiveSlide(slide.id)}
                onDuplicate={(e) => {
                  e.stopPropagation();
                  duplicateSlide(slide.id);
                }}
                onDelete={(e) => {
                  e.stopPropagation();
                  deleteSlide(slide.id);
                }}
              />
            ))}
          </Carousel>
        ) : (
          <div className="text-center py-12">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
              <svg className="w-7 h-7 text-neutral-400 dark:text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-body font-semibold text-neutral-700 dark:text-neutral-300">
              Empty Project
            </p>
            <p className="text-micro text-neutral-500 dark:text-neutral-400 mt-2">
              Add your first screenshot to begin editing
            </p>
          </div>
        )}
      </div>

      {/* Add Slide Button */}
      <div className="p-4 border-t border-neutral-200 dark:border-neutral-800">
        <button
          onClick={() => addSlide()}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-neutral-200 dark:border-neutral-700 rounded-lg text-body font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-600 transition-all duration-150"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Slide
        </button>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <Toast
          message={toastMessage.message}
          type={toastMessage.type}
          onClose={() => setToastMessage(null)}
        />
      )}
    </aside>
  );
}
