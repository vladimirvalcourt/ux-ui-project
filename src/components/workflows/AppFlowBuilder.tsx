import { useAppStore } from '../../store/useAppStore';
import FlowTypeSelector from '../appFlow/FlowTypeSelector';
import FeatureSelector from '../appFlow/FeatureSelector';
import DepthSelector from '../appFlow/DepthSelector';
import FlowMap from '../appFlow/FlowMap';

export default function AppFlowBuilder() {
  const { flowBuilderState, resetFlowBuilder } = useAppStore();
  const { step, generatedFlow } = flowBuilderState;

  // Show configuration wizard if no flow generated yet
  if (!generatedFlow) {
    return (
      <div className="flex-1 flex flex-col bg-neutral-50 dark:bg-neutral-950 overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-h1 font-bold text-neutral-900 dark:text-neutral-100 mb-2">
                  App Structure Generator
                </h1>
                <p className="text-body-large text-neutral-600 dark:text-neutral-400">
                  Generate a comprehensive screen map tailored to your product category.
                </p>
              </div>
              <button
                onClick={resetFlowBuilder}
                className="text-sm text-neutral-600 dark:text-neutral-400 hover:text-accent-600 dark:hover:text-accent-400 transition-colors"
              >
                Reset
              </button>
            </div>
            
            {/* Progress Steps */}
            <div className="flex items-center gap-2 mt-6">
              <div className={`flex items-center gap-2 ${step === 'select-type' ? 'text-neutral-900 dark:text-neutral-100' : 'text-neutral-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step === 'select-type' 
                    ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900' 
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
                }`}>
                  1
                </div>
                <span className="text-caption font-medium">App Type</span>
              </div>
              <div className="w-8 h-px bg-neutral-200 dark:bg-neutral-700" />
              <div className={`flex items-center gap-2 ${step === 'configure' ? 'text-neutral-900 dark:text-neutral-100' : 'text-neutral-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step === 'configure' 
                    ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900' 
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
                }`}>
                  2
                </div>
                <span className="text-caption font-medium">Configure</span>
              </div>
              <div className="w-8 h-px bg-neutral-200 dark:bg-neutral-700" />
              <div className={`flex items-center gap-2 ${step === 'review' ? 'text-neutral-900 dark:text-neutral-100' : 'text-neutral-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step === 'review' 
                    ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900' 
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
                }`}>
                  3
                </div>
                <span className="text-caption font-medium">Review Flow</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-8 py-8">
            {step === 'select-type' && <FlowTypeSelector />}
            {step === 'configure' && (
              <div className="space-y-8">
                <DepthSelector />
                <FeatureSelector />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Show flow map when generated
  return <FlowMap />;
}
