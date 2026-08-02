'use client';
import { useState, useRef, useEffect } from 'react';

export default function CanvasArea() {
  const workspaceRef = useRef(null);
  const canvasBoxRef = useRef(null);
  const innerDivRef = useRef(null);
  
  const [baseWidth, setBaseWidth] = useState(800);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isWheeling, setIsWheeling] = useState(false);

  const isDraggingRef = useRef(false);
  const panRef = useRef({ x: 0, y: 0 });
  const zoomRef = useRef(100);
  const wheelTimeoutRef = useRef(null);
  const zoomTimeoutRef = useRef(null);

  // Sync refs when state changes outside
  useEffect(() => {
    if (!isDragging) {
      panRef.current = { ...pan };
    }
  }, [pan, isDragging]);
  
  useEffect(() => {
    if (!isWheeling) {
      zoomRef.current = zoomLevel;
    }
  }, [zoomLevel, isWheeling]);

  // Compute 100% fit dimensions on mount and resize
  useEffect(() => {
    const updateFitDimensions = () => {
      if (workspaceRef.current) {
        const availWidth = Math.max(300, workspaceRef.current.clientWidth - 48);
        const availHeight = Math.max(200, workspaceRef.current.clientHeight - 80);
        
        let fitWidth;
        if (availWidth / availHeight > 16 / 9) {
          fitWidth = availHeight * (16 / 9);
        } else {
          fitWidth = availWidth;
        }
        setBaseWidth(Math.max(320, Math.min(1600, fitWidth)));
      }
    };

    updateFitDimensions();
    const resizeObserver = new ResizeObserver(updateFitDimensions);
    if (workspaceRef.current) {
      resizeObserver.observe(workspaceRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  // Calculate actual dimensions & scales
  const currentWidth = baseWidth * (zoomLevel / 100);
  const currentHeight = currentWidth * (9 / 16); // 16:9 aspect ratio
  const iframeScale = currentWidth / 1280; // Base resolution 1280x720

  // Wheel and Touch zoom/pan handler directly on workspace
  useEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace) return;

    let touchPinchDist = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDragging = false;

    const applyZoomToDOM = (newZoom) => {
      zoomRef.current = Math.max(20, Math.min(300, newZoom));
      const w = baseWidth * (zoomRef.current / 100);
      const h = w * (9 / 16);
      const scale = w / 1280;
      
      if (canvasBoxRef.current) {
        canvasBoxRef.current.style.width = `${w}px`;
        canvasBoxRef.current.style.height = `${h}px`;
      }
      if (innerDivRef.current) {
        innerDivRef.current.style.transform = `scale(${scale})`;
      }
      
      clearTimeout(zoomTimeoutRef.current);
      zoomTimeoutRef.current = setTimeout(() => {
        setZoomLevel(zoomRef.current);
      }, 100);
    };

    const handleWheel = (e) => {
      e.preventDefault();
      setIsWheeling(true);
      clearTimeout(wheelTimeoutRef.current);
      wheelTimeoutRef.current = setTimeout(() => setIsWheeling(false), 150);

      if (e.ctrlKey || e.metaKey) {
        // Zoom
        const zoomDelta = -e.deltaY * 0.1;
        applyZoomToDOM(zoomRef.current + zoomDelta);
      } else {
        // Pan
        let dx = e.deltaX;
        let dy = e.deltaY;
        
        if (e.shiftKey && e.deltaY !== 0 && e.deltaX === 0) {
          dx = e.deltaY;
          dy = 0;
        }

        panRef.current.x -= dx;
        panRef.current.y -= dy;
        
        if (canvasBoxRef.current) {
          canvasBoxRef.current.style.transform = `translate(${panRef.current.x}px, ${panRef.current.y}px) translateZ(0)`;
        }
        
        clearTimeout(workspace.wheelTimeout);
        workspace.wheelTimeout = setTimeout(() => {
          setPan({ x: panRef.current.x, y: panRef.current.y });
        }, 100);
      }
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 1 || e.touches.length === 2) {
        touchDragging = true;
        if (e.touches.length === 2) {
          touchPinchDist = Math.hypot(e.touches[0].screenX - e.touches[1].screenX, e.touches[0].screenY - e.touches[1].screenY);
          touchStartX = (e.touches[0].screenX + e.touches[1].screenX) / 2;
          touchStartY = (e.touches[0].screenY + e.touches[1].screenY) / 2;
        } else {
          touchStartX = e.touches[0].screenX;
          touchStartY = e.touches[0].screenY;
        }
      }
    };

    const handleTouchMove = (e) => {
      if (touchDragging || e.touches.length === 2) {
        e.preventDefault();
      }
      setIsWheeling(true);
      clearTimeout(wheelTimeoutRef.current);
      wheelTimeoutRef.current = setTimeout(() => setIsWheeling(false), 150);

      if (e.touches.length === 1 && touchDragging) {
        const deltaX = e.touches[0].screenX - touchStartX;
        const deltaY = e.touches[0].screenY - touchStartY;
        touchStartX = e.touches[0].screenX;
        touchStartY = e.touches[0].screenY;
        panRef.current.x += deltaX;
        panRef.current.y += deltaY;
        if (canvasBoxRef.current) {
          canvasBoxRef.current.style.transform = `translate(${panRef.current.x}px, ${panRef.current.y}px) translateZ(0)`;
        }
      } else if (e.touches.length === 2) {
        const newDist = Math.hypot(e.touches[0].screenX - e.touches[1].screenX, e.touches[0].screenY - e.touches[1].screenY);
        const currentX = (e.touches[0].screenX + e.touches[1].screenX) / 2;
        const currentY = (e.touches[0].screenY + e.touches[1].screenY) / 2;

        if (touchPinchDist > 0) {
          const deltaDist = newDist - touchPinchDist;
          if (Math.abs(deltaDist) > 1) {
            applyZoomToDOM(zoomRef.current + (deltaDist * 0.2));
            touchPinchDist = newDist;
          }
        }
        if (touchDragging) {
          const deltaX = currentX - touchStartX;
          const deltaY = currentY - touchStartY;
          touchStartX = currentX;
          touchStartY = currentY;
          panRef.current.x += deltaX;
          panRef.current.y += deltaY;
          if (canvasBoxRef.current) {
            canvasBoxRef.current.style.transform = `translate(${panRef.current.x}px, ${panRef.current.y}px) translateZ(0)`;
          }
        }
      }
    };

    const handleTouchEnd = () => {
      if (touchDragging) {
        touchDragging = false;
        touchPinchDist = 0;
        setPan({ x: panRef.current.x, y: panRef.current.y });
      }
    };

    workspace.addEventListener('wheel', handleWheel, { passive: false });
    workspace.addEventListener('touchstart', handleTouchStart, { passive: true });
    workspace.addEventListener('touchmove', handleTouchMove, { passive: false });
    workspace.addEventListener('touchend', handleTouchEnd);
    workspace.addEventListener('touchcancel', handleTouchEnd);
    return () => {
      workspace.removeEventListener('wheel', handleWheel);
      workspace.removeEventListener('touchstart', handleTouchStart);
      workspace.removeEventListener('touchmove', handleTouchMove);
      workspace.removeEventListener('touchend', handleTouchEnd);
      workspace.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [baseWidth]); // Need baseWidth dependency to compute correct w/h!

  // Keyboard shortcuts (Ctrl + / -, 0) & PostMessage communication with iframe
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          setZoomLevel(prev => Math.min(300, prev + 10));
        } else if (e.key === '-') {
          e.preventDefault();
          setZoomLevel(prev => Math.max(20, prev - 10));
        } else if (e.key === '0') {
          e.preventDefault();
          setZoomLevel(100);
          setPan({ x: 0, y: 0 });
        }
      }
    };

    const handleMessage = (e) => {
      const data = e.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'ZOOM_CANVAS') {
        setIsWheeling(true);
        clearTimeout(wheelTimeoutRef.current);
        wheelTimeoutRef.current = setTimeout(() => setIsWheeling(false), 150);
        
        // Handle direct DOM mutation for iframe zooming
        zoomRef.current = Math.max(20, Math.min(300, zoomRef.current + (data.delta || 0)));
        const w = baseWidth * (zoomRef.current / 100);
        const h = w * (9 / 16);
        const scale = w / 1280;
        
        if (canvasBoxRef.current) {
          canvasBoxRef.current.style.width = `${w}px`;
          canvasBoxRef.current.style.height = `${h}px`;
        }
        if (innerDivRef.current) {
          innerDivRef.current.style.transform = `scale(${scale})`;
        }
        
        clearTimeout(zoomTimeoutRef.current);
        zoomTimeoutRef.current = setTimeout(() => {
          setZoomLevel(zoomRef.current);
        }, 100);
      } else if (data.type === 'ZOOM_RESET') {
        setZoomLevel(100);
        setPan({ x: 0, y: 0 });
      } else if (data.type === 'CANVAS_PAN') {
        setIsWheeling(true);
        clearTimeout(wheelTimeoutRef.current);
        wheelTimeoutRef.current = setTimeout(() => setIsWheeling(false), 150);
        if (data.deltaX !== undefined || data.deltaY !== undefined) {
          panRef.current.x += data.deltaX || 0;
          panRef.current.y += data.deltaY || 0;
          if (canvasBoxRef.current) {
            canvasBoxRef.current.style.transform = `translate(${panRef.current.x}px, ${panRef.current.y}px) translateZ(0)`;
          }
          clearTimeout(window.panTimeout);
          window.panTimeout = setTimeout(() => {
            setPan({ x: panRef.current.x, y: panRef.current.y });
          }, 100);
        }
      } else if (data.type === 'CANVAS_DRAG_START') {
        setIsDragging(true);
        isDraggingRef.current = true;
      } else if (data.type === 'CANVAS_DRAG_MOVE') {
        if (isDraggingRef.current && data.deltaX !== undefined) {
          panRef.current.x += data.deltaX;
          panRef.current.y += data.deltaY;
          if (canvasBoxRef.current) {
            canvasBoxRef.current.style.transform = `translate(${panRef.current.x}px, ${panRef.current.y}px) translateZ(0)`;
          }
        }
      } else if (data.type === 'CANVAS_DRAG_END') {
        if (isDraggingRef.current) {
          setIsDragging(false);
          isDraggingRef.current = false;
          setPan({ x: panRef.current.x, y: panRef.current.y });
        }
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
          ref={workspaceRef}
          className="flex-1 w-full relative overflow-hidden flex flex-col items-center justify-center p-md cursor-default"
        >
          {/* Window Simulator Canvas */}
          <div 
            ref={canvasBoxRef}
            className="bg-surface-container-lowest rounded-[24px] border border-on-surface/10 shadow-md flex flex-col relative overflow-hidden group shrink-0"
            style={{ 
              width: `${currentWidth}px`, 
              height: `${currentHeight}px`,
              transform: `translate(${pan.x}px, ${pan.y}px) translateZ(0)`,
              WebkitMaskImage: '-webkit-radial-gradient(white, black)',
              transition: (isDragging || isWheeling) ? 'none' : 'width 0.15s ease-out, height 0.15s ease-out, transform 0.15s ease-out'
            }}
          >
            <div className="flex-1 relative w-full h-full overflow-hidden bg-surface-bright flex items-center justify-center pointer-events-auto">
              <div 
                ref={innerDivRef}
                className="flex-shrink-0" 
                style={{ 
                  width: '1280px', 
                  height: '720px', 
                  transform: `scale(${iframeScale})`, 
                  transformOrigin: 'center center', 
                  transition: (isDragging || isWheeling) ? 'none' : 'transform 0.15s ease-out' 
                }}
              >
                <iframe 
                  id="template-canvas-iframe"
                  src="/template/1" 
                  className="w-full h-full border-none pointer-events-auto"
                  title="Template Canvas"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Right Cover Frame */}
      <div className="fixed right-0 top-16 bottom-0 w-[32px] bg-surface-container-low border-l border-on-surface/10 z-40 hidden md:block"></div>
    </>
  );
}

