import { useAppStore } from '@/store/useAppStore';

export default function DesignTokensPanel() {
  const { currentSchema } = useAppStore();

  if (!currentSchema) {
    return (
      <div className="flex items-center justify-center h-full text-neutral-500 dark:text-neutral-400 text-sm">
        No design tokens available
      </div>
    );
  }

  const { colors, typography, spacing, cornerRadius } = currentSchema.designTokens;

  return (
    <div className="flex flex-col h-full overflow-auto custom-scrollbar p-4 space-y-6">
      {/* Colors */}
      <section>
        <h3 className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-3">
          Colors ({colors.length})
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {colors.map((color) => (
            <div key={color.name} className="space-y-1">
              <div 
                className="w-full h-12 rounded-lg border border-neutral-200 dark:border-neutral-700 shadow-sm"
                style={{ backgroundColor: color.value }}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  {color.usage}
                </span>
                <code className="text-xs text-neutral-500 dark:text-neutral-400">
                  {color.value}
                </code>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section>
        <h3 className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-3">
          Typography ({typography.length})
        </h3>
        <div className="space-y-2">
          {typography.map((type) => (
            <div 
              key={type.name}
              className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
            >
              <div className="flex items-baseline justify-between mb-1">
                <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                  {type.usage}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {type.fontSize}px / {type.fontWeight}
                </span>
              </div>
              <p 
                className="text-neutral-900 dark:text-neutral-100 truncate"
                style={{
                  fontSize: Math.min(type.fontSize, 24),
                  fontWeight: type.fontWeight,
                  lineHeight: type.lineHeight,
                }}
              >
                The quick brown fox
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Spacing */}
      <section>
        <h3 className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-3">
          Spacing Scale
        </h3>
        <div className="space-y-2">
          {spacing.map((space) => (
            <div key={space.name} className="flex items-center gap-3">
              <div 
                className="shrink-0 bg-neutral-900 dark:bg-neutral-100 rounded"
                style={{ width: space.value * 2, height: space.value * 2 }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    {space.name}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    {space.value}px
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Corner Radius */}
      <section>
        <h3 className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-3">
          Corner Radius
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {cornerRadius.map((radius) => (
            <div 
              key={radius.name}
              className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"
            >
              <div 
                className="w-full h-8 bg-neutral-900 dark:bg-neutral-100 mb-2"
                style={{ borderRadius: radius.value === 999 ? '999px' : `${radius.value}px` }}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  {radius.name}
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">
                  {radius.value === 999 ? 'full' : `${radius.value}px`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
