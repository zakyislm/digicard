'use client';

import { useState, useEffect, useRef } from 'react';
import { useActiveElement } from '@/context/ActiveElementContext';

export default function EditorSidebar({ data, onChange, isMobileSidebarOpen, onCloseSidebar }) {
  const [width, setWidth] = useState(320);
  const [layers, setLayers] = useState([]);
  const [expiry, setExpiry] = useState(1);
  const [title, setTitle] = useState("preset name");
  const [showPasswordMap, setShowPasswordMap] = useState({});
  const { activeElement, setActiveElement } = useActiveElement();
  const isDragging = useRef(false);

  // ... (unchanged functions remain) ...
  const togglePassword = (id, e) => {
    e.stopPropagation();
    setShowPasswordMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDataChange = (name, value) => {
    if (onChange) onChange(name, value);
  };

  useEffect(() => {
    const handleMessage = (e) => {
      if (e.data?.type === 'UPDATE_LAYERS') {
        setLayers(e.data.layers || []);
      } else if (e.data?.type === 'ELEMENT_FOCUSED') {
        setActiveElement(e.data.name);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleLayerClick = (layer) => {
    setActiveElement(layer.id);
    const iframe = document.querySelector('iframe');
    if (iframe) {
      iframe.contentWindow.postMessage({ type: 'FOCUS_ELEMENT', name: layer.id }, '*');
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('jeki-sidebar-width');
    if (saved) {
      setWidth(Number(saved));
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', `${width}px`);
    if (width !== 320) {
      localStorage.setItem('jeki-sidebar-width', width);
    }
  }, [width]);

  const handleMouseDown = (e) => {
    isDragging.current = true;
    document.body.style.cursor = 'col-resize';
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging.current) return;
      let newWidth = e.clientX;
      if (newWidth < 250) newWidth = 250;
      if (newWidth > 400) newWidth = 400;
      setWidth(newWidth);
    };

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        document.body.style.cursor = '';
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/20 z-[55] mt-16"
          onClick={onCloseSidebar}
        />
      )}
      
      <aside
        className={`bg-surface-container-low dark:bg-surface-container-low fixed left-0 top-16 h-[calc(100vh-64px)] border-r border-on-surface/10 flex-col z-[60] md:flex w-[75vw] md:w-[var(--sidebar-width,320px)] ${isMobileSidebarOpen ? 'flex' : 'hidden'}`}
      >
        <div className="px-container-padding py-4 shrink-0 border-b border-on-surface/10 flex flex-col">
          {/* Mobile Home Button */}
          <div className="md:hidden flex items-center mb-4 pb-4 border-b border-on-surface/10">
            <a href="/" className="flex items-center gap-2 text-primary hover:opacity-70 transition-opacity">
              <span className="material-symbols-outlined">home</span>
              <span className="font-label-md font-medium">back to home</span>
            </a>
          </div>

          <div className="flex items-center gap-2 w-full group cursor-text" onClick={() => document.getElementById('preset-name-input')?.focus()}>
          <span className="material-symbols-outlined text-[20px] text-primary shrink-0">bookmark_manager</span>
          <div className="border-b border-transparent focus-within:border-primary transition-colors pb-0.5">
            <input
              id="preset-name-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={20}
              style={{ fieldSizing: 'content' }}
              className="bg-transparent font-title-md font-semibold text-title-md text-on-surface focus:text-primary outline-none p-0 m-0 max-w-full min-w-[20px]"
            />
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              document.getElementById('preset-name-input')?.focus();
            }}
            className="flex items-center justify-center w-7 h-7 rounded-md hover:bg-surface-variant/50 text-on-surface-variant/40 group-hover:text-primary transition-colors ml-auto cursor-pointer shrink-0"
            aria-label="Edit preset name"
          >
            <span className="material-symbols-outlined text-[16px]">edit</span>
          </button>
        </div>
        <div className="flex flex-col gap-2 mt-4">
          <label className="text-body-sm text-on-surface-variant">expire after {expiry} day{expiry > 1 ? 's' : ''}</label>
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => document.getElementById('expiry-slider').focus()}>
            <input
              id="expiry-slider"
              type="range"
              min="1"
              max="7"
              value={expiry}
              onChange={(e) => setExpiry(parseInt(e.target.value))}
              className="w-full h-1.5 appearance-none bg-on-surface/10 rounded-full outline-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:hover:scale-125 [&::-webkit-slider-thumb]:transition-transform [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:shadow-sm [&::-moz-range-thumb]:hover:scale-125 [&::-moz-range-thumb]:transition-transform"
              style={{
                backgroundImage: `linear-gradient(to right, var(--color-primary) ${((expiry - 1) / 6) * 100}%, transparent ${((expiry - 1) / 6) * 100}%)`
              }}
            />
          </div>
        </div>
      </div>
      <nav className="flex-1 w-full overflow-x-hidden overflow-y-auto thin-scrollbar py-4 pb-4">
        <div className="font-label-sm text-on-surface-variant/60 mb-2 px-container-padding">layers</div>
        {layers.length > 0 ? layers.map((layer, idx) => {
          if (layer.isSection) {
            return (
              <div key={layer.id} className="font-label-sm font-semibold text-primary mt-4 mb-1 px-container-padding lowercase">
                # {layer.text}
              </div>
            );
          }

          const isActive = activeElement === layer.id;
          const bgClass = isActive ? 'bg-primary/10 text-primary shadow-sm' : 'bg-surface-variant/30 hover:bg-surface-variant/60';

          if (layer.isInput) {
            const icon = layer.type === 'password' ? 'key' : 'edit_note';
            const val = data && data[layer.id] !== undefined ? data[layer.id] : (layer.defaultValue || '');
            const showPassword = showPasswordMap[layer.id];

            return (
              <div key={`${layer.id}-${idx}`} className="px-container-padding mb-1" onClick={() => handleLayerClick(layer)}>
                <div className={`flex items-center w-full group py-2 rounded-lg transition-all px-3 cursor-pointer ${bgClass}`}>
                  <span className={`material-symbols-outlined text-[18px] weight-200 shrink-0 mr-2 ${isActive ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'}`}>{icon}</span>
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <input
                      type={layer.type === 'password' && !showPassword ? 'password' : 'text'}
                      value={val}
                      placeholder={layer.text}
                      onChange={(e) => handleDataChange(layer.id, e.target.value)}
                      onFocus={() => setActiveElement(layer.id)}
                      className="flex-1 min-w-0 bg-transparent py-1 text-on-surface-variant focus:text-primary outline-none border-b border-transparent focus:border-primary transition-colors font-label-sm text-label-sm lowercase placeholder:text-on-surface-variant/40"
                    />
                    {layer.type === 'password' && (
                      <button onClick={(e) => togglePassword(layer.id, e)} className="shrink-0 flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity">
                        <span className={`material-symbols-outlined wght-200 text-[16px] ${isActive ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'}`}>
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          let icon = 'text_fields';
          if (layer.tag === 'IMAGE') icon = 'image';
          else if (layer.tag.startsWith('H')) icon = 'title';
          else if (layer.tag === 'P') icon = 'notes';

          const displayText = data && data[layer.id] ? data[layer.id] : layer.text;

          return (
            <div key={`${layer.id}-${idx}`} className="px-container-padding mb-1">
              <button
                onClick={() => handleLayerClick(layer)}
                className={`flex items-center gap-2 w-full group py-2 rounded-lg transition-all px-3 text-left ${bgClass}`}
              >
                <span className={`material-symbols-outlined text-[18px] shrink-0 ${isActive ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'}`}>{icon}</span>
                <span className={`font-label-sm text-label-sm lowercase truncate ${isActive ? 'text-primary font-medium' : 'text-on-surface-variant group-hover:text-primary'}`}>
                  {displayText}
                </span>
              </button>
            </div>
          );
        }) : (
          <p className="text-caption text-on-surface-variant opacity-50 italic px-container-padding">no editable layers found.</p>
        )}
      </nav>

      {/* Drag Handle */}
      <div
        className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-primary/50 transition-colors z-50"
        onMouseDown={handleMouseDown}
      />
    </aside>
    </>
  );
}
