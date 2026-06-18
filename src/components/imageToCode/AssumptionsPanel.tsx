import { useAppStore } from '../../store/useAppStore';
import type { Assumption } from '../../store/types';

export default function AssumptionsPanel() {
  const { currentSchema } = useAppStore();

  if (!currentSchema || currentSchema.assumptions.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-neutral-500 dark:text-neutral-400 text-sm">
        No assumptions detected
      </div>
    );
  }

  // Group assumptions by category
  const grouped = currentSchema.assumptions.reduce((acc, assumption) => {
    if (!acc[assumption.category]) {
      acc[assumption.category] = [];
    }
    acc[assumption.category].push(assumption);
    return acc;
  }, {} as Record<string, Assumption[]>);

  const confidenceColor = {
    high: 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800',
    medium: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800',
    low: 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800',
  };

  const categoryLabels: Record<string, string> = {
    layout: 'Layout',
    typography: 'Typography',
    color: 'Color',
    behavior: 'Behavior',
    structure: 'Structure',
    assets: 'Assets',
  };

  return (
    <div className="flex flex-col h-full overflow-auto custom-scrollbar p-4 space-y-4">
      {Object.entries(grouped).map(([category, assumptions]) => (
        <div key={category} className="space-y-2">
          <h3 className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
            {categoryLabels[category] || category}
          </h3>
          <div className="space-y-2">
            {assumptions.map((assumption) => (
              <div
                key={assumption.id}
                className={`p-3 rounded-lg border ${confidenceColor[assumption.confidence]}`}
              >
                <div className="flex items-start gap-2">
                  {/* Confidence Icon */}
                  <div className="shrink-0 mt-0.5">
                    {assumption.confidence === 'high' && (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                    {assumption.confidence === 'medium' && (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    )}
                    {assumption.confidence === 'low' && (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium mb-1">{assumption.description}</p>
                    {assumption.suggestion && (
                      <p className="text-xs opacity-80 mt-1">
                        💡 {assumption.suggestion}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
