'use client';
import { useState, useEffect } from 'react';
import Template1 from '@/components/templates/Template1';

export default function TemplateOnePreview() {
  const [templateData, setTemplateData] = useState({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load initial data
  useEffect(() => {
    fetch('/api/data')
      .then((res) => res.json())
      .then((data) => {
        setTemplateData(data);
        setIsLoaded(true);
      })
      .catch((err) => {
        console.error(err);
        setIsLoaded(true);
      });
  }, []);

  // Handle updates from Editable components inside the template
  const handleDataChange = (e) => {
    const { name, value } = e.target;
    
    // Update local state immediately for snappy UI
    setTemplateData((prev) => {
      const newData = { ...prev, [name]: value };
      
      // Debounce or directly save to API
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData)
      }).catch(err => console.error('Auto-save failed:', err));
      
      return newData;
    });
  };

  if (!isLoaded) return null; // Avoid flicker

  return (
    <>
      <div className="w-full h-screen overflow-hidden bg-[#fbf9f5]">
        <Template1 data={templateData} onChange={handleDataChange} />
      </div>
    </>
  );
}
