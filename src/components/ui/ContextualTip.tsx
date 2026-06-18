import React from 'react';

interface ContextualTipProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  dismissible?: boolean;
  onDismiss?: () => void;
}

export const ContextualTip: React.FC<ContextualTipProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  dismissible = true,
  onDismiss,
}) => {
  return (
    <div className="bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h4 className="text-caption font-semibold text-neutral-900 dark:text-neutral-100 mb-1">
            {title}
          </h4>
          <p className="text-micro text-neutral-700 dark:text-neutral-300 leading-relaxed">
            {description}
          </p>
        </div>
        {dismissible && onDismiss && (
          <button
            onClick={onDismiss}
            className="p-1 text-accent-600 dark:text-accent-400 hover:bg-accent-100 dark:hover:bg-accent-900/30 rounded-lg transition-colors"
            aria-label="Dismiss tip"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="w-full px-3 py-2 bg-accent-600 hover:bg-accent-700 text-white text-micro font-semibold rounded-lg transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
