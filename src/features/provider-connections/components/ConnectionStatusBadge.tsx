import React from 'react';
import type { ConnectionStatus } from '../store/types';

interface ConnectionStatusBadgeProps {
  status: ConnectionStatus;
  showLabel?: boolean;
  className?: string;
}

const statusConfig: Record<ConnectionStatus, { color: string; label: string; icon: string }> = {
  active: {
    color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
    label: 'Active',
    icon: '✓',
  },
  expired: {
    color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
    label: 'Expired',
    icon: '⚠',
  },
  error: {
    color: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800',
    label: 'Error',
    icon: '✕',
  },
  revoked: {
    color: 'bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-700',
    label: 'Disconnected',
    icon: '○',
  },
};

/**
 * Connection Status Badge Component
 * Displays the current status of a provider connection with color-coded indicators
 */
const ConnectionStatusBadge: React.FC<ConnectionStatusBadgeProps> = ({
  status,
  showLabel = true,
  className = '',
}) => {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-caption font-medium border ${config.color} ${className}`}
      title={config.label}
    >
      <span className="text-xs">{config.icon}</span>
      {showLabel && <span>{config.label}</span>}
    </span>
  );
};

export default ConnectionStatusBadge;
