import { useAppStore } from '../../store/useAppStore';
import type { ReactNode } from 'react';
import { getActiveProviderConfig } from '../../services/imageToCode/aiRouter';

const STEPS = [
  { key: 'analyzing-layout', label: 'Detecting layout', icon: 'layout' },
  { key: 'extracting-text', label: 'Extracting text', icon: 'text' },
  { key: 'identifying-components', label: 'Identifying components', icon: 'components' },
  { key: 'building-schema', label: 'Building screen schema', icon: 'schema' },
  { key: 'generating-code', label: 'Generating code', icon: 'code' },
  { key: 'refining-output', label: 'Refining output', icon: 'refine' },
];

export default function AnalysisProgress() {
  const { analysisStatus, analysisError, uploadedImage, appSettings, startAnalysis } = useAppStore();

  // Get active provider info
  const providerConfig = getActiveProviderConfig(appSettings);

  const currentStepIndex = STEPS.findIndex((step) => step.key === analysisStatus);
  const isComplete = analysisStatus === 'complete';
  const isError = analysisStatus === 'error';

  // Error state — show message + retry
  if (isError) {
    return (
      <div className="flex-1 flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-8">
        <div className="max-w-lg w-full text-center">
          {uploadedImage && (
            <div className="mb-8 flex justify-center">
              <div className="relative w-48 h-auto rounded-xl overflow-hidden shadow-lg border-2 border-neutral-200 dark:border-neutral-700 opacity-50">
                <img src={uploadedImage} alt="Uploaded screenshot" className="w-full h-auto" />
              </div>
            </div>
          )}
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/30 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">Analysis Failed</h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-6">
            {analysisError || 'Something went wrong. Please try again.'}
          </p>
          <button
            onClick={startAnalysis}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-sm font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Try Again
          </button>
        </div>
      </div>
    );
  }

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
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-3">
            {isComplete
              ? 'Your code is ready to view and export'
              : 'Our AI is analyzing your screenshot to generate native code'}
          </p>
          
          {/* Active Provider Badge */}
          {!isComplete && (
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
              providerConfig.isConfigured
                ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full ${
                providerConfig.isConfigured ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-amber-600 dark:bg-amber-400'
              }`} />
              <span className="capitalize">
                Using {providerConfig.provider === 'custom' ? 'Custom API' : providerConfig.provider}
              </span>
            </div>
          )}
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
      ? 'text-accent-600 dark:text-accent-400'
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
