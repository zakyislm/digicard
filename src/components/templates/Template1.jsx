'use client';
import { useState, useEffect } from 'react';
import EditableText from '@/components/ui/EditableText';
import EditableImage from '@/components/ui/EditableImage';

export default function Template1({ data, onChange }) {
    const [activeGallerySlide, setActiveGallerySlide] = useState(0);
    const [activePageSlide, setActivePageSlide] = useState(0);

    // Auto slider for gallery removed based on user feedback

    // PostMessage listener for external navigation and focus
    useEffect(() => {
        const handleMessage = (e) => {
            if (e.data?.type === 'NAVIGATE_PAGE') {
                setActivePageSlide(e.data.index);
            } else if (e.data?.type === 'SIMULATE_TAP') {
                const { x, y } = e.data;
                const el = document.elementFromPoint(x, y);
                if (el) {
                    const editable = el.closest('[data-editable="true"]');
                    if (editable) {
                        if (editable.getAttribute('data-tag') === 'IMAGE' || editable.tagName === 'IMG') {
                            editable.click();
                        } else {
                            editable.focus();
                            try {
                                const range = document.createRange();
                                const sel = window.getSelection();
                                range.selectNodeContents(editable);
                                range.collapse(false); // cursor at the end
                                sel.removeAllRanges();
                                sel.addRange(range);
                            } catch (err) { }
                        }
                    } else {
                        el.click(); // for non-editables like buttons/links
                    }
                }
            } else if (e.data?.type === 'FOCUS_ELEMENT') {
                const el = document.querySelector(`[data-name="${e.data.name}"]`);
                if (el) {
                    const pageSlide = el.closest('.page-slide');
                    if (pageSlide) {
                        const pageSlides = Array.from(document.querySelectorAll('.page-slide'));
                        const targetIndex = pageSlides.indexOf(pageSlide);
                        if (targetIndex !== -1) {
                            setActivePageSlide(targetIndex);
                        }
                    }
                    setTimeout(() => {
                        window.focus(); // Ensure iframe gets focus
                        el.scrollIntoView({ behavior: 'smooth', block: 'center' });

                        if (el.tagName !== 'IMG' && el.getAttribute('data-tag') !== 'IMAGE') {
                            el.focus();
                            // Place cursor at the end of the text
                            try {
                                const range = document.createRange();
                                const sel = window.getSelection();
                                range.selectNodeContents(el);
                                range.collapse(false);
                                sel.removeAllRanges();
                                sel.addRange(range);
                            } catch (err) { }
                        }
                    }, 500); // Wait for slide transition
                }
            }
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    useEffect(() => {
        if (typeof window !== 'undefined' && window.parent) {
            window.parent.postMessage({ type: 'PAGE_CHANGED', index: activePageSlide }, '*');

            const syncLayers = () => {
                const allImages = Array.from(document.querySelectorAll('[data-tag="IMAGE"]'));
                const pageSlides = Array.from(document.querySelectorAll('.page-slide'));
                const sectionNames = ["access", "hero & intro", "gallery", "journey", "wishes"];

                const allLayers = [];
                const allInputs = [];

                const pages = document.querySelectorAll('.page-slide');
                pages.forEach((page, idx) => {
                    let hasEditables = false;

                    const editables = page.querySelectorAll('[data-editable="true"]');
                    const inputs = page.querySelectorAll('[data-input="true"]');

                    if (editables.length > 0 || inputs.length > 0) {
                        hasEditables = true;
                        // Try to find a section title
                        let sectionTitle = `Page ${idx + 1}`;
                        const firstHeading = page.querySelector('h1, h2, h3');
                        if (firstHeading) {
                            sectionTitle = firstHeading.innerText.split('\\n')[0];
                        } else if (idx === 0) {
                            sectionTitle = 'access';
                        }
                        allLayers.push({ isSection: true, text: sectionTitle, id: `section-${idx}`, pageIndex: idx });
                    }

                    // Process input fields first (so they appear at the top of the section)
                    inputs.forEach(el => {
                        const name = el.getAttribute('data-name');
                        const type = el.getAttribute('data-input-type') || 'text';
                        const defaultValue = el.getAttribute('data-default-value') || '';
                        if (name) {
                            allLayers.push({ isInput: true, id: name, type, text: name, defaultValue, pageIndex: idx });
                        }
                    });

                    // Process standard editable layers
                    const allImages = Array.from(document.querySelectorAll('img[data-editable="true"], div[data-tag="IMAGE"]'));
                    editables.forEach(el => {
                        const tag = el.getAttribute('data-tag') || el.tagName;
                        const name = el.getAttribute('data-name');
                        let text = '';
                        if (tag === 'IMAGE') {
                            const globalIndex = allImages.indexOf(el);
                            text = globalIndex === 0 ? 'Image' : `Image ${globalIndex + 1}`;
                        } else {
                            text = el.innerText || '';
                        }
                        if (name) {
                            allLayers.push({ id: name, tag, text, pageIndex: idx });
                        }
                    });
                });
                window.parent.postMessage({ type: 'UPDATE_LAYERS', layers: allLayers }, '*');
            };

            // Sync once immediately, then periodically to ensure UI is always fresh
            setTimeout(syncLayers, 100);
            const interval = setInterval(syncLayers, 1000);

            return () => clearInterval(interval);
        }
    }, [activePageSlide]);

    // Interactive Zoom and Drag-Pan handling from inside iframe
    useEffect(() => {
        let isDragging = false;
        let lastX = 0;
        let lastY = 0;
        let touchPinchDist = 0;

        const handleKeyDown = (e) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === '=' || e.key === '+') {
                    e.preventDefault();
                    window.parent.postMessage({ type: 'ZOOM_CANVAS', delta: 10 }, '*');
                } else if (e.key === '-') {
                    e.preventDefault();
                    window.parent.postMessage({ type: 'ZOOM_CANVAS', delta: -10 }, '*');
                } else if (e.key === '0') {
                    e.preventDefault();
                    window.parent.postMessage({ type: 'ZOOM_RESET' }, '*');
                }
            }
        };

        const handleWheel = (e) => {
            e.preventDefault();
            if (e.ctrlKey || e.metaKey) {
                // Zoom (scaled way down so it doesn't explode when forwarded)
                const zoomDelta = -e.deltaY * 0.1;
                window.parent.postMessage({ type: 'ZOOM_CANVAS', delta: zoomDelta }, '*');
            } else {
                // Pan
                let dx = e.deltaX;
                let dy = e.deltaY;
                
                if (e.shiftKey && e.deltaY !== 0 && e.deltaX === 0) {
                    dx = e.deltaY;
                    dy = 0;
                }

                window.parent.postMessage({ type: 'CANVAS_PAN', deltaX: -dx, deltaY: -dy }, '*');
            }
        };

        const handleMouseDown = (e) => {
            // Avoid triggering drag when clicking on editable elements or interactive controls
            const isInteractive = e.target.closest('[data-editable="true"], [contenteditable="true"], button, input, textarea, a');
            if (!isInteractive && e.button === 0) {
                isDragging = true;
                lastX = e.screenX;
                lastY = e.screenY;
                document.body.classList.add('is-dragging');
                window.parent.postMessage({ type: 'CANVAS_DRAG_START' }, '*');
            }
        };

        const handleMouseMove = (e) => {
            if (isDragging) {
                const deltaX = e.screenX - lastX;
                const deltaY = e.screenY - lastY;
                if (deltaX === 0 && deltaY === 0) return;
                lastX = e.screenX;
                lastY = e.screenY;
                window.parent.postMessage({ type: 'CANVAS_DRAG_MOVE', deltaX, deltaY }, '*');
            }
        };

        const handleMouseUp = () => {
            if (isDragging) {
                isDragging = false;
                document.body.classList.remove('is-dragging');
                window.parent.postMessage({ type: 'CANVAS_DRAG_END' }, '*');
            }
        };

        const handleTouchStart = (e) => {
            if (e.touches.length === 1) {
                const isInteractive = e.target.closest('[data-editable="true"], [contenteditable="true"], button, input, textarea, a');
                if (!isInteractive) {
                    isDragging = true;
                    lastX = e.touches[0].clientX;
                    lastY = e.touches[0].clientY;
                    document.body.classList.add('is-dragging');
                    window.parent.postMessage({ type: 'CANVAS_DRAG_START' }, '*');
                }
            } else if (e.touches.length === 2) {
                isDragging = true;
                touchPinchDist = Math.hypot(
                    e.touches[0].clientX - e.touches[1].clientX,
                    e.touches[0].clientY - e.touches[1].clientY
                );
                lastX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
                lastY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
                document.body.classList.add('is-dragging');
                window.parent.postMessage({ type: 'CANVAS_DRAG_START' }, '*');
            }
        };

        const handleTouchMove = (e) => {
            if (isDragging || e.touches.length === 2) {
                e.preventDefault();
            }
            if (e.touches.length === 1 && isDragging) {
                const currentX = e.touches[0].clientX;
                const currentY = e.touches[0].clientY;
                const deltaX = currentX - lastX;
                const deltaY = currentY - lastY;
                if (deltaX === 0 && deltaY === 0) return;
                lastX = currentX;
                lastY = currentY;
                window.parent.postMessage({ type: 'CANVAS_DRAG_MOVE', deltaX, deltaY }, '*');
            } else if (e.touches.length === 2) {
                const newDist = Math.hypot(
                    e.touches[0].clientX - e.touches[1].clientX,
                    e.touches[0].clientY - e.touches[1].clientY
                );
                const currentX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
                const currentY = (e.touches[0].clientY + e.touches[1].clientY) / 2;

                // Ratio-based zoom — proportional, can't explode
                if (touchPinchDist > 10) {
                    const ratio = newDist / touchPinchDist;
                    window.parent.postMessage({ type: 'ZOOM_CANVAS', ratio }, '*');
                    touchPinchDist = newDist;
                }

                if (isDragging) {
                    const deltaX = currentX - lastX;
                    const deltaY = currentY - lastY;
                    lastX = currentX;
                    lastY = currentY;
                    if (deltaX !== 0 || deltaY !== 0) {
                        window.parent.postMessage({ type: 'CANVAS_DRAG_MOVE', deltaX, deltaY }, '*');
                    }
                }
            }
        };

        const handleTouchEnd = () => {
            if (isDragging) {
                isDragging = false;
                touchPinchDist = 0;
                document.body.classList.remove('is-dragging');
                window.parent.postMessage({ type: 'CANVAS_DRAG_END' }, '*');
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('wheel', handleWheel, { passive: false });
        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('mouseleave', handleMouseUp);
        window.addEventListener('touchstart', handleTouchStart, { passive: true });
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleTouchEnd);
        window.addEventListener('touchcancel', handleTouchEnd);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('mouseleave', handleMouseUp);
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
            window.removeEventListener('touchcancel', handleTouchEnd);
        };
    }, []);


    // Mouse Parallax Effect
    useEffect(() => {
        const handleMouseMove = (e) => {
            const shapes1 = document.querySelectorAll('.organic-shape-1');
            const shapes2 = document.querySelectorAll('.organic-shape-2');
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;

            shapes1.forEach(shape => {
                shape.style.transform = `translate(${x * 1.5}px, ${y * 1.5}px)`;
            });
            shapes2.forEach(shape => {
                shape.style.transform = `translate(${x * 0.8}px, ${y * 0.8}px)`;
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const handleChange = (e) => {
        if (onChange) onChange(e);
    };

    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
        /* ===== Template 1 Theme Override (from 1.html) ===== */
        :root {
            /* Colors */
            --color-primary-container: #f4d7d4;
            --color-on-primary-container: #725c5a;
            --color-secondary-container: #d8e3d0;
            --color-on-secondary-container: #5b6656;
            --color-tertiary-container: #e0dbec;
            --color-on-tertiary-container: #625f6e;
            --color-surface-container-lowest: #ffffff;
            --color-surface-container-low: #f5f3ef;
            --color-surface-container: #efeeea;
            --color-surface-container-high: #eae8e4;
            --color-surface-container-highest: #e4e2de;
            --color-surface-variant: #e4e2de;
            --color-on-surface-variant: #4f4443;
            --color-primary-fixed-dim: #dcc0bd;
            --color-tertiary-fixed-dim: #c9c4d5;
            --color-on-primary: #ffffff;
            --color-primary: #6f5957;
            --color-on-error: #ffffff;
            --color-primary-fixed: #f4d7d4;
            --color-surface-dim: #dbdad5;
            --color-error-container: #ffdad6;
            --color-tertiary: #625f6e;
            --color-on-surface-disabled: rgba(27, 28, 26, 0.38);
            --color-on-primary-fixed-variant: #564240;
            --color-surface-bright: #fbf9f5;
            --color-background: #fbf9f5;
            --color-surface: #fbf9f5;
            --color-outline: #817473;
            --color-tertiary-fixed: #e5e0f1;
            --color-on-primary-fixed: #271816;


            /* Font Families */
            --font-headline-sm: "Playfair Display", serif;
            --font-display-lg: "Playfair Display", serif;
            --font-caption: "Plus Jakarta Sans", sans-serif;
            --font-body-lg: "Plus Jakarta Sans", sans-serif;
            --font-label-md: "Plus Jakarta Sans", sans-serif;
            --font-body-md: "Plus Jakarta Sans", sans-serif;
            --font-body-sm: "Plus Jakarta Sans", sans-serif;
            --font-display-lg-mobile: "Playfair Display", serif;
            --font-headline-md: "Playfair Display", serif;

            /* Font Sizes */
            --text-headline-sm: 24px;
            --text-headline-sm--line-height: 32px;
            --text-headline-sm--font-weight: 400;

            --text-display-lg: 48px;
            --text-display-lg--line-height: 56px;
            --text-display-lg--letter-spacing: -0.02em;
            --text-display-lg--font-weight: 400;

            --text-caption: 12px;
            --text-caption--line-height: 16px;
            --text-caption--font-weight: 400;

            --text-body-lg: 18px;
            --text-body-lg--line-height: 28px;
            --text-body-lg--font-weight: 400;

            --text-body-sm: 14px;
            --text-body-sm--line-height: 22px;
            --text-body-sm--font-weight: 400;

            --text-label-md: 14px;
            --text-label-md--line-height: 20px;
            --text-label-md--letter-spacing: 0.01em;
            --text-label-md--font-weight: 500;

            --text-body-md: 16px;
            --text-body-md--line-height: 24px;
            --text-body-md--font-weight: 400;

            --text-display-lg-mobile: 36px;
            --text-display-lg-mobile--line-height: 44px;
            --text-display-lg-mobile--letter-spacing: -0.01em;
            --text-display-lg-mobile--font-weight: 400;

            --text-headline-md: 32px;
            --text-headline-md--line-height: 40px;
            --text-headline-md--font-weight: 400;
        }

        body {
            background-color: #fbf9f5 !important;
            color: #1b1c1a !important;
            overflow: hidden !important;
        }

        .glass-card {
            background: rgba(255, 255, 255, 0.4);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid rgba(255, 255, 255, 0.3);
        }

        .organic-shape-1 {
            border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
            animation: float 12s ease-in-out infinite alternate;
        }

        .organic-shape-2 {
            border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%;
            animation: float 15s ease-in-out infinite alternate-reverse;
        }

        @keyframes float {
            0% { transform: translate(0, 0) scale(1); }
            50% { transform: translate(20px, 40px) scale(1.05); }
            100% { transform: translate(-20px, 20px) scale(0.95); }
        }

        .polaroid-frame {
            padding: 1rem 1rem 3rem 1rem;
            background: white;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
            transition: transform 0.5s ease;
        }

        .gallery-slide {
            flex: 0 0 100%;
            transition: opacity 0.8s ease-in-out;
            opacity: 0;
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            pointer-events: none;
        }

        .gallery-slide.active {
            opacity: 1;
            position: relative;
            pointer-events: auto;
        }

        .page-slide {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            height: 100% !important;
            opacity: 0 !important;
            pointer-events: none !important;
            transition: opacity 0.8s ease-in-out, transform 0.8s cubic-bezier(0.4, 0, 0.2, 1) !important;
            transform: translateY(40px) !important;
            z-index: 0 !important;
        }

        .page-slide.active-page {
            opacity: 1 !important;
            pointer-events: auto !important;
            transform: translateY(0) !important;
            z-index: 10 !important;
        }

        /* Iframe canvas drag cursor */
        body, .page-slide, .page-slide * {
            cursor: grab;
        }
        [contenteditable="true"], input, textarea, .cursor-text {
            cursor: text !important;
        }
        [data-editable="true"]:not([contenteditable="true"]),
        [data-editable="true"]:not([contenteditable="true"]) *,
        button, button *, a, a *, .cursor-pointer {
            cursor: pointer !important;
        }
        body.is-dragging, body.is-dragging * {
            cursor: grabbing !important;
        }
`}} />

            <div className="relative w-full h-screen overflow-hidden font-body-md antialiased bg-[#fbf9f5]">


                {/* Next Page Button */}
                {activePageSlide < 4 && (
                    <button
                        onClick={() => setActivePageSlide(prev => prev + 1)}
                        className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 bg-primary/20 text-primary rounded-full flex items-center justify-center hover:bg-primary hover:text-white transition-all duration-300 backdrop-blur-md shadow-lg border border-primary/20">
                        <span className="material-symbols-outlined">chevron_right</span>
                    </button>
                )}

                {/* Access Section */}
                <section
                    className={`page-slide ${activePageSlide === 0 ? 'active-page' : ''} bg-surface flex flex-col items-center justify-center p-6 text-center`}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
                >
                    <div className="max-w-sm w-full space-y-8" style={{ width: '100%', maxWidth: '384px' }}>
                        <EditableText as="h2" name="accessTitle" value={data?.accessTitle || "secret access"} onChange={handleChange} className="font-headline-sm text-headline-sm text-primary tracking-wide" />
                        <EditableText as="p" name="accessDesc" value={data?.accessDesc || "please enter the code to unlock the celebration"} onChange={handleChange} className="font-body-md text-body-md text-on-surface-variant italic" />
                        <div className="relative group" style={{ width: '100%' }}>
                            <input data-input="true" data-input-type="password" data-name="accessCode" data-default-value="2024" value={data?.accessCode || "2024"} className="w-full text-center py-4 bg-white/40 border border-[#d2c3c1] rounded-sm focus:border-primary outline-none transition-all duration-500 font-display-lg text-primary placeholder:text-outline-variant/40 tracking-widest pointer-events-none" maxLength="4" placeholder="••••" type="password" readOnly style={{ width: '100%' }} />
                            <div className="absolute -bottom-6 left-0 right-0 text-error font-caption text-caption opacity-0 transition-opacity">incorrect code. please try again.</div>
                        </div>
                        <button className="px-12 py-3 bg-primary text-on-primary rounded-full font-label-md text-label-md hover:shadow-xl transition-all duration-300 hover:scale-105 pulse-animation pointer-events-none">
                            unlock
                        </button>
                    </div>
                </section>

                {/* Hero Section */}
                <section className={`page-slide ${activePageSlide === 1 ? 'active-page' : ''} max-w-[1120px] mx-auto px-[20px] md:px-[64px] grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center justify-center text-center md:text-left py-12 md:py-20 relative`} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '3rem', width: '100%', maxWidth: '1120px', margin: '0 auto', padding: '0 64px', position: 'relative', alignItems: 'center' }}>
                    <div className="absolute -top-20 -left-20 w-96 h-96 bg-[#f4d7d4] opacity-40 organic-shape-1 blur-3xl -z-10"></div>
                    <div className="absolute top-40 -right-20 w-80 h-80 bg-[#e0dbec] opacity-40 organic-shape-2 blur-3xl -z-10"></div>

                    <div className="relative flex items-center justify-center md:order-1 z-0 w-48 md:w-full mx-auto md:mx-0 mt-8 md:mt-0" style={{ width: '100%', maxWidth: '512px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div className="relative w-full aspect-square group">
                            <div className="absolute inset-0 bg-[#d8e3d0] opacity-30 organic-shape-1 transform group-hover:scale-105 transition-transform duration-1000"></div>
                            <EditableImage
                                name="heroImage"
                                src={data?.heroImage || "https://lh3.googleusercontent.com/aida-public/AB6AXuBXro-Eb1rZKsBKiEn067UGObBzkwgusGxylLkBpNZSlYPM3GH6cdzp5cOhyWwOY-wQO6TFv-xSiYln2C8a_yHmYH-2MoRKWn8JZmLJ3b83wvy9uIr1NzuUjIugId9txWZBlTUVAAO0s7se0-q51jXd_3DI0egldK2XgBR8iMZ2g619iZnUXUNH-u8padnZY8gnznI8g1WiImA9XnUDlZ7sAtTKJ_kYoVzO34rq8HAwEtYW8HpPsA9RxA"}
                                onChange={handleChange}
                                className="relative z-10 w-full h-full object-cover organic-shape-1 shadow-lg md:shadow-2xl transition-all duration-700"
                            />
                        </div>
                    </div>

                    <div className="space-y-4 md:space-y-6 max-w-2xl relative z-10 md:order-2 p-6 md:p-0 glass-card md:!bg-transparent md:!backdrop-blur-none md:!border-transparent rounded-3xl mx-4 md:mx-0 shadow-lg md:shadow-none mb-8 md:mb-0" style={{ minWidth: '300px' }}>
                        <EditableText as="span" name="date" value={data?.date || "march 12, 2024"} onChange={handleChange} className="font-label-md text-label-md text-primary tracking-widest block uppercase opacity-60" />
                        <EditableText as="h1" name="title" dangerouslySetInnerHTML={{ __html: data?.title || 'happy birthday <br/><span class="italic font-normal">aqilah</span>' }} onChange={handleChange} className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary leading-tight" />
                        <EditableText as="p" name="introText" value={data?.introText || "a quiet celebration of grace, beauty, and the soft light you bring into every room. today, we celebrate the soul that makes every ordinary moment feel extraordinary."} onChange={handleChange} className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed" />
                    </div>
                </section>

                {/* Gallery Section */}
                <section className={`page-slide ${activePageSlide === 2 ? 'active-page' : ''} bg-surface-container-low py-12 md:py-20 flex flex-col justify-center overflow-hidden`} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden' }}>
                    <div className="max-w-[1120px] mx-auto px-[20px] md:px-[64px] grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center justify-center relative w-full" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '3rem', width: '100%', maxWidth: '1120px', margin: '0 auto', padding: '0 64px', position: 'relative', alignItems: 'center' }}>

                        <div className="relative flex items-center justify-center md:order-2 z-0 w-64 md:w-full max-w-lg mx-auto md:mx-0 order-1 mt-4 md:mt-0" style={{ order: 2, width: '100%', maxWidth: '512px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <button onClick={() => setActiveGallerySlide(p => (p - 1 + 4) % 4)} className="absolute -left-12 md:-left-16 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full border border-primary/20 bg-surface/50 backdrop-blur-sm flex items-center justify-center text-primary shadow-sm hover:bg-primary hover:text-white transition-all duration-300">
                                <span className="material-symbols-outlined text-sm md:text-base">west</span>
                            </button>
                            <button onClick={() => setActiveGallerySlide(p => (p + 1) % 4)} className="absolute -right-12 md:-right-16 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full border border-primary/20 bg-surface/50 backdrop-blur-sm flex items-center justify-center text-primary shadow-sm hover:bg-primary hover:text-white transition-all duration-300">
                                <span className="material-symbols-outlined text-sm md:text-base">east</span>
                            </button>

                            <div className="relative w-full h-[340px] md:h-[500px] overflow-visible">
                                {[
                                    { img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBXro-Eb1rZKsBKiEn067UGObBzkwgusGxylLkBpNZSlYPM3GH6cdzp5cOhyWwOY-wQO6TFv-xSiYln2C8a_yHmYH-2MoRKWn8JZmLJ3b83wvy9uIr1NzuUjIugId9txWZBlTUVAAO0s7se0-q51jXd_3DI0egldK2XgBR8iMZ2g619iZnUXUNH-u8padnZY8gnznI8g1WiImA9XnUDlZ7sAtTKJ_kYoVzO34rq8HAwEtYW8HpPsA9RxA", cap: "captured in the quiet morning light" },
                                    { img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB6Q5jBM3Z--Uzfqt3-USNm8o7SKdw9Hl6VtrLXzQDZKOD0zAM7HoHhcEalpWc4U3DTzdlBZype0nqxTV3VZUriEjoTWTaA0Tx98dHG4gtPjPO9TGIWSNlvQC6Q_iWOktQA4O9-7YnNU571XWFuTapNcO7z4ogBLK3Vl-LHLNnD2U5caFnjE7kmcB_bPQa8tdhkCtSG2dkxc-gWRLmCMKXuHrvxUh-S2F2V9SMol1LDoPrhckIbQKICpQ", cap: "soft whispers and warm tea" },
                                    { img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCFAUcK30pqknHLSYaUYTy5tAd6gvGAOq2iIwxxsXt27sUMaV78M2Nhx8Nv5vfDjAwbWT0pSE8S-mMf2oIG1dJiiRgpPECa9MDuGhnuDWjKuOj3gF14q5CW9U5VZhXngPeFMScBL-EuZ0gke9K2EJ1XpY2pO_Z9i-xtnr6YqA0Jnt3_4D0pZFhwrnuCsCyzUvw8YhSe-zrdm9UX5U1Nrx0pDVIB0fm2BtQw2qyhyjiuYZLNSkVSAbyrkg", cap: "lost in a world of words" },
                                    { img: "https://lh3.googleusercontent.com/aida-public/AB6AXuClAqylqXjXJiGHi7n1GnZOa33-cAPxd77AEdHie81QqCt1pNj91NobnJiBNuwY4nfSd9iuNnlbC6xhxP5Ljnv68u9DrLx-pnBQ2k6XJ6VbKAIUR-ZSwRYfCpXO6nh0JVWydvH2kQx2VC0zkQKwBt2dwhO19VCAWBKCl2WUQWksumLfWixp_WtEfeW5rRgcOPtIKDL867KikNsC-aRSPPZFka1sMD2I5CTgsYXpTUC6qYLM2Kwq053Xzg", cap: "the little things that matter" }
                                ].map((item, index) => (
                                    <div key={index} className={`gallery-slide ${activeGallerySlide === index ? 'active' : ''}`}>
                                        <div className={`polaroid-frame mx-auto max-w-[400px] ${index % 2 === 0 ? '-rotate-2' : 'rotate-1'}`}>
                                            <EditableImage
                                                name={`galleryImg${index}`}
                                                src={data?.[`galleryImg${index}`] || item.img}
                                                onChange={handleChange}
                                                className="w-full aspect-[4/5] object-cover"
                                            />
                                            <EditableText as="div" name={`galleryCaption${index}`} value={data?.[`galleryCaption${index}`] || item.cap} onChange={handleChange} className="mt-6 font-caption text-caption text-on-surface-variant text-center italic" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-4 md:space-y-6 max-w-2xl relative z-10 md:order-1 p-6 md:p-0 glass-card md:!bg-transparent md:!backdrop-blur-none md:!border-transparent rounded-3xl mx-4 md:mx-0 shadow-lg md:shadow-none mb-8 md:mb-0 order-2" style={{ order: 1, padding: 0, margin: 0, maxWidth: '672px' }}>
                            <EditableText as="h2" name="galleryTitle" value={data?.galleryTitle || "moments in bloom"} onChange={handleChange} className="font-headline-md text-headline-md text-primary" />
                            <EditableText as="p" name="galleryDesc" value={data?.galleryDesc || "a collection of captured stillness and shared laughter through the seasons."} onChange={handleChange} className="font-body-md text-body-md text-on-surface-variant" />
                        </div>
                    </div>
                </section>

                {/* Journey Section */}
                <section className={`page-slide ${activePageSlide === 3 ? 'active-page' : ''} max-w-[1120px] mx-auto px-[20px] md:px-[64px] py-12 md:py-20 flex items-center justify-center overflow-hidden`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', maxWidth: '1120px', margin: '0 auto', padding: '3rem 64px' }}>
                    <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-center w-full" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: '3rem', alignItems: 'center', width: '100%' }}>
                        <div className="md:col-span-5 relative order-1 z-10 px-4 md:px-0">
                            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-[#f4d7d4] opacity-40 organic-shape-2 blur-2xl -z-10"></div>
                            <div className="glass-card p-6 md:p-12 rounded-3xl space-y-4 md:space-y-8 relative z-10 border border-white/40 shadow-xl">

                                <EditableText as="h3" name="journeyTitle" value={data?.journeyTitle || "our journey"} onChange={handleChange} className="font-headline-sm md:font-headline-md text-headline-sm md:text-headline-md text-primary" />
                                <EditableText as="p" name="journeyDesc1" value={data?.journeyDesc1 || '"from the first time our paths crossed under the blooming cherry trees, to the quiet nights spent sharing dreams over cooling coffee, every step with you has been a lesson in grace."'} onChange={handleChange} className="font-body-sm md:font-body-md text-body-sm md:text-body-md text-on-surface-variant leading-relaxed italic" />
                                <EditableText as="p" name="journeyDesc2" value={data?.journeyDesc2 || "thank you for being the calm in my storm, the light in my darkness, and the most beautiful part of my everyday reality."} onChange={handleChange} className="font-body-sm md:font-body-md text-body-sm md:text-body-md text-on-surface-variant leading-relaxed hidden md:block" />
                            </div>
                        </div>
                        <div className="md:col-span-7 grid grid-cols-2 gap-4 h-auto order-2 max-w-[260px] md:max-w-md mx-auto mt-8 md:mt-0" style={{ gridColumn: 'span 7', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', maxWidth: '28rem', marginTop: 0 }}>
                            <div className="space-y-4">
                                <EditableImage name="journeyImg1" src={data?.journeyImg1 || "https://lh3.googleusercontent.com/aida-public/AB6AXuCozUYsOXzRV37ddpAo1CEpbzgtY37a0fDsrdscL4fybbqC8ObHD3iidu8sZu8HTXT-xLTptFM0Li8j27kUy0X9i-N_jWg115ZQs-lkKNZ6msp3BbNdlUMO6kX5rVnprioxiV1yJbWj1HXg-Ut_ZiwUVvThAv86YRULcNvKIkrXKTkK6mnfDRM7GW_YO7f6q6PG7bl22LULMxx8LAJg_jtl1iaysd0Oh-04EMRNL_M2YvCpos4TqIcMXg"} onChange={handleChange} className="bg-surface-container-highest rounded-3xl overflow-hidden aspect-square hover:scale-[1.02] transition-transform duration-500 w-full" />
                                <EditableImage name="journeyImg2" src={data?.journeyImg2 || "https://lh3.googleusercontent.com/aida-public/AB6AXuBl7mck2JEm9NwbY7NrAkGA5H5crrSfBWIKjdsOVBv3ji2ZOMYMP-hHbM6tQnnVk-DRuvpV0FDJrTUqzaI9bAZB_zhtGOtDEMG1go7fh3tXf-jmH3a2iqucF_uZoAIaCJcI97iviXf3SMNjmCz4V4j7evaSBKdiGBXpovMDAwuNQGHeIIZ99CPxVCZWpOUxdBbnwzdMgI8RIhJOz9dW5QIcwRvT_l3OzvxQPEjbHxi9H3lxPAmSi57pAw"} onChange={handleChange} className="bg-primary-fixed rounded-[40%] overflow-hidden aspect-[3/4] hover:scale-[1.02] transition-transform duration-500 w-full opacity-80" />
                            </div>
                            <div className="space-y-4 pt-6 md:pt-12">
                                <EditableImage name="journeyImg3" src={data?.journeyImg3 || "https://lh3.googleusercontent.com/aida-public/AB6AXuDmnagJtSuaeWB4KuskpgPQqVMd7P3VJhe8ohZlr_DxvjSAtyeC5tCwepSr1vsdydHk5ew_jr4I-OGLDtK2uKYB4RzAcmWmfH-TSBqWgY4ggYGPldd5qTjs3HWVTFlR_NBpfhA-VUV6-adq_JZEge01VdeikYYLq6hYozMAt2ntqX4DQOyYYot7Umug4y7JLPkoywumcbVJ9q78J22AfEPoHTjWwqlU2r833sAPcE4kl8uh2M-dtiUHOA"} onChange={handleChange} className="bg-secondary-fixed rounded-full overflow-hidden aspect-square hover:scale-[1.02] transition-transform duration-500 w-full opacity-90" />
                                <EditableImage name="journeyImg4" src={data?.journeyImg4 || "https://lh3.googleusercontent.com/aida-public/AB6AXuCED9WqfsuQc90XoQm-iY0c-D5Jrg63GJX2RT7sEhFDII_Ys2oBX8a55Jmt1_F0SnMz_jetlYf5vBfhjNcFujakBURfS_Eq0Xxsq_xvFt3Z4EzgiJPAHvQEDLi7XxPI_lRDgNcE6cQIYp_LeLC9DxEJpRheFFSFY3P-ryodOoqCTARnOTHwYjMpar7NhYiUTQNWPFUxpG56H6XLlwQDxjd8J0S1XzZZMjSaVMnx2ZIlxkzunRmprjo4LQ"} onChange={handleChange} className="bg-surface-container rounded-3xl overflow-hidden aspect-[4/5] hover:scale-[1.02] transition-transform duration-500 w-full" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Wishes Section */}
                <section className={`page-slide ${activePageSlide === 4 ? 'active-page' : ''} py-20 flex flex-col justify-center`} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div className="max-w-[1120px] mx-auto px-[20px] md:px-[64px] text-center space-y-12 w-full">
                        <EditableText as="h2" name="wishesTitle" value={data?.wishesTitle || "wishes for the coming year"} onChange={handleChange} className="font-headline-sm text-headline-sm text-primary italic" />
                        <div className="grid md:grid-cols-3 gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '2rem' }}>
                            <div className="p-8 glass-card rounded-2xl hover:-translate-y-2 hover:shadow-lg transition-all duration-500">
                                <EditableText as="p" name="wishDesc1" value={data?.wishDesc1 || '"may your year be as bright and beautiful as your smile."'} onChange={handleChange} className="font-body-md text-body-md text-primary leading-relaxed italic mb-4" />
                                <EditableText as="span" name="wishAuthor1" value={data?.wishAuthor1 || "— sarah"} onChange={handleChange} className="font-caption text-caption text-on-surface-variant block" />
                            </div>
                            <div className="p-8 glass-card rounded-2xl hover:-translate-y-2 hover:shadow-lg transition-all duration-500 md:mt-8">
                                <EditableText as="p" name="wishDesc2" value={data?.wishDesc2 || '"to more adventures, more laughter, and more slow coffee mornings."'} onChange={handleChange} className="font-body-md text-body-md text-primary leading-relaxed italic mb-4" />
                                <EditableText as="span" name="wishAuthor2" value={data?.wishAuthor2 || "— james"} onChange={handleChange} className="font-caption text-caption text-on-surface-variant block" />
                            </div>
                            <div className="p-8 glass-card rounded-2xl hover:-translate-y-2 hover:shadow-lg transition-all duration-500">
                                <EditableText as="p" name="wishDesc3" value={data?.wishDesc3 || '"the world is better because you are in it. happy birthday!"'} onChange={handleChange} className="font-body-md text-body-md text-primary leading-relaxed italic mb-4" />
                                <EditableText as="span" name="wishAuthor3" value={data?.wishAuthor3 || "— lily"} onChange={handleChange} className="font-caption text-caption text-on-surface-variant block" />
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
