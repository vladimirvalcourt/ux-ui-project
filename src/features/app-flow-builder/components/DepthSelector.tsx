import { useAppStore } from '@/store/useAppStore';
import { getDepthLabel, getDepthDescription } from '@/services/appFlow/flowGenerator';
import type { FlowDepth } from '@/store/types';

export default function DepthSelector() {
  const { flowBuilderState, setFlowBuilderState } = useAppStore();
  const { selectedDepth } = flowBuilderState;

  const depths: FlowDepth[] = ['minimal', 'standard', 'full'];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
          How complete should the flow be?
        </h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Choose the depth based on your current stage. You can always add more screens later.
        </p>
      </div>

      <div className="space-y-3">
        {depths.map((depth) => (
          <label
            key={depth}
            className={`flex items-start gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
              selectedDepth === depth
                ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800'
                : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-600'
            }`}
          >
            <input
              type="radio"
              name="depth"
              value={depth}
              checked={selectedDepth === depth}
              onChange={() => setFlowBuilderState({ selectedDepth: depth })}
              className="mt-1 w-4 h-4 text-neutral-900 dark:text-neutral-100 border-neutral-300 focus:ring-neutral-500"
            />
            <div className="flex-1">
              <div className="font-semibold text-neutral-900 dark:text-neutral-100 mb-1">
                {getDepthLabel(depth)}
              </div>
              <div className="text-sm text-neutral-600 dark:text-neutral-400">
                {getDepthDescription(depth)}
              </div>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
