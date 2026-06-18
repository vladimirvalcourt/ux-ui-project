import { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import type { TextOverlay } from '../../store/types';
import { ContextualTip } from '../ui/ContextualTip';

type SectionId = 'frame' | 'text' | 'background' | 'layout' | 'export';

const ASPECT_PRESETS = [
  { label: 'App Store', value: 'app-store-portrait' as const, desc: '1242 x 2688' },
  { label: 'Google Play', value: 'google-play-phone' as const, desc: '1080 x 2340' },
  { label: 'Tablet', value: 'tablet' as const, desc: '2048 x 2732' },
];

function SectionHeader({ title, id, active, onToggle }: { title: string; id: SectionId; active: SectionId | null; onToggle: (id: SectionId) => void }) {
  return (
    <button onClick={() => onToggle(id)} className="panel-header">
      <span className="text-caption font-semibold text-neutral-700 dark:text-neutral-300">{title}</span>
      <svg className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-150 ${active === id ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
}

export default function RightSidebar() {
  const { activeSlideId, slides, updateSlide, selectedTextOverlayId, setSelectedTextOverlay } = useAppStore();
  const [activeSection, setActiveSection] = useState<SectionId | null>('frame');
  const activeSlide = slides.find((s) => s.id === activeSlideId);

  const toggleSection = (section: SectionId) => setActiveSection(activeSection === section ? null : section);

  if (!activeSlide) {
    return (
      <aside className="w-[300px] bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 flex items-center justify-center shrink-0">
        <p className="text-caption text-neutral-400 dark:text-neutral-500">Select a slide to edit</p>
      </aside>
    );
  }

  const updateOverlay = (id: string, updates: Partial<TextOverlay>) => {
    updateSlide(activeSlide.id, { textOverlays: activeSlide.textOverlays.map((o) => o.id === id ? { ...o, ...updates } : o) });
  };

  const updateOverlayStyle = (id: string, style: Partial<TextOverlay['style']>) => {
    updateSlide(activeSlide.id, { textOverlays: activeSlide.textOverlays.map((o) => o.id === id ? { ...o, style: { ...o.style, ...style } } : o) });
  };

  const addOverlay = (type: TextOverlay['type']) => {
    const overlay: TextOverlay = {
      id: crypto.randomUUID(), type,
      text: type === 'headline' ? 'Headline' : type === 'subheadline' ? 'Supporting text' : 'LABEL',
      position: { x: 50, y: type === 'badge' ? 60 : type === 'headline' ? 100 : 180 },
      style: {
        fontSize: type === 'headline' ? 42 : type === 'subheadline' ? 18 : 13,
        fontWeight: type === 'headline' ? 600 : type === 'badge' ? 600 : 400,
        color: type === 'badge' ? '#2563eb' : '#171717', align: 'center',
        width: type === 'badge' ? 80 : 600, padding: type === 'badge' ? 8 : 0,
        letterSpacing: type === 'headline' ? -0.5 : type === 'badge' ? 0.5 : 0,
        lineHeight: type === 'headline' ? 1.2 : 1.5,
      },
      visible: true,
    };
    updateSlide(activeSlide.id, { textOverlays: [...activeSlide.textOverlays, overlay] });
  };

  return (
    <aside className="w-[320px] bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 overflow-y-auto custom-scrollbar shrink-0">
      {/* Frame */}
      <div className="panel-section">
        <SectionHeader title="Frame" id="frame" active={activeSection} onToggle={toggleSection} />
        <div className={`overflow-hidden transition-all duration-150 ease-out ${activeSection === 'frame' ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-4 pb-5 space-y-4">
            <div>
              <label className="panel-label">Frame Style</label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['iphone', 'android', 'tablet', 'mac', 'none'] as const).map((type) => (
                  <button key={type} onClick={() => {
                    // Update canvas dimensions based on device type
                    let dims;
                    switch (type) {
                      case 'iphone':
                        dims = { width: 1242, height: 2688 };
                        break;
                      case 'android':
                        dims = { width: 1080, height: 2340 };
                        break;
                      case 'tablet':
                        dims = { width: 2048, height: 2732 };
                        break;
                      case 'mac':
                        dims = { width: 2560, height: 1600 };
                        break;
                      default:
                        dims = activeSlide.canvasDimensions;
                    }
                    updateSlide(activeSlide.id, { 
                      frame: { ...activeSlide.frame, type },
                      canvasDimensions: dims,
                      aspectRatio: type === 'none' ? 'custom' : activeSlide.aspectRatio
                    });
                  }}
                    className={`px-2 py-2 rounded-md text-micro font-semibold transition-all duration-150 ${activeSlide.frame.type === type ? 'bg-accent-600 text-white' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'}`}>
                    {type === 'none' ? 'None' : type === 'iphone' ? 'iOS' : type === 'android' ? 'Droid' : type === 'mac' ? 'Mac' : 'Tablet'}
                  </button>
                ))}
              </div>
            </div>
            {activeSlide.frame.type !== 'none' && (
              <>
                {/* Orientation Toggle */}
                <div>
                  <label className="panel-label">Orientation</label>
                  <div className="flex gap-1 p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
                    {(['portrait', 'landscape'] as const).map((orient) => (
                      <button key={orient} onClick={() => {
                        const dims = orient === 'portrait' 
                          ? activeSlide.canvasDimensions.width > activeSlide.canvasDimensions.height
                            ? { width: activeSlide.canvasDimensions.height, height: activeSlide.canvasDimensions.width }
                            : activeSlide.canvasDimensions
                          : activeSlide.canvasDimensions.height > activeSlide.canvasDimensions.width
                            ? { width: activeSlide.canvasDimensions.height, height: activeSlide.canvasDimensions.width }
                            : activeSlide.canvasDimensions;
                        updateSlide(activeSlide.id, { 
                          frame: { ...activeSlide.frame, orientation: orient },
                          canvasDimensions: dims
                        });
                      }}
                        className={`flex-1 py-2 rounded-md text-caption font-semibold transition-all duration-150 ${activeSlide.frame.orientation === orient || (!activeSlide.frame.orientation && orient === 'portrait') ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100' : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'}`}>
                        {orient[0].toUpperCase() + orient.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="panel-label">Frame</label>
                  <div className="flex items-center gap-2.5">
                    <input type="color" value={activeSlide.frame.color} onChange={(e) => updateSlide(activeSlide.id, { frame: { ...activeSlide.frame, color: e.target.value } })} className="color-input w-10 h-10 rounded-lg cursor-pointer" aria-label="Frame color" />
                    <div className="flex gap-1.5 flex-wrap">
                      {['#1a1a1a', '#000000', '#f5f5f5', '#ffffff', '#c0c0c0', '#2563eb', '#dc2626', '#16a34a'].map((c) => (
                        <button key={c} onClick={() => updateSlide(activeSlide.id, { frame: { ...activeSlide.frame, color: c } })}
                          className={`w-7 h-7 rounded-lg border-2 transition-all duration-150 ${activeSlide.frame.color === c ? 'border-accent-500 scale-110' : 'border-neutral-200 dark:border-neutral-700 hover:scale-105'}`}
                          style={{ backgroundColor: c }} aria-label={`Select color ${c}`} />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Border Width Control */}
                <div>
                  <label className="panel-label">Border Width: {activeSlide.frame.borderWidth || 7}px</label>
                  <input type="range" min={2} max={20} value={activeSlide.frame.borderWidth || 7} onChange={(e) => updateSlide(activeSlide.id, { frame: { ...activeSlide.frame, borderWidth: parseInt(e.target.value) } })} aria-label="Border width" />
                </div>

                {/* Corner Radius Control */}
                <div>
                  <label className="panel-label">Corner Radius: {activeSlide.frame.borderRadius || 'auto'}px</label>
                  <input type="range" min={0} max={50} value={activeSlide.frame.borderRadius || 0} onChange={(e) => updateSlide(activeSlide.id, { frame: { ...activeSlide.frame, borderRadius: parseInt(e.target.value) } })} aria-label="Corner radius" />
                </div>

                {/* Shadow Intensity */}
                <div>
                  <label className="panel-label">Shadow Intensity: {activeSlide.frame.shadowIntensity || 50}%</label>
                  <div className="flex items-center gap-3">
                    <input type="checkbox" checked={activeSlide.frame.shadow} onChange={(e) => updateSlide(activeSlide.id, { frame: { ...activeSlide.frame, shadow: e.target.checked } })}
                      className="rounded-md border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-400 focus:ring-neutral-900 dark:focus:ring-neutral-100 w-4 h-4"
                      aria-label="Enable drop shadow" />
                    <span className="text-caption text-neutral-600 dark:text-neutral-400">Enable</span>
                  </div>
                  {activeSlide.frame.shadow && (
                    <input type="range" min={0} max={100} value={activeSlide.frame.shadowIntensity || 50} onChange={(e) => updateSlide(activeSlide.id, { frame: { ...activeSlide.frame, shadowIntensity: parseInt(e.target.value) } })} aria-label="Shadow intensity" />
                  )}
                </div>

                {/* Status Bar & Notch Toggles (Mobile Only) */}
                {(activeSlide.frame.type === 'iphone' || activeSlide.frame.type === 'android') && (
                  <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-700">
                    <label className="flex items-center justify-between cursor-pointer py-1">
                      <span className="text-caption font-medium text-neutral-700 dark:text-neutral-300">Status Bar</span>
                      <input type="checkbox" checked={activeSlide.frame.showStatusBar || false} onChange={(e) => updateSlide(activeSlide.id, { frame: { ...activeSlide.frame, showStatusBar: e.target.checked } })}
                        className="rounded-md border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-400 focus:ring-neutral-900 dark:focus:ring-neutral-100 w-4 h-4" />
                    </label>
                    {activeSlide.frame.type === 'iphone' && (
                      <label className="flex items-center justify-between cursor-pointer py-1">
                        <span className="text-caption font-medium text-neutral-700 dark:text-neutral-300">Dynamic Island</span>
                        <input type="checkbox" checked={activeSlide.frame.showNotch || false} onChange={(e) => updateSlide(activeSlide.id, { frame: { ...activeSlide.frame, showNotch: e.target.checked } })}
                          className="rounded-md border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-400 focus:ring-neutral-900 dark:focus:ring-neutral-100 w-4 h-4" />
                      </label>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Text */}
      <div className="panel-section">
        <SectionHeader title="Text" id="text" active={activeSection} onToggle={toggleSection} />
        <div className={`overflow-hidden transition-all duration-150 ease-out ${activeSection === 'text' ? 'max-h-[3000px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-4 pb-5 space-y-4">
            {activeSlide.textOverlays.length === 0 && (
              <>
                <ContextualTip
                  title="Add Text Overlays"
                  description="Highlight key features with headlines, badges, or captions to make your screenshots more engaging."
                  actionLabel="Add Headline"
                  onAction={() => addOverlay('headline')}
                />
                <p className="text-caption text-neutral-500 dark:text-neutral-400 py-2">Or choose a template below for quick setup.</p>
              </>
            )}
            {activeSlide.textOverlays.map((overlay) => {
              const isSel = selectedTextOverlayId === overlay.id;
              return (
                <div key={overlay.id} onClick={() => setSelectedTextOverlay(overlay.id)}
                  className={`p-3 rounded-lg space-y-3 cursor-pointer transition-all duration-150 ${isSel ? 'bg-accent-50 dark:bg-accent-950/20 border border-accent-200 dark:border-accent-800 shadow-sm' : 'bg-neutral-50 dark:bg-neutral-800/60 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-micro font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">{overlay.type}</span>
                    <div className="flex gap-1">
                      <button onClick={(e) => { e.stopPropagation(); updateOverlay(overlay.id, { visible: !overlay.visible }); }}
                        className={`p-1 rounded-md transition-colors ${overlay.visible ? 'text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-700' : 'text-neutral-300 dark:text-neutral-600 hover:bg-neutral-200 dark:hover:bg-neutral-700'}`} title={overlay.visible ? 'Hide' : 'Show'} aria-label={overlay.visible ? 'Hide overlay' : 'Show overlay'}>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          {overlay.visible
                            ? <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            : <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M3 3l18 18" />}
                        </svg>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); updateSlide(activeSlide.id, { textOverlays: activeSlide.textOverlays.filter((o) => o.id !== overlay.id) }); if (selectedTextOverlayId === overlay.id) setSelectedTextOverlay(null); }}
                        className="p-1 text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md transition-colors" title="Remove" aria-label="Remove overlay">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </div>
                  <input type="text" value={overlay.text} onChange={(e) => updateOverlay(overlay.id, { text: e.target.value })} className="input-field text-body font-medium" placeholder="Enter text..." onClick={(e) => e.stopPropagation()} aria-label="Text content" />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Size</label>
                      <input type="number" value={overlay.style.fontSize} onChange={(e) => updateOverlayStyle(overlay.id, { fontSize: parseInt(e.target.value) || 16 })} className="input-field text-small !py-2" min={8} max={120} onClick={(e) => e.stopPropagation()} aria-label="Font size" />
                    </div>
                    <div>
                      <label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Weight</label>
                      <select value={overlay.style.fontWeight} onChange={(e) => updateOverlayStyle(overlay.id, { fontWeight: parseInt(e.target.value) })} className="input-field text-small !py-2" onClick={(e) => e.stopPropagation()} aria-label="Font weight">
                        <option value={400}>Regular</option><option value={500}>Medium</option><option value={600}>Semibold</option><option value={700}>Bold</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Color</label>
                      <input type="color" value={overlay.style.color} onChange={(e) => updateOverlayStyle(overlay.id, { color: e.target.value })} className="color-input w-full h-10 rounded-md cursor-pointer" onClick={(e) => e.stopPropagation()} aria-label="Text color" />
                    </div>
                    <div>
                      <label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Align</label>
                      <div className="flex gap-1 mt-0.5">
                        {(['left', 'center', 'right'] as const).map((a) => (
                          <button key={a} onClick={(e) => { e.stopPropagation(); updateOverlayStyle(overlay.id, { align: a }); }}
                            className={`flex-1 py-2 rounded-md text-micro font-semibold transition-all duration-150 ${overlay.style.align === a ? 'bg-accent-600 text-white' : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-600'}`}>
                            {a[0].toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Font Family & Transform */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Font</label>
                      <select value={overlay.style.fontFamily || 'system'} onChange={(e) => updateOverlayStyle(overlay.id, { fontFamily: e.target.value === 'system' ? undefined : e.target.value })} className="input-field text-small !py-2" onClick={(e) => e.stopPropagation()} aria-label="Font family">
                        <option value="system">System</option>
                        <option value="Inter">Inter</option>
                        <option value="Roboto">Roboto</option>
                        <option value="SF Pro">SF Pro</option>
                        <option value="Helvetica">Helvetica</option>
                        <option value="Georgia">Georgia</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Transform</label>
                      <select value={overlay.style.textTransform || 'none'} onChange={(e) => updateOverlayStyle(overlay.id, { textTransform: e.target.value as 'none' | 'uppercase' | 'lowercase' | 'capitalize' })} className="input-field text-small !py-2" onClick={(e) => e.stopPropagation()} aria-label="Text transform">
                        <option value="none">None</option>
                        <option value="uppercase">UPPERCASE</option>
                        <option value="lowercase">lowercase</option>
                        <option value="capitalize">Capitalize</option>
                      </select>
                    </div>
                  </div>

                  {/* Opacity & Line Height */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Opacity: {overlay.style.opacity ?? 100}%</label>
                      <input type="range" min={0} max={100} value={overlay.style.opacity ?? 100} onChange={(e) => updateOverlayStyle(overlay.id, { opacity: parseInt(e.target.value) })} onClick={(e) => e.stopPropagation()} aria-label="Text opacity" />
                    </div>
                    <div>
                      <label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Line Height</label>
                      <input type="number" step={0.1} value={overlay.style.lineHeight || 1.4} onChange={(e) => updateOverlayStyle(overlay.id, { lineHeight: parseFloat(e.target.value) || 1.4 })} className="input-field text-small !py-2" onClick={(e) => e.stopPropagation()} aria-label="Line height" />
                    </div>
                  </div>
                  {isSel && (
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-700">
                      <div><label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">X</label><input type="number" value={overlay.position.x} onChange={(e) => updateOverlay(overlay.id, { position: { ...overlay.position, x: parseInt(e.target.value) || 0 } })} className="input-field text-small !py-2" onClick={(e) => e.stopPropagation()} aria-label="X position" /></div>
                      <div><label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Y</label><input type="number" value={overlay.position.y} onChange={(e) => updateOverlay(overlay.id, { position: { ...overlay.position, y: parseInt(e.target.value) || 0 } })} className="input-field text-small !py-2" onClick={(e) => e.stopPropagation()} aria-label="Y position" /></div>
                      <div><label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Width</label><input type="number" value={overlay.style.width} onChange={(e) => updateOverlayStyle(overlay.id, { width: parseInt(e.target.value) || 100 })} className="input-field text-small !py-2" onClick={(e) => e.stopPropagation()} aria-label="Width" /></div>
                      <div><label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Spacing</label><input type="number" step={0.1} value={overlay.style.letterSpacing} onChange={(e) => updateOverlayStyle(overlay.id, { letterSpacing: parseFloat(e.target.value) || 0 })} className="input-field text-small !py-2" onClick={(e) => e.stopPropagation()} aria-label="Letter spacing" /></div>
                      
                      {/* Text Shadow Controls */}
                      <div className="col-span-2 pt-2 border-t border-neutral-200 dark:border-neutral-700">
                        <label className="flex items-center justify-between cursor-pointer py-1">
                          <span className="text-caption font-medium text-neutral-700 dark:text-neutral-300">Text Shadow</span>
                          <input type="checkbox" checked={!!overlay.style.textShadow} onChange={(e) => updateOverlayStyle(overlay.id, { textShadow: e.target.checked ? { offsetX: 2, offsetY: 2, blur: 4, color: 'rgba(0,0,0,0.5)' } : undefined })} onClick={(ev) => ev.stopPropagation()} className="rounded-md border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-400 focus:ring-neutral-900 dark:focus:ring-neutral-100 w-4 h-4" />
                        </label>
                        {overlay.style.textShadow && (
                          <div className="space-y-2 mt-2">
                            <div className="grid grid-cols-2 gap-2">
                              <div><label className="text-micro text-neutral-500 dark:text-neutral-400">Offset X</label><input type="number" value={overlay.style.textShadow.offsetX} onChange={(e) => updateOverlayStyle(overlay.id, { textShadow: { ...overlay.style.textShadow!, offsetX: parseInt(e.target.value) || 0 } })} onClick={(ev) => ev.stopPropagation()} className="input-field text-small !py-2" /></div>
                              <div><label className="text-micro text-neutral-500 dark:text-neutral-400">Offset Y</label><input type="number" value={overlay.style.textShadow.offsetY} onChange={(e) => updateOverlayStyle(overlay.id, { textShadow: { ...overlay.style.textShadow!, offsetY: parseInt(e.target.value) || 0 } })} onClick={(ev) => ev.stopPropagation()} className="input-field text-small !py-2" /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div><label className="text-micro text-neutral-500 dark:text-neutral-400">Blur</label><input type="number" value={overlay.style.textShadow.blur} onChange={(e) => updateOverlayStyle(overlay.id, { textShadow: { ...overlay.style.textShadow!, blur: parseInt(e.target.value) || 0 } })} onClick={(ev) => ev.stopPropagation()} className="input-field text-small !py-2" /></div>
                              <div><label className="text-micro text-neutral-500 dark:text-neutral-400">Color</label><input type="color" value={overlay.style.textShadow.color} onChange={(e) => updateOverlayStyle(overlay.id, { textShadow: { ...overlay.style.textShadow!, color: e.target.value } })} onClick={(ev) => ev.stopPropagation()} className="color-input w-full h-8 rounded cursor-pointer" /></div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Background Badge Controls */}
                      <div className="col-span-2 pt-2 border-t border-neutral-200 dark:border-neutral-700">
                        <label className="flex items-center justify-between cursor-pointer py-1">
                          <span className="text-caption font-medium text-neutral-700 dark:text-neutral-300">Background Badge</span>
                          <input type="checkbox" checked={!!overlay.style.background?.enabled} onChange={(e) => updateOverlayStyle(overlay.id, { background: { enabled: e.target.checked, color: '#000000', borderRadius: 8, padding: 8, opacity: 0.8 } })} onClick={(ev) => ev.stopPropagation()} className="rounded-md border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-400 focus:ring-neutral-900 dark:focus:ring-neutral-100 w-4 h-4" />
                        </label>
                        {overlay.style.background?.enabled && (
                          <div className="space-y-2 mt-2">
                            <div className="grid grid-cols-2 gap-2">
                              <div><label className="text-micro text-neutral-500 dark:text-neutral-400">Color</label><input type="color" value={overlay.style.background.color} onChange={(e) => updateOverlayStyle(overlay.id, { background: { ...overlay.style.background!, color: e.target.value } })} onClick={(ev) => ev.stopPropagation()} className="color-input w-full h-8 rounded cursor-pointer" /></div>
                              <div><label className="text-micro text-neutral-500 dark:text-neutral-400">Opacity</label><input type="range" min={0} max={100} value={overlay.style.background.opacity * 100} onChange={(e) => updateOverlayStyle(overlay.id, { background: { ...overlay.style.background!, opacity: parseInt(e.target.value) / 100 } })} onClick={(ev) => ev.stopPropagation()} aria-label="Background opacity" /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div><label className="text-micro text-neutral-500 dark:text-neutral-400">Radius</label><input type="number" value={overlay.style.background.borderRadius} onChange={(e) => updateOverlayStyle(overlay.id, { background: { ...overlay.style.background!, borderRadius: parseInt(e.target.value) || 0 } })} onClick={(ev) => ev.stopPropagation()} className="input-field text-small !py-2" /></div>
                              <div><label className="text-micro text-neutral-500 dark:text-neutral-400">Padding</label><input type="number" value={overlay.style.background.padding} onChange={(e) => updateOverlayStyle(overlay.id, { background: { ...overlay.style.background!, padding: parseInt(e.target.value) || 0 } })} onClick={(ev) => ev.stopPropagation()} className="input-field text-small !py-2" /></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="flex gap-2 pt-1">
              {(['headline', 'subheadline', 'badge'] as const).map((t) => (
                <button key={t} onClick={() => addOverlay(t)} className="flex-1 btn-secondary text-small !py-2 font-medium">+ {t[0].toUpperCase() + t.slice(1)}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Background */}
      <div className="panel-section">
        <SectionHeader title="Background" id="background" active={activeSection} onToggle={toggleSection} />
        <div className={`overflow-hidden transition-all duration-150 ease-out ${activeSection === 'background' ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-4 pb-5 space-y-4">
            <div className="flex gap-1 p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
              {(['solid', 'gradient', 'image', 'pattern'] as const).map((t) => (
                <button key={t} onClick={() => updateSlide(activeSlide.id, { background: { ...activeSlide.background, type: t, gradient: t === 'gradient' ? (activeSlide.background.gradient || { start: '#262626', end: '#0a0a0a', angle: 135 }) : undefined } })}
                  className={`flex-1 py-2 rounded-md text-caption font-semibold transition-all duration-150 ${activeSlide.background.type === t ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100' : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'}`}>
                  {t[0].toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
            {activeSlide.background.type === 'solid' ? (
              <div className="space-y-3">
                {/* Suggestion to try gradient */}
                {['#ffffff', '#fafafa', '#f5f5f5'].includes(activeSlide.background.color) && (
                  <ContextualTip
                    title="Try a Gradient"
                    description="Gradients add depth and visual interest to your screenshots. Try one of our presets!"
                    actionLabel="Browse Gradients"
                    onAction={() => updateSlide(activeSlide.id, { background: { ...activeSlide.background, type: 'gradient', gradient: { start: '#667eea', end: '#764ba2', angle: 135 } } })}
                  />
                )}
                
                <div>
                  <label className="panel-label">Color</label>
                  <div className="flex items-center gap-2.5">
                    <input type="color" value={activeSlide.background.color} onChange={(e) => updateSlide(activeSlide.id, { background: { ...activeSlide.background, color: e.target.value } })} className="color-input w-10 h-10 rounded-lg cursor-pointer" aria-label="Background color" />
                    <div className="flex gap-1.5 flex-wrap">
                      {['#ffffff', '#fafafa', '#f5f5f5', '#171717', '#0a0a0a', '#f5f5f0', '#f8f9fa', '#2563eb'].map((c) => (
                        <button key={c} onClick={() => updateSlide(activeSlide.id, { background: { ...activeSlide.background, color: c } })}
                          className={`w-6 h-6 rounded-lg border-2 transition-all duration-150 ${activeSlide.background.color === c ? 'border-accent-500 scale-110' : 'border-neutral-200 dark:border-neutral-700 hover:scale-105'}`}
                          style={{ backgroundColor: c }} aria-label={`Select background color ${c}`} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : activeSlide.background.gradient ? (
              <div className="space-y-3">
                {/* Gradient Type */}
                <div>
                  <label className="panel-label">Gradient Type</label>
                  <div className="flex gap-1 p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
                    {(['linear', 'radial'] as const).map((gType) => (
                      <button key={gType} onClick={() => updateSlide(activeSlide.id, { background: { ...activeSlide.background, gradient: { ...activeSlide.background.gradient!, type: gType } } })}
                        className={`flex-1 py-2 rounded-md text-micro font-semibold transition-all duration-150 ${activeSlide.background.gradient?.type === gType || (!activeSlide.background.gradient?.type && gType === 'linear') ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100' : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300'}`}>
                        {gType[0].toUpperCase() + gType.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gradient Presets */}
                <div>
                  <label className="panel-label">Presets</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { name: 'Sunset', start: '#ff6b6b', end: '#feca57' },
                      { name: 'Ocean', start: '#667eea', end: '#764ba2' },
                      { name: 'Forest', start: '#11998e', end: '#38ef7d' },
                      { name: 'Night', start: '#232526', end: '#414345' },
                    ].map((preset) => (
                      <button key={preset.name} onClick={() => updateSlide(activeSlide.id, { background: { ...activeSlide.background, gradient: { ...activeSlide.background.gradient!, start: preset.start, end: preset.end } } })}
                        className="h-8 rounded-lg border-2 border-neutral-200 dark:border-neutral-700 hover:scale-105 transition-transform" 
                        style={{ background: `linear-gradient(135deg, ${preset.start}, ${preset.end})` }}
                        aria-label={`${preset.name} gradient preset`} />
                    ))}
                  </div>
                </div>

                <div><label className="panel-label">Start Color</label><input type="color" value={activeSlide.background.gradient.start} onChange={(e) => updateSlide(activeSlide.id, { background: { ...activeSlide.background, gradient: { ...activeSlide.background.gradient!, start: e.target.value } } })} className="color-input w-full h-9 rounded-lg cursor-pointer" aria-label="Gradient start color" /></div>
                <div><label className="panel-label">End Color</label><input type="color" value={activeSlide.background.gradient.end} onChange={(e) => updateSlide(activeSlide.id, { background: { ...activeSlide.background, gradient: { ...activeSlide.background.gradient!, end: e.target.value } } })} className="color-input w-full h-9 rounded-lg cursor-pointer" aria-label="Gradient end color" /></div>
                <div><label className="panel-label">Angle: {activeSlide.background.gradient.angle}°</label><input type="range" min={0} max={360} value={activeSlide.background.gradient.angle} onChange={(e) => updateSlide(activeSlide.id, { background: { ...activeSlide.background, gradient: { ...activeSlide.background.gradient!, angle: parseInt(e.target.value) } } })} aria-label="Gradient angle" /></div>
              </div>
            ) : null}

            {/* Background Opacity & Blur (All Types) */}
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-700 space-y-3">
              <div>
                <label className="panel-label">Opacity: {activeSlide.background.opacity ?? 100}%</label>
                <input type="range" min={0} max={100} value={activeSlide.background.opacity ?? 100} onChange={(e) => updateSlide(activeSlide.id, { background: { ...activeSlide.background, opacity: parseInt(e.target.value) } })} aria-label="Background opacity" />
              </div>
              <div>
                <label className="panel-label">Blur: {activeSlide.background.blur || 0}px</label>
                <input type="range" min={0} max={20} value={activeSlide.background.blur || 0} onChange={(e) => updateSlide(activeSlide.id, { background: { ...activeSlide.background, blur: parseInt(e.target.value) } })} aria-label="Background blur" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Layout */}
      <div className="panel-section">
        <SectionHeader title="Layout" id="layout" active={activeSection} onToggle={toggleSection} />
        <div className={`overflow-hidden transition-all duration-150 ease-out ${activeSection === 'layout' ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-4 pb-5 space-y-4">
            {/* Uniform Padding Toggle */}
            <div>
              <label className="flex items-center justify-between cursor-pointer py-1">
                <span className="text-caption font-medium text-neutral-700 dark:text-neutral-300">Uniform Padding</span>
                <input type="checkbox" checked={!activeSlide.layout.paddingTop && !activeSlide.layout.paddingRight} onChange={(e) => {
                  if (e.target.checked) {
                    updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, paddingTop: undefined, paddingRight: undefined, paddingBottom: undefined, paddingLeft: undefined } });
                  } else {
                    updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, paddingTop: activeSlide.layout.padding, paddingRight: activeSlide.layout.padding, paddingBottom: activeSlide.layout.padding, paddingLeft: activeSlide.layout.padding } });
                  }
                }} className="rounded-md border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-400 focus:ring-neutral-900 dark:focus:ring-neutral-100 w-4 h-4" />
              </label>
            </div>

            {/* Independent Padding Controls */}
            {!activeSlide.layout.paddingTop ? (
              <div>
                <label className="panel-label">Padding: {activeSlide.layout.padding}px</label>
                <input type="range" min={0} max={120} value={activeSlide.layout.padding} onChange={(e) => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, padding: parseInt(e.target.value) } })} aria-label="Layout padding" />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div><label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Top</label><input type="number" value={activeSlide.layout.paddingTop || 0} onChange={(e) => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, paddingTop: parseInt(e.target.value) || 0 } })} className="input-field text-small !py-2" /></div>
                <div><label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Right</label><input type="number" value={activeSlide.layout.paddingRight || 0} onChange={(e) => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, paddingRight: parseInt(e.target.value) || 0 } })} className="input-field text-small !py-2" /></div>
                <div><label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Bottom</label><input type="number" value={activeSlide.layout.paddingBottom || 0} onChange={(e) => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, paddingBottom: parseInt(e.target.value) || 0 } })} className="input-field text-small !py-2" /></div>
                <div><label className="text-micro font-medium text-neutral-600 dark:text-neutral-400 mb-2 block">Left</label><input type="number" value={activeSlide.layout.paddingLeft || 0} onChange={(e) => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, paddingLeft: parseInt(e.target.value) || 0 } })} className="input-field text-small !py-2" /></div>
              </div>
            )}

            {/* Gap Between Elements */}
            <div>
              <label className="panel-label">Gap: {activeSlide.layout.gap || 16}px</label>
              <input type="range" min={0} max={80} value={activeSlide.layout.gap || 16} onChange={(e) => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, gap: parseInt(e.target.value) } })} aria-label="Element gap" />
            </div>

            {/* Max Width Constraint */}
            <div>
              <label className="panel-label">Max Width: {activeSlide.layout.maxWidth || 'auto'}px</label>
              <input type="range" min={200} max={2000} step={50} value={activeSlide.layout.maxWidth || 2000} onChange={(e) => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, maxWidth: parseInt(e.target.value) === 2000 ? undefined : parseInt(e.target.value) } })} aria-label="Max width" />
            </div>
            <div>
              <label className="panel-label">Horizontal</label>
              <div className="flex gap-2">
                {(['left', 'center', 'right'] as const).map((a) => (
                  <button key={a} onClick={() => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, alignment: a } })}
                    className={`flex-1 py-2 rounded-lg text-small font-semibold transition-all duration-150 ${activeSlide.layout.alignment === a ? 'bg-accent-600 text-white' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'}`}>
                    {a[0].toUpperCase() + a.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="panel-label">Vertical</label>
              <div className="flex gap-2">
                {(['top', 'middle', 'bottom'] as const).map((a) => (
                  <button key={a} onClick={() => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, verticalAlignment: a } })}
                    className={`flex-1 py-2 rounded-lg text-small font-semibold transition-all duration-150 ${activeSlide.layout.verticalAlignment === a ? 'bg-accent-600 text-white' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'}`}>
                    {a[0].toUpperCase() + a.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Content Distribution */}
            <div>
              <label className="panel-label">Distribution</label>
              <select value={activeSlide.layout.contentDistribution || 'start'} onChange={(e) => updateSlide(activeSlide.id, { layout: { ...activeSlide.layout, contentDistribution: e.target.value as 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly' } })} className="input-field text-small" aria-label="Content distribution">
                <option value="start">Start</option>
                <option value="center">Center</option>
                <option value="end">End</option>
                <option value="space-between">Space Between</option>
                <option value="space-around">Space Around</option>
                <option value="space-evenly">Space Evenly</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Export */}
      <div className="panel-section">
        <SectionHeader title="Export" id="export" active={activeSection} onToggle={toggleSection} />
        <div className={`overflow-hidden transition-all duration-150 ease-out ${activeSection === 'export' ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-4 pb-5 space-y-4">
            <div>
              <label className="panel-label">Aspect Ratio Preset</label>
              <div className="space-y-2">
                {ASPECT_PRESETS.map((preset) => (
                  <button key={preset.value} onClick={() => {
                    const dims = preset.value === 'app-store-portrait' ? { width: 1242, height: 2688 } : preset.value === 'google-play-phone' ? { width: 1080, height: 2340 } : { width: 2048, height: 2732 };
                    updateSlide(activeSlide.id, { aspectRatio: preset.value, canvasDimensions: dims });
                  }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-left transition-all duration-150 ${activeSlide.aspectRatio === preset.value ? 'bg-accent-50 dark:bg-accent-950/20 border border-accent-200 dark:border-accent-800' : 'bg-neutral-50 dark:bg-neutral-800/60 border border-transparent hover:border-neutral-200 dark:hover:border-neutral-700'}`}>
                    <span className="text-small font-semibold text-neutral-700 dark:text-neutral-300">{preset.label}</span>
                    <span className="text-micro text-neutral-500 dark:text-neutral-400">{preset.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-700">
              <p className="text-micro text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Exports at full resolution as PNG. Use &quot;Export All&quot; in the toolbar to download all slides as a ZIP file.
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
