import { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import { useAuth } from './hooks/useAuth';
import TopToolbar from './components/layout/TopToolbar';
import LeftSidebar from './components/layout/LeftSidebar';
import CenterWorkspace from './components/layout/CenterWorkspace';
import RightSidebar from './components/layout/RightSidebar';
import ImageToCodeWorkflow from './components/workflows/ImageToCodeWorkflow';
import ImproveMode from './components/workflows/ImproveMode';
import AIChatMode from './components/workflows/AIChatMode';
import AppFlowBuilder from './components/workflows/AppFlowBuilder';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

function App() {
  const { theme, initializeDemoSlides, slides, mode, setMode } = useAppStore();
  const { user } = useAuth();

  // Initialize mode from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode');
    if (modeParam && ['edit', 'compile', 'flow', 'improve', 'chat'].includes(modeParam)) {
      setMode(modeParam as 'edit' | 'compile' | 'flow' | 'improve' | 'chat');
    }
  }, []);

  // Update URL when mode changes
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', mode);
    window.history.replaceState({}, '', url.toString());
  }, [mode]);

  useEffect(() => {
    console.log('App mounted, slides length:', slides.length);
    if (slides.length === 0) {
      console.log('Initializing demo slides...');
      initializeDemoSlides();
      console.log('Demo slides initialized');
    }
  }, [slides.length, initializeDemoSlides]);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if user is typing in an input or textarea
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || 
                      target.tagName === 'TEXTAREA' || 
                      target.isContentEditable;
      
      if (!isInput && (e.metaKey || e.ctrlKey)) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          useAppStore.getState().undo();
        } else if ((e.key === 'z' && e.shiftKey) || e.key === 'y') {
          e.preventDefault();
          useAppStore.getState().redo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);
  
  // Add prefers-reduced-motion support
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    const updateReducedMotionClass = (e: MediaQueryListEvent) => {
      if (e.matches) {
        document.documentElement.classList.add('reduce-motion');
      } else {
        document.documentElement.classList.remove('reduce-motion');
      }
    };
    
    if (mediaQuery.matches) {
      document.documentElement.classList.add('reduce-motion');
    } else {
      document.documentElement.classList.remove('reduce-motion');
    }
    
    mediaQuery.addEventListener('change', updateReducedMotionClass);
    
    return () => {
      mediaQuery.removeEventListener('change', updateReducedMotionClass);
    };
  }, []);

  return (
    <ErrorBoundary>
      <div className="h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950">
        <ErrorBoundary fallback={<div className="p-4 text-red-600">Toolbar failed to load</div>}>
          <TopToolbar />
        </ErrorBoundary>
        <div className="flex-1 flex overflow-hidden">
          <div key={mode} className="flex-1 flex animate-in fade-in duration-200">
            {mode === 'edit' ? (
              <>
                <ErrorBoundary fallback={<div className="p-4 text-red-600">Sidebar failed to load</div>}>
                  <LeftSidebar />
                </ErrorBoundary>
                <ErrorBoundary fallback={<div className="flex-1 p-4 text-red-600">Workspace failed to load</div>}>
                  <CenterWorkspace />
                </ErrorBoundary>
                <ErrorBoundary fallback={<div className="p-4 text-red-600">Panel failed to load</div>}>
                  <RightSidebar />
                </ErrorBoundary>
              </>
            ) : mode === 'chat' ? (
              <AIChatMode />
            ) : mode === 'improve' ? (
              <ImproveMode />
            ) : mode === 'flow' ? (
              <AppFlowBuilder />
            ) : (
              <ImageToCodeWorkflow />
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;
