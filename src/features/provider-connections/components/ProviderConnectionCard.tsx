import React, { useState } from 'react';
import type { ProviderConnection } from '../store/types';
import ConnectionStatusBadge from './ConnectionStatusBadge';

interface ProviderConnectionCardProps {
  connection: ProviderConnection;
  onDisconnect: (connectionId: string) => void;
  onRefresh?: (connectionId: string) => void;
  onTest?: (connectionId: string) => void;
}

/**
 * Provider Connection Card Component
 * Displays a connected provider with status, details, and action buttons
 */
const ProviderConnectionCard: React.FC<ProviderConnectionCardProps> = ({
  connection,
  onDisconnect,
  onRefresh,
  onTest,
}) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleDisconnect = () => {
    setShowConfirmDialog(true);
  };

  const confirmDisconnect = () => {
    onDisconnect(connection.id);
    setShowConfirmDialog(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const provider = connection.provider;

  return (
    <div className="border border-neutral-200 dark:border-neutral-700 rounded-lg p-4 hover:shadow-float transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {provider?.logo_url && (
            <img
              src={provider.logo_url}
              alt={provider.name}
              className="w-10 h-10 rounded-lg object-contain bg-neutral-50 dark:bg-neutral-800 p-1.5"
            />
          )}
          <div>
            <h3 className="text-h3 font-semibold text-neutral-900 dark:text-neutral-100">
              {provider?.name || connection.provider_id}
            </h3>
            <p className="text-caption text-neutral-600 dark:text-neutral-400">
              {connection.account_identifier}
            </p>
          </div>
        </div>
        <ConnectionStatusBadge status={connection.status} />
      </div>

      {/* Metadata */}
      <div className="space-y-2 mb-4">
        {connection.last_validated_at && (
          <div className="flex items-center justify-between text-caption">
            <span className="text-neutral-600 dark:text-neutral-400">Last validated:</span>
            <span className="text-neutral-900 dark:text-neutral-100 font-medium">
              {formatDate(connection.last_validated_at)}
            </span>
          </div>
        )}
        
        {connection.expires_at && (
          <div className="flex items-center justify-between text-caption">
            <span className="text-neutral-600 dark:text-neutral-400">Expires:</span>
            <span className="text-neutral-900 dark:text-neutral-100 font-medium">
              {formatDate(connection.expires_at)}
            </span>
          </div>
        )}

        {connection.scopes && connection.scopes.length > 0 && (
          <div className="text-caption">
            <span className="text-neutral-600 dark:text-neutral-400">Scopes:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {connection.scopes.map((scope) => (
                <span
                  key={scope}
                  className="px-2 py-0.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded text-micro"
                >
                  {scope}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-700">
        {onRefresh && connection.status === 'active' && (
          <button
            onClick={() => onRefresh(connection.id)}
            className="btn-secondary text-sm px-3 py-1.5"
          >
            Refresh
          </button>
        )}
        
        {onTest && connection.status === 'active' && (
          <button
            onClick={() => onTest(connection.id)}
            className="btn-secondary text-sm px-3 py-1.5"
          >
            Test
          </button>
        )}
        
        <button
          onClick={handleDisconnect}
          className="btn-danger text-sm px-3 py-1.5 ml-auto"
        >
          Disconnect
        </button>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-lg shadow-float-intense max-w-md w-full p-6">
            <h4 className="text-h3 font-semibold mb-2 text-neutral-900 dark:text-neutral-100">
              Disconnect {provider?.name}?
            </h4>
            <p className="text-body text-neutral-600 dark:text-neutral-400 mb-6">
              This will revoke access and remove your connection. Any workflows using this provider will stop working.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={confirmDisconnect}
                className="btn-danger flex-1"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderConnectionCard;
