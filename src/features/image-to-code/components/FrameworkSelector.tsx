import { useAppStore } from '@/store/useAppStore';
import type { Framework } from '@/store/types';

const FRAMEWORKS: Array<{ key: Framework; label: string; icon: string; description: string }> = [
  {
    key: 'swiftui',
    label: 'SwiftUI',
    icon: '🍎',
    description: 'iOS & macOS',
  },
  {
    key: 'jetpack-compose',
    label: 'Jetpack Compose',
    icon: '🤖',
    description: 'Android',
  },
  {
    key: 'react-native',
    label: 'React Native',
    icon: '⚛️',
    description: 'Cross-platform',
  },
];

export default function FrameworkSelector() {
  const { selectedFramework, selectFramework } = useAppStore();

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
        Target Framework
      </label>
      <div className="grid grid-cols-3 gap-2">
        {FRAMEWORKS.map((framework) => {
          const isSelected = selectedFramework === framework.key;
          
          return (
            <button
              key={framework.key}
              onClick={() => selectFramework(framework.key)}
              className={`relative p-3 rounded-xl border-2 transition-all duration-200 text-left ${
                isSelected
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800 shadow-sm'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
              }`}
            >
              <div className="text-2xl mb-1">{framework.icon}</div>
              <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {framework.label}
              </div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                {framework.description}
              </div>
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <svg className="w-4 h-4 text-neutral-900 dark:text-neutral-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
