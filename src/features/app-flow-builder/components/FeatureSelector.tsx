import { useAppStore } from '@/store/useAppStore';
import { getFeatureLabel } from '@/services/appFlow/flowGenerator';
import type { AppFeature } from '@/store/types';

const AVAILABLE_FEATURES: AppFeature[] = [
  'auth',
  'profiles',
  'chat',
  'payments',
  'notifications',
  'search',
  'bookmarks',
  'subscriptions',
  'onboarding',
  'location',
  'camera',
  'social-sharing',
];

export default function FeatureSelector() {
  const { flowBuilderState, setFlowBuilderState, generateFlow } = useAppStore();
  const { selectedFeatures } = flowBuilderState;

  const toggleFeature = (feature: AppFeature) => {
    const updated = selectedFeatures.includes(feature)
      ? selectedFeatures.filter((f) => f !== feature)
      : [...selectedFeatures, feature];
    
    setFlowBuilderState({ selectedFeatures: updated });
  };

  const handleGenerate = () => {
    generateFlow();
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
          Which features do you need?
        </h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Select the core features your app will include. We'll recommend screens accordingly.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {AVAILABLE_FEATURES.map((feature) => (
          <label
            key={feature}
            className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
              selectedFeatures.includes(feature)
                ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800'
                : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-600'
            }`}
          >
            <input
              type="checkbox"
              checked={selectedFeatures.includes(feature)}
              onChange={() => toggleFeature(feature)}
              className="w-4 h-4 text-neutral-900 dark:text-neutral-100 border-neutral-300 rounded focus:ring-neutral-500"
            />
            <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {getFeatureLabel(feature)}
            </span>
          </label>
        ))}
      </div>

      <div className="flex justify-end pt-6 border-t border-neutral-200 dark:border-neutral-800">
        <button
          onClick={handleGenerate}
          className="btn-primary px-8 py-3 text-base"
        >
          Generate My App Flow
        </button>
      </div>
    </div>
  );
}
