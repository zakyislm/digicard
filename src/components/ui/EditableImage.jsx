'use client';
import { useState, useRef } from 'react';

export default function EditableImage({ src, alt, className, name, onChange }) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleClick = () => {
    if (typeof window !== 'undefined' && window.parent) {
      window.parent.postMessage({ type: 'ELEMENT_FOCUSED', name }, '*');
    }
    if (fileInputRef.current && !isUploading) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      
      // Update parent state
      onChange({
        target: {
          name,
          value: data.url
        }
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div data-editable="true" data-name={name} data-tag="IMAGE" className={`relative group cursor-pointer overflow-hidden ${className}`} onClick={handleClick}>
      <img 
        src={src} 
        alt={alt} 
        className={`w-full h-full object-cover transition-opacity ${isUploading ? 'opacity-50' : 'group-hover:opacity-80'}`} 
      />
      
      {/* Hover Overlay */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 pointer-events-none">
        <span className="bg-surface/90 text-on-surface font-label-sm px-3 py-1.5 rounded-full shadow-sm backdrop-blur-sm flex items-center gap-2 pointer-events-auto">
          {isUploading ? (
            <>
              <span className="material-symbols-outlined animate-spin text-[16px]">sync</span>
              uploading...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[16px]">image</span>
              change image
            </>
          )}
        </span>
      </div>

      <input 
        type="file" 
        accept="image/*" 
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
