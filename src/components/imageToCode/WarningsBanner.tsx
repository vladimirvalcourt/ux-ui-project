import { useAppStore } from '../../store/useAppStore';

export default function WarningsBanner() {
  const { currentSchema } = useAppStore();

  if (!currentSchema || currentSchema.warnings.length === 0) {
    return null;
  }

  const errors = currentSchema.warnings.filter(w => w.severity === 'error');
  const warnings = currentSchema.warnings.filter(w => w.severity === 'warning');
  const infos = currentSchema.warnings.filter(w => w.severity === 'info');

  return (
    <div className="border-b border-neutral-200 dark:border-neutral-800 bg-amber-50 dark:bg-amber-950/20">
      <div className="px-4 py-3">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          
          <div className="flex-1 space-y-2">
            {errors.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-1">
                  {errors.length} Error{errors.length > 1 ? 's' : ''}
                </p>
                <ul className="space-y-1">
                  {errors.map((error) => (
                    <li key={error.id} className="text-sm text-red-700 dark:text-red-400">
                      • {error.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {warnings.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-1">
                  {warnings.length} Warning{warnings.length > 1 ? 's' : ''}
                </p>
                <ul className="space-y-1">
                  {warnings.map((warning) => (
                    <li key={warning.id} className="text-sm text-amber-600 dark:text-amber-300">
                      • {warning.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {infos.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-1">
                  {infos.length} Note{infos.length > 1 ? 's' : ''}
                </p>
                <ul className="space-y-1">
                  {infos.map((info) => (
                    <li key={info.id} className="text-sm text-blue-600 dark:text-blue-300">
                      • {info.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
