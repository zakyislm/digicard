'use client';
import { useState, useEffect } from 'react';

export default function BottomNavigator() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [sections, setSections] = useState([]);

  useEffect(() => {
    const handleMessage = (e) => {
      if (e.data?.type === 'PAGE_CHANGED' && typeof e.data.index === 'number') {
        setActiveIndex(e.data.index);
      } else if (e.data?.type === 'UPDATE_LAYERS') {
        const newSections = e.data.layers.filter(l => l.isSection).map(l => l.text);
        if (newSections.length > 0) {
          setSections(newSections);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const navigateTo = (index) => {
    setActiveIndex(index);
    const iframe = document.getElementById('template-canvas-iframe');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({ type: 'NAVIGATE_PAGE', index }, '*');
    }
  };

  const getBoxClass = (idx, extra = "items-center justify-center") => 
    `w-[120px] aspect-[16/10] rounded-xl bg-surface-container-lowest p-2 relative overflow-hidden flex flex-col transition-all border border-transparent duration-300 ${extra} ` +
    (activeIndex === idx ? "shadow-[0_8px_20px_-4px_rgba(0,0,0,0.15)] bg-surface-bright -translate-y-0.5 scale-[1.02]" : "shadow-sm group-hover:shadow-md group-hover:bg-surface-bright group-hover:-translate-y-0.5");

  const getTextClass = (idx) =>
    "font-label-sm text-[11px] transition-colors lowercase " +
    (activeIndex === idx ? "text-primary font-medium" : "text-on-surface-variant group-hover:text-primary");

  return (
    <div className="fixed bottom-0 left-0 max-md:!left-0 md:left-[var(--sidebar-width,320px)] right-0 md:right-[32px] bg-surface-container-low border-t border-on-surface/10 py-md z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] flex justify-start">
      {/* Patch to hide the vertical border of RightCover below the intersection, creating a perfect 90-deg corner */}
      <div className="absolute top-0 -right-[32px] w-[32px] h-full bg-surface-container-low z-50 hidden md:block"></div>
      
      <div 
        className="w-full"
        style={{ 
          maskImage: 'linear-gradient(to right, transparent, black 24px, black calc(100% - 24px), transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 24px, black calc(100% - 24px), transparent)'
        }}
      >
        <div className="flex items-center overflow-x-auto hide-scrollbar px-md w-full">
          <div className="flex items-center gap-md w-max">
        
        {/* 0. Access (Lock / Password box 1:1 layout) */}
        <button onClick={() => navigateTo(0)} className="flex flex-col items-center gap-xs group shrink-0 outline-none focus:outline-none">
          <div className={getBoxClass(0)}>
            <div className="flex flex-col items-center justify-center w-full gap-1">
              <div className="w-8 h-1 bg-on-surface-variant/60 rounded-full"></div>
              <div className="w-12 h-0.5 bg-on-surface-variant/30 rounded-full mb-0.5"></div>
              <div className="w-14 h-3.5 border border-on-surface-variant/40 bg-white rounded-sm flex items-center justify-center gap-0.5 mb-0.5 shadow-2xs">
                <div className="w-1 h-1 rounded-full bg-on-surface-variant/50"></div>
                <div className="w-1 h-1 rounded-full bg-on-surface-variant/50"></div>
                <div className="w-1 h-1 rounded-full bg-on-surface-variant/50"></div>
              </div>
              <div className={`w-8 h-2 rounded-full transition-colors ${activeIndex === 0 ? "bg-primary" : "bg-primary/40"}`}></div>
            </div>
          </div>
          <span className={getTextClass(0)}>{sections[0] || "access"}</span>
        </button>

        {/* 1. Details (Hero 2-column blob + text 1:1 layout) */}
        <button onClick={() => navigateTo(1)} className="flex flex-col items-center gap-xs group shrink-0 outline-none focus:outline-none">
          <div className={getBoxClass(1, "justify-center")}>
            <div className="flex items-center justify-between gap-2 px-1 w-full h-full">
              <div className={`w-9 h-9 rounded-[60%_40%_30%_70%/60%_30%_70%_40%] border shrink-0 transition-colors ${activeIndex === 1 ? "bg-primary/20 border-primary" : "bg-surface-variant border-on-surface-variant/30"}`}></div>
              <div className="flex flex-col gap-1 w-full justify-center">
                <div className="w-4 h-0.5 bg-primary/60 rounded-full"></div>
                <div className="w-full h-1.5 bg-on-surface-variant/60 rounded-full"></div>
                <div className="w-3/4 h-1.5 bg-on-surface-variant/60 rounded-full"></div>
                <div className="w-full h-0.5 bg-on-surface-variant/30 rounded-full mt-0.5"></div>
                <div className="w-4/5 h-0.5 bg-on-surface-variant/30 rounded-full"></div>
              </div>
            </div>
          </div>
          <span className={getTextClass(1)}>{sections[1] || "details"}</span>
        </button>

        {/* 2. Gallery (Text left + Polaroid frame right 1:1 layout) */}
        <button onClick={() => navigateTo(2)} className="flex flex-col items-center gap-xs group shrink-0 outline-none focus:outline-none">
          <div className={getBoxClass(2, "justify-center")}>
            <div className="flex items-center justify-between gap-2 px-1 w-full h-full">
              <div className="flex flex-col gap-1 w-full justify-center">
                <div className="w-7 h-1.5 bg-on-surface-variant/60 rounded-full"></div>
                <div className="w-full h-0.5 bg-on-surface-variant/30 rounded-full mt-0.5"></div>
                <div className="w-4/5 h-0.5 bg-on-surface-variant/30 rounded-full"></div>
                <div className="w-3/4 h-0.5 bg-on-surface-variant/30 rounded-full"></div>
              </div>
              <div className="w-8 h-11 bg-white border border-on-surface-variant/30 rounded-sm -rotate-6 flex flex-col p-1 shadow-xs shrink-0 justify-between">
                <div className={`w-full h-7 rounded-2xs transition-colors ${activeIndex === 2 ? "bg-primary/30" : "bg-surface-variant"}`}></div>
                <div className="w-4 h-0.5 bg-on-surface-variant/40 rounded-full mx-auto mb-0.5"></div>
              </div>
            </div>
          </div>
          <span className={getTextClass(2)}>{sections[2] || "gallery"}</span>
        </button>

        {/* 3. Journey (Glass card + 2x2 staggered collage 1:1 layout) */}
        <button onClick={() => navigateTo(3)} className="flex flex-col items-center gap-xs group shrink-0 outline-none focus:outline-none">
          <div className={getBoxClass(3, "justify-center")}>
            <div className="flex items-center justify-between gap-1.5 px-1 w-full h-full">
              <div className="flex flex-col gap-1 w-10 bg-white/80 border border-on-surface-variant/20 rounded-md p-1 shrink-0 shadow-2xs">
                <div className="w-5 h-1 bg-on-surface-variant/60 rounded-full"></div>
                <div className="w-full h-0.5 bg-on-surface-variant/30 rounded-full mt-0.5"></div>
                <div className="w-4/5 h-0.5 bg-on-surface-variant/30 rounded-full"></div>
                <div className="w-full h-0.5 bg-on-surface-variant/30 rounded-full"></div>
              </div>
              <div className="flex gap-1 w-full items-center h-full py-1">
                <div className="flex flex-col gap-1 flex-1 justify-center">
                  <div className={`w-full h-5 rounded-sm transition-colors ${activeIndex === 3 ? "bg-primary/25" : "bg-surface-variant"}`}></div>
                  <div className="w-full h-4 bg-on-surface-variant/20 rounded-full"></div>
                </div>
                <div className="flex flex-col gap-1 flex-1 justify-center pt-2">
                  <div className="w-full h-3.5 bg-on-surface-variant/30 rounded-full"></div>
                  <div className={`w-full h-5 rounded-sm transition-colors ${activeIndex === 3 ? "bg-primary/25" : "bg-surface-variant"}`}></div>
                </div>
              </div>
            </div>
          </div>
          <span className={getTextClass(3)}>{sections[3] || "journey"}</span>
        </button>

        {/* 4. Wishes (Header + 3 quote cards offset 1:1 layout) */}
        <button onClick={() => navigateTo(4)} className="flex flex-col items-center gap-xs group shrink-0 outline-none focus:outline-none">
          <div className={getBoxClass(4, "items-center justify-center")}>
            <div className="flex flex-col items-center justify-center gap-1.5 px-1 w-full h-full">
              <div className="w-12 h-1 bg-on-surface-variant/60 rounded-full"></div>
              <div className="flex items-center justify-center gap-1 w-full">
                <div className="flex-1 h-7 bg-white/80 border border-on-surface-variant/20 rounded-2xs p-1 flex flex-col justify-between shadow-2xs">
                  <div className="w-full h-0.5 bg-on-surface-variant/40 rounded-full"></div>
                  <div className="w-2.5 h-0.5 bg-primary/50 rounded-full"></div>
                </div>
                <div className="flex-1 h-7 bg-white/80 border border-on-surface-variant/20 rounded-2xs p-1 flex flex-col justify-between shadow-2xs mt-2">
                  <div className="w-full h-0.5 bg-on-surface-variant/40 rounded-full"></div>
                  <div className="w-2.5 h-0.5 bg-primary/50 rounded-full"></div>
                </div>
                <div className="flex-1 h-7 bg-white/80 border border-on-surface-variant/20 rounded-2xs p-1 flex flex-col justify-between shadow-2xs">
                  <div className="w-full h-0.5 bg-on-surface-variant/40 rounded-full"></div>
                  <div className="w-2.5 h-0.5 bg-primary/50 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
          <span className={getTextClass(4)}>{sections[4] || "wishes"}</span>
        </button>

        <button className="w-[40px] h-[40px] rounded-full border border-dashed border-on-surface-variant/30 flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/50 transition-colors shrink-0 mx-2 outline-none focus:outline-none">
          <span className="material-symbols-outlined text-[20px]">add</span>
        </button>

      </div>
      </div>
      </div>
    </div>
  );
}
