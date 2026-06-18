import { useState } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../lib/supabase';
import type { AppSettings, ExportFormat, DeviceFrame, ScreenshotResolution, AIProvider, DesignStyle, OutputTarget } from '../../../store/types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToCompile?: () => void; // Callback to switch to compile mode
}

type SettingsSection = 'export' | 'device' | 'resolution' | 'ai' | 'integrations' | 'design' | 'flow' | 'output' | 'ui' | 'account';

export default function SettingsModal({ isOpen, onClose, onNavigateToCompile }: SettingsModalProps) {
  const { appSettings, updateSettings, resetSettings } = useAppStore();
  const { user, signOut, signIn, signUp, loading: authLoading } = useAuth();
  const [activeSection, setActiveSection] = useState<SettingsSection>('export');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  // Provider API key connection state
  const [apiKeyInputs, setApiKeyInputs] = useState<Record<string, string>>({});
  const [apiKeyLoading, setApiKeyLoading] = useState<Record<string, boolean>>({});
  const [apiKeySuccess, setApiKeySuccess] = useState<Record<string, boolean>>({});
  const [apiKeyError, setApiKeyError] = useState<Record<string, string>>({});

  const handleConnectApiKey = async (providerId: string) => {
    const apiKey = apiKeyInputs[providerId]?.trim();
    if (!apiKey) {
      setApiKeyError(prev => ({ ...prev, [providerId]: 'Please enter an API key' }));
      return;
    }

    setApiKeyLoading(prev => ({ ...prev, [providerId]: true }));
    setApiKeyError(prev => ({ ...prev, [providerId]: '' }));

    try {
      const { error } = await supabase.functions.invoke('validate-api-key', {
        body: { provider_id: providerId, api_key: apiKey },
      });

      if (error) throw error;

      setApiKeySuccess(prev => ({ ...prev, [providerId]: true }));
      setApiKeyInputs(prev => ({ ...prev, [providerId]: '' }));
      
      // Update app settings to use this provider
      updateSettings({ aiProvider: providerId as AIProvider });
    } catch (err: any) {
      setApiKeyError(prev => ({ ...prev, [providerId]: err.message || 'Failed to validate API key' }));
    } finally {
      setApiKeyLoading(prev => ({ ...prev, [providerId]: false }));
    }
  };

  if (!isOpen) return null;

  const handleUpdate = (updates: Partial<AppSettings>) => {
    updateSettings(updates);
  };

  const sections: Array<{ id: SettingsSection; label: string; icon: string }> = [
    { id: 'export', label: 'Export', icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4' },
    { id: 'device', label: 'Device Frame', icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
    { id: 'resolution', label: 'Resolution', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'ai', label: 'AI Provider', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
    { id: 'integrations', label: 'Integrations', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { id: 'design', label: 'Design Style', icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01' },
    { id: 'flow', label: 'Flow Starter', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    { id: 'output', label: 'Output Target', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' },
    { id: 'ui', label: 'UI Preferences', icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4' },
    { id: 'account', label: 'Account', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  ];

  const renderExportSettings = () => (
    <div className="space-y-5">
      <div>
        <label className="panel-label">Default Export Format</label>
        <select
          value={appSettings.defaultExportFormat}
          onChange={(e) => handleUpdate({ defaultExportFormat: e.target.value as ExportFormat })}
          className="input-field focus:ring-neutral-500"
        >
          <option value="png">PNG (Lossless)</option>
          <option value="jpg">JPG (Compressed)</option>
          <option value="webp">WebP (Modern)</option>
        </select>
      </div>

      {(appSettings.defaultExportFormat === 'jpg' || appSettings.defaultExportFormat === 'webp') && (
        <div>
          <label className="panel-label">Export Quality: {appSettings.exportQuality}%</label>
          <input
            type="range"
            min="10"
            max="100"
            value={appSettings.exportQuality}
            onChange={(e) => handleUpdate({ exportQuality: parseInt(e.target.value) })}
            className="w-full"
          />
        </div>
      )}

      <div className="pt-4 border-t border-neutral-200 dark:border-neutral-700">
        <div className="flex items-center justify-between mb-3">
          <label className="panel-label mb-0">Include Watermark</label>
          <button
            onClick={() => handleUpdate({ includeWatermark: !appSettings.includeWatermark })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              appSettings.includeWatermark ? 'bg-neutral-900 dark:bg-neutral-100' : 'bg-neutral-300 dark:bg-neutral-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-neutral-100 dark:bg-neutral-800 transition-transform ${
                appSettings.includeWatermark ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {appSettings.includeWatermark && (
          <div className="space-y-3 pl-1">
            <div>
              <label className="text-caption text-neutral-600 dark:text-neutral-400 mb-1 block">Watermark Text</label>
              <input
                type="text"
                value={appSettings.watermarkText || ''}
                onChange={(e) => handleUpdate({ watermarkText: e.target.value })}
                placeholder="Your brand name"
                className="input-field focus:ring-neutral-500"
              />
            </div>

            <div>
              <label className="text-caption text-neutral-600 dark:text-neutral-400 mb-1 block">Position</label>
              <select
                value={appSettings.watermarkPosition}
                onChange={(e) => handleUpdate({ watermarkPosition: e.target.value as any })}
                className="input-field focus:ring-neutral-500"
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-right">Top Right</option>
                <option value="top-left">Top Left</option>
                <option value="center">Center</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-neutral-600 dark:text-neutral-400 mb-1 block">Opacity: {appSettings.watermarkOpacity}%</label>
              <input
                type="range"
                min="10"
                max="100"
                value={appSettings.watermarkOpacity}
                onChange={(e) => handleUpdate({ watermarkOpacity: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderDeviceSettings = () => (
    <div className="space-y-5">
      <div>
        <label className="panel-label">Default Device Frame</label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { value: 'iphone', label: 'iPhone', icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
            { value: 'android', label: 'Android', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
            { value: 'tablet', label: 'Tablet', icon: 'M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z' },
            { value: 'mac', label: 'Mac', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
            { value: 'none', label: 'None', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
          ].map((frame) => (
            <button
              key={frame.value}
              onClick={() => handleUpdate({ defaultDeviceFrame: frame.value as DeviceFrame })}
              className={`p-3 rounded-lg border-2 text-center transition-all ${
                appSettings.defaultDeviceFrame === frame.value
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
              }`}
            >
              <svg className="w-8 h-8 mx-auto mb-2 text-neutral-600 dark:text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d={frame.icon} />
              </svg>
              <div className="text-caption font-medium">{frame.label}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="panel-label">Default Orientation</label>
        <div className="flex gap-2">
          {['portrait', 'landscape'].map((orient) => (
            <button
              key={orient}
              onClick={() => handleUpdate({ defaultOrientation: orient as 'portrait' | 'landscape' })}
              className={`flex-1 py-2 rounded-lg border-2 text-sm font-semibold transition-all ${
                appSettings.defaultOrientation === orient
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
              }`}
            >
              {orient.charAt(0).toUpperCase() + orient.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="panel-label">Default Frame Color</label>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={appSettings.defaultFrameColor}
            onChange={(e) => handleUpdate({ defaultFrameColor: e.target.value })}
            className="color-input w-12 h-10 cursor-pointer"
          />
          <input
            type="text"
            value={appSettings.defaultFrameColor}
            onChange={(e) => handleUpdate({ defaultFrameColor: e.target.value })}
            className="flex-1 input-field font-mono text-small"
          />
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-neutral-200 dark:border-neutral-700">
        <div className="flex items-center justify-between">
          <label className="panel-label mb-0">Show Status Bar</label>
          <button
            onClick={() => handleUpdate({ showStatusBar: !appSettings.showStatusBar })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              appSettings.showStatusBar ? 'bg-neutral-900 dark:bg-neutral-100' : 'bg-neutral-300 dark:bg-neutral-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-neutral-100 dark:bg-neutral-800 transition-transform ${
                appSettings.showStatusBar ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <label className="panel-label mb-0">Show Notch</label>
          <button
            onClick={() => handleUpdate({ showNotch: !appSettings.showNotch })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              appSettings.showNotch ? 'bg-neutral-900 dark:bg-neutral-100' : 'bg-neutral-300 dark:bg-neutral-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-neutral-100 dark:bg-neutral-800 transition-transform ${
                appSettings.showNotch ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );

  const renderResolutionSettings = () => (
    <div className="space-y-5">
      <div>
        <label className="panel-label">Screenshot Resolution</label>
        <div className="space-y-2">
          {[
            { value: 'standard', label: 'Standard', desc: '1x resolution, fast export' },
            { value: 'high', label: 'High', desc: '2x resolution, balanced' },
            { value: 'ultra', label: 'Ultra', desc: '3x resolution, best quality' },
          ].map((res) => (
            <button
              key={res.value}
              onClick={() => handleUpdate({ screenshotResolution: res.value as ScreenshotResolution })}
              className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                appSettings.screenshotResolution === res.value
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
              }`}
            >
              <div className="font-semibold text-sm">{res.label}</div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">{res.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-neutral-200 dark:border-neutral-700">
        <label className="panel-label">Custom Dimensions (Optional)</label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-caption text-neutral-600 dark:text-neutral-400 mb-1 block">Width (px)</label>
            <input
              type="number"
              value={appSettings.customWidth || ''}
              onChange={(e) => handleUpdate({ customWidth: e.target.value ? parseInt(e.target.value) : undefined })}
              placeholder="Auto"
              className="input-field focus:ring-neutral-500"
            />
          </div>
          <div>
            <label className="text-caption text-neutral-600 dark:text-neutral-400 mb-1 block">Height (px)</label>
            <input
              type="number"
              value={appSettings.customHeight || ''}
              onChange={(e) => handleUpdate({ customHeight: e.target.value ? parseInt(e.target.value) : undefined })}
              placeholder="Auto"
              className="input-field focus:ring-neutral-500"
            />
          </div>
        </div>
        <p className="text-caption text-neutral-500 dark:text-neutral-400 mt-2">
          Leave empty to use preset dimensions based on aspect ratio
        </p>
      </div>
    </div>
  );

  const renderAISettings = () => {
    const proxyProviders: AIProvider[] = ['openai', 'anthropic', 'google'];

    return (
      <div className="space-y-5">
        {/* Security notice */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
          <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <div>
            <p className="text-small font-medium text-emerald-800 dark:text-emerald-300">API keys are stored securely server-side</p>
            <p className="text-micro text-emerald-700 dark:text-emerald-400 mt-0.5">
              Connect your AI providers in the <strong>Integrations</strong> tab. Keys are encrypted and never stored in your browser.
            </p>
          </div>
        </div>

        {/* Active Provider Indicator */}
        <div className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-caption font-medium text-neutral-700 dark:text-neutral-300">Active Provider</span>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${proxyProviders.includes(appSettings.aiProvider) ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="text-small font-semibold text-neutral-900 dark:text-neutral-100 capitalize">
                {appSettings.aiProvider === 'custom' ? 'Custom API' : appSettings.aiProvider}
              </span>
            </div>
          </div>
          <p className="text-micro text-neutral-600 dark:text-neutral-400">
            {proxyProviders.includes(appSettings.aiProvider)
              ? 'Connect your API key in Integrations to activate this provider'
              : 'Select a supported provider below'}
          </p>
        </div>

        <div>
          <label className="panel-label">Select AI Provider</label>
          <div className="space-y-2">
            {[
              { value: 'openai', label: 'OpenAI', desc: 'GPT-4 Vision for image analysis' },
              { value: 'anthropic', label: 'Anthropic', desc: 'Claude for intelligent code generation' },
              { value: 'google', label: 'Google', desc: 'Gemini Vision API' },
            ].map((provider) => (
              <button
                key={provider.value}
                onClick={() => handleUpdate({ aiProvider: provider.value as AIProvider })}
                className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                  appSettings.aiProvider === provider.value
                    ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800'
                    : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm">{provider.label}</div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">{provider.desc}</div>
                  </div>
                  {appSettings.aiProvider === provider.value && (
                    <svg className="w-5 h-5 text-neutral-900 dark:text-neutral-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderIntegrationsSettings = () => {
    const providers = [
      { id: 'openai', label: 'OpenAI (ChatGPT)', desc: 'GPT-4 Vision for image analysis', docsUrl: 'https://platform.openai.com/api-keys', placeholder: 'sk-...' },
      { id: 'anthropic', label: 'Anthropic (Claude)', desc: 'Claude for intelligent code generation', docsUrl: 'https://console.anthropic.com/settings/keys', placeholder: 'sk-ant-...' },
      { id: 'google', label: 'Google (Gemini)', desc: 'Gemini Vision for multi-modal understanding', docsUrl: 'https://makersuite.google.com/app/apikey', placeholder: 'AIza...' },
    ];

    return (
      <div className="space-y-5">
        {/* Security notice */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
          <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <div>
            <p className="text-small font-semibold text-emerald-800 dark:text-emerald-300">Keys are stored encrypted server-side</p>
            <p className="text-micro text-emerald-700 dark:text-emerald-400 mt-0.5">
              Your API keys are encrypted with AES-256-GCM and stored in the database.
              They are never saved in your browser or transmitted to the frontend.
            </p>
          </div>
        </div>

        {!user && (
          <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
            <p className="text-small font-medium text-amber-800 dark:text-amber-300">Sign in required</p>
            <p className="text-micro text-amber-700 dark:text-amber-400 mt-0.5">
              Please sign in to your account (Account tab) before connecting API keys.
            </p>
          </div>
        )}

        {/* Provider connection forms */}
        <div className="space-y-4">
          {providers.map((provider) => (
            <div key={provider.id} className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h5 className="text-small font-semibold text-neutral-900 dark:text-neutral-100">{provider.label}</h5>
                  <p className="text-micro text-neutral-500 dark:text-neutral-400 mt-0.5">{provider.desc}</p>
                </div>
                <a
                  href={provider.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-micro text-neutral-600 dark:text-neutral-400 underline hover:text-neutral-900 dark:hover:text-neutral-100 shrink-0 ml-4"
                >
                  Get key
                </a>
              </div>

              {apiKeySuccess[provider.id] ? (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-2">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-small font-medium">Connected successfully!</span>
                  </div>
                  <p className="text-micro text-emerald-600 dark:text-emerald-500 mb-3">
                    Your API key is encrypted and stored securely.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setApiKeySuccess(prev => ({ ...prev, [provider.id]: false }));
                        if (onNavigateToCompile) {
                          onClose();
                          onNavigateToCompile();
                        }
                      }}
                      className="btn-primary text-micro px-3 py-1.5"
                    >
                      Try it now →
                    </button>
                    <button
                      onClick={() => setApiKeySuccess(prev => ({ ...prev, [provider.id]: false }))}
                      className="text-micro text-emerald-700 dark:text-emerald-400 hover:underline px-2 py-1.5"
                    >
                      Connect another
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={apiKeyInputs[provider.id] || ''}
                      onChange={(e) => setApiKeyInputs(prev => ({ ...prev, [provider.id]: e.target.value }))}
                      placeholder={provider.placeholder}
                      disabled={!user || apiKeyLoading[provider.id]}
                      className="input-field flex-1 text-small"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleConnectApiKey(provider.id);
                        }
                      }}
                    />
                    <button
                      onClick={() => handleConnectApiKey(provider.id)}
                      disabled={!user || apiKeyLoading[provider.id]}
                      className="btn-primary shrink-0 px-4 text-small disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {apiKeyLoading[provider.id] ? (
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                      ) : (
                        'Connect'
                      )}
                    </button>
                  </div>
                  {apiKeyError[provider.id] && (
                    <p className="text-micro text-red-600 dark:text-red-400">{apiKeyError[provider.id]}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDesignSettings = () => (
    <div className="space-y-5">
      <div>
        <label className="panel-label">Preferred Design Style</label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'minimal', label: 'Minimal', desc: 'Clean & simple' },
            { value: 'premium', label: 'Premium', desc: 'Polished & elegant' },
            { value: 'bold', label: 'Bold', desc: 'Impactful & vibrant' },
            { value: 'editorial', label: 'Editorial', desc: 'Sophisticated layout' },
          ].map((style) => (
            <button
              key={style.value}
              onClick={() => handleUpdate({ preferredDesignStyle: style.value as DesignStyle })}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                appSettings.preferredDesignStyle === style.value
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
              }`}
            >
              <div className="font-semibold text-sm">{style.label}</div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">{style.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-700">
        <div>
          <label className="panel-label">Default Background</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={appSettings.defaultBackgroundColor}
              onChange={(e) => handleUpdate({ defaultBackgroundColor: e.target.value })}
              className="color-input w-10 h-10 cursor-pointer"
            />
            <input
              type="text"
              value={appSettings.defaultBackgroundColor}
              onChange={(e) => handleUpdate({ defaultBackgroundColor: e.target.value })}
              className="flex-1 input-field font-mono text-micro"
            />
          </div>
        </div>

        <div>
          <label className="panel-label">Default Text Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={appSettings.defaultTextColor}
              onChange={(e) => handleUpdate({ defaultTextColor: e.target.value })}
              className="color-input w-10 h-10 cursor-pointer"
            />
            <input
              type="text"
              value={appSettings.defaultTextColor}
              onChange={(e) => handleUpdate({ defaultTextColor: e.target.value })}
              className="flex-1 input-field font-mono text-micro"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="panel-label">Default Font Family (Optional)</label>
        <input
          type="text"
          value={appSettings.defaultFontFamily || ''}
          onChange={(e) => handleUpdate({ defaultFontFamily: e.target.value })}
          placeholder="Inter, SF Pro, etc."
          className="input-field focus:ring-neutral-500"
        />
      </div>
    </div>
  );

  const renderFlowSettings = () => (
    <div className="space-y-5">
      <div>
        <label className="panel-label">Default App Type</label>
        <select
          value={appSettings.defaultAppType || ''}
          onChange={(e) => handleUpdate({ defaultAppType: e.target.value as any || null })}
          className="input-field focus:ring-neutral-500"
        >
          <option value="">Select a type...</option>
          <option value="fintech">Fintech</option>
          <option value="marketplace">Marketplace</option>
          <option value="social">Social</option>
          <option value="wellness">Wellness</option>
          <option value="saas">SaaS</option>
          <option value="ecommerce">E-commerce</option>
          <option value="education">Education</option>
          <option value="productivity">Productivity</option>
          <option value="healthcare">Healthcare</option>
          <option value="travel">Travel</option>
          <option value="food-delivery">Food Delivery</option>
          <option value="dating">Dating</option>
          <option value="gaming">Gaming</option>
          <option value="news-media">News & Media</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      <div>
        <label className="panel-label">Default Flow Depth</label>
        <div className="flex gap-2">
          {[
            { value: 'minimal', label: 'Minimal', desc: 'Essential screens' },
            { value: 'standard', label: 'Standard', desc: 'Common flows' },
            { value: 'full', label: 'Full', desc: 'Complete app' },
          ].map((depth) => (
            <button
              key={depth.value}
              onClick={() => handleUpdate({ defaultFlowDepth: depth.value as any })}
              className={`flex-1 py-2 px-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                appSettings.defaultFlowDepth === depth.value
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
              }`}
            >
              {depth.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderOutputSettings = () => (
    <div className="space-y-5">
      <div>
        <label className="panel-label">Default Output Target</label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'image', label: 'Image', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z', desc: 'PNG/JPG export' },
            { value: 'swiftui', label: 'SwiftUI', icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z', desc: 'iOS native code' },
            { value: 'react-native', label: 'React Native', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4', desc: 'Cross-platform' },
            { value: 'jetpack-compose', label: 'Jetpack Compose', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z', desc: 'Android native' },
          ].map((target) => (
            <button
              key={target.value}
              onClick={() => handleUpdate({ defaultOutputTarget: target.value as OutputTarget })}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                appSettings.defaultOutputTarget === target.value
                  ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
              }`}
            >
              <svg className="w-6 h-6 mb-2 text-neutral-600 dark:text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d={target.icon} />
              </svg>
              <div className="font-semibold text-sm">{target.label}</div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">{target.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderUISettings = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <label className="panel-label mb-0">Auto-save</label>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Automatically save your work</p>
        </div>
        <button
          onClick={() => handleUpdate({ autoSaveEnabled: !appSettings.autoSaveEnabled })}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            appSettings.autoSaveEnabled ? 'bg-neutral-900 dark:bg-neutral-100' : 'bg-neutral-300 dark:bg-neutral-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-neutral-100 dark:bg-neutral-800 transition-transform ${
              appSettings.autoSaveEnabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {appSettings.autoSaveEnabled && (
        <div>
          <label className="panel-label">Auto-save Interval: {appSettings.autoSaveInterval}s</label>
          <input
            type="range"
            min="10"
            max="120"
            step="10"
            value={appSettings.autoSaveInterval}
            onChange={(e) => handleUpdate({ autoSaveInterval: parseInt(e.target.value) })}
            className="w-full"
          />
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-neutral-200 dark:border-neutral-700">
        <div>
          <label className="panel-label mb-0">Show Tips</label>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Display helpful tips and hints</p>
        </div>
        <button
          onClick={() => handleUpdate({ showTips: !appSettings.showTips })}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            appSettings.showTips ? 'bg-neutral-900 dark:bg-neutral-100' : 'bg-neutral-300 dark:bg-neutral-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-neutral-100 dark:bg-neutral-800 transition-transform ${
              appSettings.showTips ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <label className="panel-label mb-0">Enable Animations</label>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Smooth UI transitions</p>
        </div>
        <button
          onClick={() => handleUpdate({ enableAnimations: !appSettings.enableAnimations })}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            appSettings.enableAnimations ? 'bg-neutral-900 dark:bg-neutral-100' : 'bg-neutral-300 dark:bg-neutral-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-neutral-100 dark:bg-neutral-800 transition-transform ${
              appSettings.enableAnimations ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <label className="panel-label mb-0">Compact Mode</label>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Reduce spacing for more content</p>
        </div>
        <button
          onClick={() => handleUpdate({ compactMode: !appSettings.compactMode })}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            appSettings.compactMode ? 'bg-neutral-900 dark:bg-neutral-100' : 'bg-neutral-300 dark:bg-neutral-600'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-neutral-100 dark:bg-neutral-800 transition-transform ${
              appSettings.compactMode ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );

  const renderAccountSettings = () => (
    <div className="space-y-5">
      {user ? (
        // Signed in state
        <div className="space-y-5">
          {/* User Profile Card */}
          <div className="p-5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-neutral-700 to-neutral-900 dark:from-neutral-500 dark:to-neutral-700 flex items-center justify-center text-white text-2xl font-semibold shrink-0">
                {user.email?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-h3 font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {user.email}
                </h4>
                <p className="text-caption text-neutral-600 dark:text-neutral-400 mt-1">
                  Signed in
                </p>
                <p className="text-micro text-neutral-500 dark:text-neutral-500 mt-1">
                  User ID: {user.id.slice(0, 8)}...
                </p>
              </div>
            </div>
          </div>

          {/* Sign Out Button */}
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-700">
            <button
              onClick={async () => {
                await signOut();
              }}
              className="w-full py-2.5 px-4 rounded-lg border-2 border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      ) : (
        // Not signed in state
        <div className="space-y-5">
          {!showLoginModal ? (
            // Show login prompt
            <div className="space-y-4">
              <div className="p-5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-center">
                <svg className="w-12 h-12 mx-auto mb-3 text-neutral-400 dark:text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <h4 className="text-h3 font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
                  Sign in to your account
                </h4>
                <p className="text-body text-neutral-600 dark:text-neutral-400 mb-4">
                  Access your saved projects and sync across devices
                </p>
                <button
                  onClick={() => setShowLoginModal(true)}
                  disabled={authLoading}
                  className="btn-primary w-full"
                >
                  {authLoading ? 'Loading...' : 'Sign In'}
                </button>
              </div>
            </div>
          ) : (
            // Login/Signup form
            <div className="space-y-4">
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setIsSignUp(false)}
                  className={`flex-1 py-2 rounded-lg border-2 text-sm font-semibold transition-all ${
                    !isSignUp
                      ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsSignUp(true)}
                  className={`flex-1 py-2 rounded-lg border-2 text-sm font-semibold transition-all ${
                    isSignUp
                      ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <div>
                <label className="panel-label">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="input-field focus:ring-neutral-500"
                />
              </div>

              <div>
                <label className="panel-label">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field focus:ring-neutral-500"
                />
              </div>

              <button
                onClick={async () => {
                  if (!email || !password) {
                    alert('Please enter email and password');
                    return;
                  }
                  try {
                    if (isSignUp) {
                      await signUp(email, password);
                      alert('Account created! Please check your email to verify.');
                    } else {
                      await signIn(email, password);
                      setShowLoginModal(false);
                      setEmail('');
                      setPassword('');
                    }
                  } catch (error) {
                    console.error('Auth error:', error);
                    alert(error instanceof Error ? error.message : 'Authentication failed');
                  }
                }}
                disabled={authLoading}
                className="btn-primary w-full disabled:opacity-50"
              >
                {authLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In')}
              </button>

              <button
                onClick={() => {
                  setShowLoginModal(false);
                  setEmail('');
                  setPassword('');
                }}
                className="w-full py-2 text-body text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'export': return renderExportSettings();
      case 'device': return renderDeviceSettings();
      case 'resolution': return renderResolutionSettings();
      case 'ai': return renderAISettings();
      case 'integrations': return renderIntegrationsSettings();
      case 'design': return renderDesignSettings();
      case 'flow': return renderFlowSettings();
      case 'output': return renderOutputSettings();
      case 'ui': return renderUISettings();
      case 'account': return renderAccountSettings();
      default: return renderExportSettings();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-white dark:bg-neutral-900 rounded-xl shadow-float-intense w-full max-w-4xl max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-h1 font-semibold text-neutral-900 dark:text-neutral-100">Settings</h2>
          <button
            onClick={onClose}
            className="btn-icon"
            aria-label="Close settings"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex h-[calc(90vh-140px)]">
          {/* Sidebar */}
          <div className="w-56 border-r border-neutral-200 dark:border-neutral-800 overflow-y-auto">
            <nav className="p-3 space-y-1">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-body font-medium transition-all ${
                    activeSection === section.id
                      ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`}
                >
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={section.icon} />
                  </svg>
                  {section.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl">
              <h3 className="text-h2 font-semibold text-neutral-900 dark:text-neutral-100 mb-4 capitalize">
                {sections.find(s => s.id === activeSection)?.label}
              </h3>
              {renderActiveSection()}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all settings to defaults?')) {
                resetSettings();
              }
            }}
            className="text-body text-neutral-600 dark:text-neutral-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            Reset to Defaults
          </button>
          <button
            onClick={onClose}
            className="btn-primary"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
