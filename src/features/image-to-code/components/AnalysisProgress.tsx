import { useAppStore } from '@/store/useAppStore';
import type { ReactNode } from 'react';

const STEPS = [
  { key: 'analyzing-layout', label: 'Detecting layout', icon: 'layout' },
  { key: 'extracting-text', label: 'Extracting text', icon: 'text' },
  { key: 'identifying-components', label: 'Identifying components', icon: 'components' },
  { key: 'building-schema', label: 'Building screen schema', icon: 'schema' },
  { key: 'generating-code', label: 'Generating code', icon: 'code' },
  { key: 'refining-output', label: 'Refining output', icon: 'refine' },
];

export default function AnalysisProgress() {
  const { analysisStatus, uploadedImage } = useAppStore();

  const currentStepIndex = STEPS.findIndex((step) => step.key === analysisStatus);
  const isComplete = analysisStatus === 'complete';

  return (
    <div className="flex-1 flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-8">
      <div className="max-w-lg w-full">
        {/* Image Preview */}
        {uploadedImage && (
          <div className="mb-8 flex justify-center">
            <div className="relative w-48 h-auto rounded-xl overflow-hidden shadow-lg border-2 border-neutral-200 dark:border-neutral-700">
              <img src={uploadedImage} alt="Uploaded screenshot" className="w-full h-auto" />
              {!isComplete && (
                <div className="absolute inset-0 bg-neutral-900/10 dark:bg-neutral-100/10 backdrop-blur-[2px]" />
              )}
            </div>
          </div>
        )}

        {/* Progress Header */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
            {isComplete ? 'Analysis Complete!' : 'Analyzing Screenshot...'}
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {isComplete
              ? 'Your code is ready to view and export'
              : 'Our AI is analyzing your screenshot to generate native code'}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="space-y-3">
          {STEPS.map((step, index) => {
            const isActive = index === currentStepIndex;
            const isCompleted = index < currentStepIndex || isComplete;
            
            return (
              <div
                key={step.key}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600'
                    : isCompleted
                      ? 'bg-neutral-50 dark:bg-neutral-900 border border-transparent'
                      : 'bg-transparent border border-transparent opacity-50'
                }`}
              >
                {/* Status Icon */}
                <div className="shrink-0">
                  {isCompleted ? (
                    <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : isActive ? (
                    <div className="w-6 h-6 rounded-full border-2 border-neutral-900 dark:border-neutral-100 border-t-transparent animate-spin" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-neutral-300 dark:border-neutral-600" />
                  )}
                </div>

                {/* Step Label */}
                <div className="flex-1">
                  <p className={`text-sm font-medium ${
                    isActive
                      ? 'text-neutral-900 dark:text-neutral-100'
                      : isCompleted
                        ? 'text-neutral-700 dark:text-neutral-300'
                        : 'text-neutral-500 dark:text-neutral-500'
                  }`}>
                    {step.label}
                  </p>
                </div>

                {/* Step Icon */}
                <div className="shrink-0">
                  <StepIcon type={step.icon} active={isActive} completed={isCompleted} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Estimated Time */}
        {!isComplete && (
          <div className="mt-6 text-center">
            <p className="text-xs text-neutral-500 dark:text-neutral-500">
              Estimated time: ~5 seconds
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function StepIcon({ type, active, completed }: { type: string; active: boolean; completed: boolean }) {
  const colorClass = completed
    ? 'text-emerald-600 dark:text-emerald-400'
    : active
      ? 'text-neutral-900 dark:text-neutral-100'
      : 'text-neutral-400 dark:text-neutral-600';

  const icons: Record<string, ReactNode> = {
    layout: (
      <svg className={`w-5 h-5 ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
      </svg>
    ),
    text: (
      <svg className={`w-5 h-5 ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" />
      </svg>
    ),
    components: (
      <svg className={`w-5 h-5 ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
    schema: (
      <svg className={`w-5 h-5 ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    ),
    code: (
      <svg className={`w-5 h-5 ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
    refine: (
      <svg className={`w-5 h-5 ${colorClass}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
  };

  return icons[type] || null;
}
