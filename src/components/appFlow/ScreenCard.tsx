import { useAppStore } from '../../store/useAppStore';
import type { FlowScreen } from '../../store/types';

interface ScreenCardProps {
  screen: FlowScreen;
  index: number;
}

export default function ScreenCard({ screen, index }: ScreenCardProps) {
  const { toggleFlowScreen, removeFlowScreen } = useAppStore();

  return (
    <div
      className={`group relative p-4 rounded-xl border-2 transition-all duration-200 ${
        screen.isVisible
          ? 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:border-accent-300 dark:hover:border-accent-700 hover:shadow-sm'
          : 'border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 opacity-60'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-3 flex-1">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
            screen.required
              ? 'bg-accent-100 dark:bg-accent-900/30 text-accent-600 dark:text-accent-400'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
          }`}>
            {index + 1}
          </div>
          <div className="flex-1">
            <h4 className={`font-semibold text-sm ${
              screen.isVisible
                ? 'text-neutral-900 dark:text-neutral-100'
                : 'text-neutral-500 dark:text-neutral-500 line-through'
            }`}>
              {screen.name}
            </h4>
          </div>
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2">
          {screen.required && (
            <span className="px-2 py-0.5 text-xs font-medium bg-accent-100 dark:bg-accent-900/30 text-accent-600 dark:text-accent-400 rounded-full">
              Required
            </span>
          )}
          
          {!screen.required && !screen.isVisible && (
            <span className="px-2 py-0.5 text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 rounded-full">
              Hidden
            </span>
          )}
        </div>
      </div>

      {/* Explanation */}
      <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed mb-3">
        {screen.explanation}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => toggleFlowScreen(screen.id)}
          className={`text-xs px-3 py-1.5 rounded-md transition-colors ${
            screen.isVisible
              ? 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              : 'text-accent-600 dark:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-950/20'
          }`}
        >
          {screen.isVisible ? 'Hide' : 'Show'}
        </button>
        
        {!screen.required && (
          <button
            onClick={() => removeFlowScreen(screen.id)}
            className="text-xs px-3 py-1.5 rounded-md text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
