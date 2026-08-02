'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';

export default function CanvasArea() {
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const transformRef = useRef(null);
  const wrapperDivRef = useRef(null);
  const overlayRef = useRef(null);
  const touchStartRef = useRef(null);

  // Detect tap vs drag on the touch overlay
  // Tap = forward click to iframe, Drag = let TransformWrapper handle it
  const handleOverlayTouchStart = useCallback((e) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        time: Date.now(),
      };
    } else {
      touchStartRef.current = null; // multi-touch = not a tap
    }
  }, []);

  const handleOverlayTouchEnd = useCallback((e) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const dt = Date.now() - touchStartRef.current.time;
    
    // If barely moved and quick tap → forward click to iframe
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && dt < 300) {
      const iframe = document.getElementById('template-canvas-iframe');
      if (iframe && iframe.contentWindow) {
        // Get tap position relative to iframe
        const iframeRect = iframe.getBoundingClientRect();
        const iframeX = (touch.clientX - iframeRect.left) / (iframeRect.width / 1280);
        const iframeY = (touch.clientY - iframeRect.top) / (iframeRect.height / 720);
        iframe.contentWindow.postMessage({ 
          type: 'SIMULATE_TAP', 
          x: iframeX, 
          y: iframeY 
        }, '*');
      }
    }
    touchStartRef.current = null;
  }, []);

  // Custom wheel handler — captures scroll outside iframe on desktop
  useEffect(() => {
    const el = wrapperDivRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!transformRef.current) return;

      const { setTransform } = transformRef.current;
      const { positionX, positionY, scale } = transformRef.current.state;

      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect();
        const cursorX = e.clientX - rect.left;
        const cursorY = e.clientY - rect.top;
        const zoomFactor = e.deltaY > 0 ? 0.92 : 1.08;
        const newScale = Math.max(0.1, Math.min(5, scale * zoomFactor));
        const newPosX = cursorX - (cursorX - positionX) * (newScale / scale);
        const newPosY = cursorY - (cursorY - positionY) * (newScale / scale);
        setTransform(newPosX, newPosY, newScale, 0);
      } else {
        let dx = e.deltaX;
        let dy = e.deltaY;
        if (e.shiftKey && dy !== 0 && dx === 0) { dx = dy; dy = 0; }
        setTransform(positionX - dx, positionY - dy, scale, 0);
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  // Keyboard + PostMessage from iframe (non-touch messages only)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!transformRef.current) return;
      const { setTransform } = transformRef.current;
      const { positionX, positionY, scale } = transformRef.current.state;

      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          setTransform(positionX, positionY, Math.min(5, scale * 1.15), 200);
        } else if (e.key === '-') {
          e.preventDefault();
          setTransform(positionX, positionY, Math.max(0.1, scale * 0.85), 200);
        } else if (e.key === '0') {
          e.preventDefault();
          transformRef.current.resetTransform(200);
        }
      }
    };

    const handleMessage = (e) => {
      const data = e.data;
      if (!data || typeof data !== 'object' || !transformRef.current) return;

      // Only handle non-navigation messages from iframe now
      // (zoom/pan from iframe wheel still works on desktop where overlay doesn't block)
      const { setTransform } = transformRef.current;
      const { positionX, positionY, scale } = transformRef.current.state;

      if (data.type === 'ZOOM_CANVAS') {
        let newScale = scale;
        if (data.ratio != null) {
          newScale = scale * data.ratio;
        } else if (data.delta != null) {
          newScale = scale + (data.delta * 0.005);
        }
        newScale = Math.max(0.1, Math.min(5, newScale));
        setTransform(positionX, positionY, newScale, 0);
      } else if (data.type === 'CANVAS_PAN' || data.type === 'CANVAS_DRAG_MOVE') {
        if (data.deltaX !== undefined || data.deltaY !== undefined) {
          const s = 0.625 * scale;
          setTransform(
            positionX + ((data.deltaX || 0) * s),
            positionY + ((data.deltaY || 0) * s),
            scale, 0
          );
        }
      } else if (data.type === 'ZOOM_RESET') {
        transformRef.current.resetTransform(200);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  return (
    <>
      <main 
        className="flex-1 max-md:!ml-0 md:ml-[var(--sidebar-width,320px)] md:mr-[32px] bg-background md:h-[calc(100vh-64px)] md:overflow-hidden pb-[110px] flex flex-col items-center select-none relative"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(128,128,128,0.2) 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
          backgroundPosition: `${pan.x}px ${pan.y}px`
        }}
      >
        <div 
          ref={wrapperDivRef}
          className="flex-1 w-full relative overflow-hidden"
          style={{ touchAction: 'none' }}
        >
          <TransformWrapper
            ref={transformRef}
            initialScale={1}
            minScale={0.1}
            maxScale={5}
            centerOnInit={true}
            limitToBounds={false}
            wheel={{ disabled: true }}
            panning={{ velocityMultiplier: 0.5 }}
            onTransformed={(ref) => {
              setPan({ x: ref.state.positionX, y: ref.state.positionY });
            }}
          >
            <TransformComponent 
              wrapperStyle={{ width: '100%', height: '100%' }}
              contentStyle={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <div 
                className="bg-surface-container-lowest rounded-[24px] border border-on-surface/10 shadow-md relative overflow-hidden shrink-0"
                style={{ 
                  width: '800px', 
                  height: '450px',
                  WebkitMaskImage: '-webkit-radial-gradient(white, black)'
                }}
              >
                <div className="relative w-full h-full bg-surface-bright flex items-center justify-center overflow-hidden">
                  <div 
                    className="flex-shrink-0" 
                    style={{ 
                      width: '1280px', 
                      height: '720px', 
                      transform: 'scale(0.625)',
                      transformOrigin: 'center center'
                    }}
                  >
                    <iframe 
                      id="template-canvas-iframe"
                      src="/template/1" 
                      className="w-full h-full border-none"
                      title="Template Canvas"
                      style={{ pointerEvents: 'auto' }}
                    />
                  </div>
                </div>

                {/* Touch overlay — sits on top of iframe on mobile.
                    Captures drag/pinch for smooth library panning.
                    Taps are detected and forwarded to iframe for editing. */}
                <div 
                  ref={overlayRef}
                  className="absolute inset-0 z-10 md:hidden"
                  style={{ touchAction: 'none' }}
                  onTouchStart={handleOverlayTouchStart}
                  onTouchEnd={handleOverlayTouchEnd}
                />
              </div>
            </TransformComponent>
          </TransformWrapper>
        </div>
      </main>
      
      <div className="fixed right-0 top-16 bottom-0 w-[32px] bg-surface-container-low border-l border-on-surface/10 z-40 hidden md:block"></div>
    </>
  );
}
