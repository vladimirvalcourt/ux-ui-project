import { useEffect, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { critiqueDesign, type DesignCritique, type DesignScore } from '../../services/designCritique';

export default function ImproveMode() {
  const { slides, activeSlideId } = useAppStore();
  const [critiques, setCritiques] = useState<DesignCritique[]>([]);
  const [score, setScore] = useState<DesignScore | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const activeSlide = slides.find(s => s.id === activeSlideId);

  useEffect(() => {
    if (!activeSlide) return;
    
    setIsAnalyzing(true);
    // Simulate analysis delay for UX
    const timeoutId = setTimeout(() => {
      const result = critiqueDesign(activeSlide);
      setCritiques(result.critiques);
      setScore(result.score);
      setIsAnalyzing(false);
    }, 800);
    
    return () => clearTimeout(timeoutId);
  }, [activeSlide]);

  if (!activeSlide) {
    return (
      <div className="flex-1 flex items-center justify-center text-neutral-500 dark:text-neutral-400">
        Select a slide to improve
      </div>
    );
  }

  const severityIcon = {
    error: (
      <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    warning: (
      <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    suggestion: (
      <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  const categoryLabels: Record<string, string> = {
    spacing: 'Spacing',
    hierarchy: 'Hierarchy',
    consistency: 'Consistency',
    'native-feel': 'Native Feel',
    accessibility: 'Accessibility',
  };

  return (
    <div className="flex-1 flex bg-neutral-50 dark:bg-neutral-950">
      {/* Left Panel - Score Overview */}
      <div className="w-80 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-h3 font-semibold text-neutral-900 dark:text-neutral-100">
            Quality Score
          </h2>
          <button
            className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            title="Scores are based on spacing, hierarchy, consistency, native feel, and accessibility best practices. Higher scores indicate better adherence to design principles."
            aria-label="How is this score calculated?"
          >
            <svg className="w-4 h-4 text-neutral-500 dark:text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>

        {isAnalyzing ? (
          <div className="flex items-center justify-center py-12">
            <svg className="animate-spin w-8 h-8 text-accent-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        ) : score ? (
          <div className="space-y-6">
            {/* Overall Score */}
            <div className="text-center p-6 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700">
              <div className="text-5xl font-bold text-accent-600 dark:text-accent-400 mb-2">
                {score.overall}
              </div>
              <div className="text-caption text-neutral-600 dark:text-neutral-400">Overall Score</div>
            </div>

            {/* Category Scores */}
            <div className="space-y-3">
              {[
                { label: 'Spacing', value: score.spacing },
                { label: 'Hierarchy', value: score.hierarchy },
                { label: 'Consistency', value: score.consistency },
                { label: 'Native Feel', value: score.nativeFeel },
                { label: 'Accessibility', value: score.accessibility },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-micro">
                    <span className="text-neutral-700 dark:text-neutral-300">{item.label}</span>
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">{item.value}%</span>
                  </div>
                  <div className="h-2 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.value >= 80 ? 'bg-emerald-500' : item.value >= 60 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Center Panel - Critiques List */}
      <div className="flex-1 overflow-auto custom-scrollbar p-6">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-h3 font-semibold text-neutral-900 dark:text-neutral-100">
              Recommendations
            </h2>
            <div className="text-caption text-neutral-500 dark:text-neutral-400">
              {critiques.length} recommendation{critiques.length !== 1 ? 's' : ''}
            </div>
          </div>

          {critiques.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-emerald-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-body-large font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Excellent Work
              </p>
              <p className="text-caption text-neutral-500 dark:text-neutral-400">
                This screen meets professional design standards.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {critiques.map((critique) => (
                <div
                  key={critique.id}
                  className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                      {severityIcon[critique.severity]}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-micro font-medium px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                          {categoryLabels[critique.category]}
                        </span>
                        <span className="text-micro text-neutral-400 dark:text-neutral-500">
                          {Math.round(critique.confidence * 100)}% confident
                        </span>
                      </div>
                      
                      <p className="text-small font-medium text-neutral-900 dark:text-neutral-100 mb-2">
                        {critique.message}
                      </p>
                      
                      {critique.suggestion && (
                        <p className="text-micro text-neutral-600 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-800/50 p-2 rounded">
                          💡 {critique.suggestion}
                        </p>
                      )}
                      
                      {critique.affectedElement && (
                        <p className="text-micro text-neutral-500 dark:text-neutral-500 mt-2">
                          Affects: "{critique.affectedElement}"
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
