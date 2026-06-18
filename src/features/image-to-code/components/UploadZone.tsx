import { useRef, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';

export default function UploadZone() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const { uploadImage, startAnalysis, setMode, addSlide } = useAppStore();

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        uploadImage(event.target.result as string);
        // Automatically start analysis after upload
        setTimeout(() => startAnalysis(), 500);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleBlankFrame = () => {
    // Create a new blank slide and switch to edit mode
    addSlide();
    setMode('edit');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files[0]);
      e.target.value = ''; // Reset input
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-8">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
            Screen Compiler
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Upload a mobile screen screenshot to generate native code
          </p>
        </div>

        {/* Upload Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-12 transition-all duration-200 cursor-pointer ${
            isDragOver
              ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800 scale-[1.02]'
              : 'border-neutral-300 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-900'
          }`}
        >
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
              <svg className="w-6 h-6 text-neutral-600 dark:text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              {isDragOver ? 'Drop your screenshot here' : 'Upload Screenshot'}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4">
              Drag and drop or click to browse
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-neutral-400 dark:text-neutral-500">
              <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">PNG</span>
              <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">JPG</span>
              <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">WebP</span>
              <span className="ml-1">up to 10MB</span>
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Or Start Blank */}
        <div className="mt-4 text-center">
          <button
            onClick={handleBlankFrame}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-neutral-200 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all duration-200 text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Start with Blank Frame
          </button>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">
            Create a new screen from scratch and edit it manually
          </p>
        </div>

        {/* Example Screenshots */}
        <div className="mt-8">
          <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3">
            Try with example screenshots:
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { name: 'Dashboard', color: 'from-blue-500 to-purple-600' },
              { name: 'Profile', color: 'from-emerald-500 to-teal-600' },
              { name: 'Settings', color: 'from-orange-500 to-red-600' },
            ].map((example) => (
              <button
                key={example.name}
                className="group relative aspect-[9/16] rounded-xl overflow-hidden border-2 border-neutral-200 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all duration-200"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${example.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-3">
                  <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm mb-2" />
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    {example.name}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
          <div className="flex gap-3">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-1">
                How it works
              </p>
              <p className="text-sm text-blue-800 dark:text-blue-300">
                Upload any mobile app screenshot. Our system will analyze the layout, detect components, and generate production-ready code for SwiftUI, Jetpack Compose, or React Native.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
