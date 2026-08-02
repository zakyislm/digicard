'use client';
import { useState, useRef } from 'react';

export default function ImageUploader({ label, name, value, onChange }) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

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
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex flex-col gap-xs">
      <label className="font-label-sm text-label-sm lowercase text-on-surface-variant">{label}</label>
      
      <div className="flex flex-col gap-2">
        {value && (
          <div className="w-full aspect-video rounded-lg overflow-hidden border border-on-surface/10 bg-surface-container-highest relative">
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
          </div>
        )}
        
        <input 
          type="file" 
          accept="image/*" 
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          id={`upload-${name}`}
        />
        
        <label 
          htmlFor={`upload-${name}`}
          className="cursor-pointer w-full flex items-center justify-center py-2 px-4 rounded-xl border border-on-surface/10 bg-surface-container hover:bg-surface-container-high transition-colors text-sm lowercase"
        >
          {isUploading ? 'uploading...' : value ? 'change image' : 'upload image'}
        </label>
      </div>
    </div>
  );
}
