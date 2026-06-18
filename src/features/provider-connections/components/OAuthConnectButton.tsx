import React from 'react';
import type { ProviderDefinition } from '../store/types';

interface OAuthConnectButtonProps {
  provider: ProviderDefinition;
  onConnect: (providerId: string) => void;
  isLoading?: boolean;
}

/**
 * OAuth Connect Button Component
 * Initiates OAuth flow for providers that support delegated access
 */
const OAuthConnectButton: React.FC<OAuthConnectButtonProps> = ({
  provider,
  onConnect,
  isLoading = false,
}) => {
  const handleClick = () => {
    onConnect(provider.id);
  };

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className="btn-primary w-full justify-center gap-2"
    >
      {isLoading ? (
        <>
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Connecting...
        </>
      ) : (
        <>
          {provider.logo_url && (
            <img src={provider.logo_url} alt="" className="w-4 h-4" />
          )}
          Connect with {provider.name}
        </>
      )}
    </button>
  );
};

export default OAuthConnectButton;
