import { useState, useEffect } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { useToast } from '../ui/Toast';

interface SavedItemsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SavedItemsModal({ isOpen, onClose }: SavedItemsModalProps) {
  const { authState, loadSavedFlows, loadImageToCodeHistory } = useAppStore();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<'flows' | 'history'>('flows');
  const [flows, setFlows] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && authState.isAuthenticated) {
      loadData();
    }
  }, [isOpen, activeTab]);

  const loadData = async () => {
    if (!authState.isAuthenticated) {
      toast.error('Please sign in to view saved items');
      return;
    }

    setIsLoading(true);
    try {
      if (activeTab === 'flows') {
        const data = await loadSavedFlows();
        setFlows(data);
        toast.success(`Loaded ${data.length} saved flows`);
      } else {
        const data = await loadImageToCodeHistory();
        setHistory(data);
        toast.success(`Loaded ${data.length} image-to-code records`);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load saved items');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
              Saved Items
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
              aria-label="Close"
            >
              <svg className="w-5 h-5 text-neutral-600 dark:text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setActiveTab('flows')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'flows'
                  ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              App Flows ({flows.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              Image to Code ({history.length})
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 dark:border-neutral-100"></div>
            </div>
          ) : activeTab === 'flows' ? (
            <FlowsList flows={flows} formatDate={formatDate} />
          ) : (
            <HistoryList history={history} formatDate={formatDate} />
          )}
        </div>
      </div>
    </div>
  );
}

function FlowsList({ flows, formatDate }: { flows: any[]; formatDate: (date: string) => string }) {
  if (flows.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="w-16 h-16 mx-auto text-neutral-300 dark:text-neutral-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p className="text-neutral-600 dark:text-neutral-400">No saved flows yet</p>
        <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-2">Generate a flow to see it here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {flows.map((flow) => (
        <div
          key={flow.id}
          className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 capitalize">
                {flow.flow_type} App Flow
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Depth: {flow.depth} • Features: {flow.features?.length || 0} • Screens: {flow.screens?.length || 0}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-2">
                {formatDate(flow.created_at)}
              </p>
            </div>
            <button
              className="px-3 py-1.5 text-sm bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
              onClick={() => {
                // TODO: Load this flow into the builder
                console.log('Load flow:', flow.id);
              }}
            >
              Load
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function HistoryList({ history, formatDate }: { history: any[]; formatDate: (date: string) => string }) {
  if (history.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="w-16 h-16 mx-auto text-neutral-300 dark:text-neutral-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-neutral-600 dark:text-neutral-400">No analysis history yet</p>
        <p className="text-sm text-neutral-500 dark:text-neutral-500 mt-2">Upload an image to analyze</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {history.map((record) => (
        <div
          key={record.id}
          className="p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-medium uppercase">
                  {record.framework}
                </span>
                {record.warnings?.length > 0 && (
                  <span className="text-xs px-2 py-1 rounded bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400">
                    {record.warnings.length} warning{record.warnings.length !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2 line-clamp-2">
                {record.image_url?.startsWith('http') ? (
                  <img src={record.image_url} alt="Analyzed" className="w-20 h-20 object-cover rounded" />
                ) : (
                  'Base64 image data'
                )}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-2">
                {formatDate(record.created_at)}
              </p>
            </div>
            <button
              className="px-3 py-1.5 text-sm bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
              onClick={() => {
                // TODO: View code details
                console.log('View record:', record.id);
              }}
            >
              View
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
