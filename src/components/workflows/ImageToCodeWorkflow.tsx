import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import UploadZone from '../imageToCode/UploadZone';
import AnalysisProgress from '../imageToCode/AnalysisProgress';
import FrameworkSelector from '../imageToCode/FrameworkSelector';
import CodeViewer from '../imageToCode/CodeViewer';
import AssumptionsPanel from '../imageToCode/AssumptionsPanel';
import WarningsBanner from '../imageToCode/WarningsBanner';
import SchemaViewer from '../imageToCode/SchemaViewer';
import DesignTokensPanel from '../imageToCode/DesignTokensPanel';
import { getActiveProviderConfig, getConfiguredProviders } from '../../services/imageToCode/aiRouter';

export default function ImageToCodeWorkflow() {
  const { analysisStatus, uploadedImage, appSettings } = useAppStore();
  const [rightPanelTab, setRightPanelTab] = useState<'assumptions' | 'schema' | 'tokens'>('assumptions');
  
  // Get active provider info
  const providerConfig = getActiveProviderConfig(appSettings);
  const configuredProviders = getConfiguredProviders(appSettings);

  // Show upload zone if no image uploaded yet
  if (!uploadedImage) {
    return <UploadZone />;
  }

  // Show progress during analysis
  if (analysisStatus !== 'complete' && analysisStatus !== 'error') {
    return <AnalysisProgress />;
  }

  // Show results
  return (
    <div className="flex-1 flex bg-neutral-50 dark:bg-neutral-950 overflow-auto">
      {/* Left Panel - Image Preview & Framework Selector */}
      <div className="w-80 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col shrink-0">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-3">
            Source Image
          </h2>
          {uploadedImage && (
            <div className="rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-700">
              <img src={uploadedImage} alt="Uploaded" className="w-full h-auto" />
            </div>
          )}
        </div>
        
        <div className="p-4 flex-1">
          <FrameworkSelector />
        </div>
      </div>

      {/* Center Panel - Code Viewer */}
      <div className="flex-1 flex flex-col min-w-0">
        <WarningsBanner />
        <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                Generated Code
              </h2>
              {/* Compact Provider Indicator */}
              {providerConfig.isConfigured ? (
                <div className="w-2 h-2 rounded-full bg-emerald-500" title={`${providerConfig.provider} connected`} />
              ) : (
                <div className="w-2 h-2 rounded-full bg-amber-500" title={`${providerConfig.provider} not configured`} />
              )}
            </div>
            <button
              onClick={() => useAppStore.getState().resetCompilation()}
              className="text-xs text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              ← Upload New Image
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <CodeViewer />
        </div>
      </div>

      {/* Right Panel - Tabs */}
      <div className="w-96 border-l border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col shrink-0">
        {/* Tab Headers */}
        <div className="flex border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            onClick={() => setRightPanelTab('assumptions')}
            className={`flex-1 px-4 py-3 text-xs font-medium transition-colors ${
              rightPanelTab === 'assumptions'
                ? 'text-neutral-900 dark:text-neutral-100 border-b-2 border-neutral-900 dark:border-neutral-100'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Assumptions
          </button>
          <button
            onClick={() => setRightPanelTab('schema')}
            className={`flex-1 px-4 py-3 text-xs font-medium transition-colors ${
              rightPanelTab === 'schema'
                ? 'text-neutral-900 dark:text-neutral-100 border-b-2 border-neutral-900 dark:border-neutral-100'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Schema
          </button>
          <button
            onClick={() => setRightPanelTab('tokens')}
            className={`flex-1 px-4 py-3 text-xs font-medium transition-colors ${
              rightPanelTab === 'tokens'
                ? 'text-neutral-900 dark:text-neutral-100 border-b-2 border-neutral-900 dark:border-neutral-100'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Tokens
          </button>
        </div>
        
        {/* Tab Content */}
        <div className="flex-1 overflow-auto">
          {rightPanelTab === 'assumptions' && <AssumptionsPanel />}
          {rightPanelTab === 'schema' && <SchemaViewer />}
          {rightPanelTab === 'tokens' && <DesignTokensPanel />}
        </div>
      </div>
    </div>
  );
}
