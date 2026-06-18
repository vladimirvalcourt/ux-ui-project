import React, { useState } from 'react';
import type { ProviderDefinition } from '../store/types';

interface ApiKeyInputFormProps {
  provider: ProviderDefinition;
  onSubmit: (apiKey: string) => Promise<{ success: boolean; error?: string }>;
  isLoading?: boolean;
}

/**
 * API Key Input Form Component
 * Secure form for users to input their BYO API keys
 */
const ApiKeyInputForm: React.FC<ApiKeyInputFormProps> = ({
  provider,
  onSubmit,
  isLoading = false,
}) => {
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!apiKey.trim()) {
      setError('API key is required');
      return;
    }

    const result = await onSubmit(apiKey.trim());
    
    if (result.success) {
      setSuccess(true);
      setApiKey('');
    } else {
      setError(result.error || 'Failed to validate API key');
    }
  };

  const getHelpLink = () => {
    switch (provider.id) {
      case 'anthropic':
        return 'https://console.anthropic.com/settings/keys';
      case 'openai':
        return 'https://platform.openai.com/api-keys';
      case 'google':
        return 'https://makersuite.google.com/app/apikey';
      default:
        return '#';
    }
  };

  if (success) {
    return (
      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <span className="text-lg">✓</span>
          <span className="font-medium">Successfully connected!</span>
        </div>
        <p className="text-caption text-emerald-600 dark:text-emerald-500 mt-1">
          Your API key has been securely stored.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-3 text-sm text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          Connect another key
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Info Box */}
      <div className="p-3 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg">
        <p className="text-caption text-neutral-700 dark:text-neutral-300">
          Enter your {provider.name} API key. It will be encrypted and stored securely on our servers.
          We never expose your key to the frontend or third parties.
        </p>
        <a
          href={getHelpLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="text-caption text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 underline mt-2 inline-block"
        >
          Get your API key →
        </a>
      </div>

      {/* Input Field */}
      <div>
        <label htmlFor="api-key" className="block text-caption font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
          API Key
        </label>
        <input
          id="api-key"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder={`Enter your ${provider.name} API key`}
          className="input-field w-full"
          disabled={isLoading}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-caption text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !apiKey.trim()}
        className="btn-primary w-full justify-center"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Validating...
          </>
        ) : (
          'Validate & Connect'
        )}
      </button>

      {/* Security Notice */}
      <p className="text-micro text-neutral-500 dark:text-neutral-500 text-center">
        🔒 Encrypted with AES-256 and stored server-side only
      </p>
    </form>
  );
};

export default ApiKeyInputForm;
