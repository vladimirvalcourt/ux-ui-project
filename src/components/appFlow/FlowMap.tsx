import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { getAppTypeLabel, getDepthLabel } from '../../services/appFlow/flowGenerator';
import ScreenCard from './ScreenCard';
import SavedItemsModal from '../ui/SavedItemsModal';
import { useToast } from '../ui/Toast';

export default function FlowMap() {
  const { flowBuilderState, convertFlowToSlides, resetFlowBuilder, authState } = useAppStore();
  const toast = useToast();
  const { generatedFlow } = flowBuilderState;
  const [isLoading, setIsLoading] = useState(false);
  const [showSavedModal, setShowSavedModal] = useState(false);

  if (!generatedFlow) return null;

  const handleLoadSavedFlows = async () => {
    if (!authState.isAuthenticated) {
      toast.error('Please sign in to load saved flows');
      return;
    }
    
    setShowSavedModal(true);
  };

  // Group screens by stage
  const screensByStage = generatedFlow.stages.map((stage) => ({
    ...stage,
    screens: generatedFlow.screens
      .filter((screen) => screen.stageId === stage.id)
      .sort((a, b) => a.order - b.order),
  }));

  const visibleScreensCount = generatedFlow.screens.filter((s) => s.isVisible).length;

  return (
    <div className="flex-1 flex flex-col bg-neutral-50 dark:bg-neutral-950 overflow-hidden">
      {/* Header */}
      <div className="px-8 py-6 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
                Your App Flow Blueprint
              </h1>
              <p className="text-neutral-600 dark:text-neutral-400">
                {getAppTypeLabel(generatedFlow.appType)} • {getDepthLabel(generatedFlow.depth)} • {visibleScreensCount} screens
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleLoadSavedFlows}
                disabled={isLoading}
                className="btn-secondary text-sm"
              >
                {isLoading ? 'Loading...' : 'Load Saved'}
              </button>
              <button
                onClick={resetFlowBuilder}
                className="btn-secondary text-sm"
              >
                Reset
              </button>
              <button
                onClick={convertFlowToSlides}
                className="btn-primary text-sm px-6"
              >
                Open in Editor
              </button>
            </div>
          </div>

          {/* Info Banner */}
          <div className="mt-4 p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-neutral-900 dark:text-neutral-100 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm text-neutral-800 dark:text-neutral-200">
                <p className="font-semibold mb-1">Starting point</p>
                <p>Hide, remove, or reorder screens. Click "Open in Editor" to build editable app screens.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Flow Map Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-8 space-y-8">
          {screensByStage.map((stage) => (
            stage.screens.length > 0 && (
              <div key={stage.id} className="space-y-4">
                {/* Stage Header */}
                <div className="flex items-center gap-3 pb-2 border-b border-neutral-200 dark:border-neutral-800">
                  <div className="w-10 h-10 rounded-xl bg-neutral-900 dark:bg-neutral-100 flex items-center justify-center text-white dark:text-neutral-900 font-bold text-sm">
                    {stage.order}
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 dark:text-neutral-100">
                      {stage.name}
                    </h3>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400">
                      {stage.description}
                    </p>
                  </div>
                </div>

                {/* Screens Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stage.screens.map((screen, index) => (
                    <ScreenCard
                      key={screen.id}
                      screen={screen}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            )
          ))}

          {/* Summary Footer */}
          <div className="pt-8 border-t border-neutral-200 dark:border-neutral-800">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-700">
              <h4 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-3">
                Flow Summary
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-neutral-600 dark:text-neutral-400 mb-1">Total Screens</div>
                  <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {generatedFlow.screens.length}
                  </div>
                </div>
                <div>
                  <div className="text-neutral-600 dark:text-neutral-400 mb-1">Visible</div>
                  <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {visibleScreensCount}
                  </div>
                </div>
                <div>
                  <div className="text-neutral-600 dark:text-neutral-400 mb-1">Required</div>
                  <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {generatedFlow.screens.filter((s) => s.required).length}
                  </div>
                </div>
                <div>
                  <div className="text-neutral-600 dark:text-neutral-400 mb-1">Optional</div>
                  <div className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                    {generatedFlow.screens.filter((s) => !s.required).length}
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={convertFlowToSlides}
                  className="btn-primary px-8 py-3 text-base"
                >
                  Open in Editor
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Saved Items Modal */}
      <SavedItemsModal isOpen={showSavedModal} onClose={() => setShowSavedModal(false)} />
    </div>
  );
}
