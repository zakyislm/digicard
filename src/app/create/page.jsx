"use client";

import { useState, useEffect } from 'react';
import EditorTopNav from '@/components/editor/EditorTopNav';
import EditorSidebar from '@/components/editor/EditorSidebar';
import CanvasArea from '@/components/editor/CanvasArea';
import BottomNavigator from '@/components/editor/BottomNavigator';
import ShareDrawer from '@/components/editor/ShareDrawer';
import { ActiveElementProvider } from '@/context/ActiveElementContext';

export default function CreatePage({ searchParams }) {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <ActiveElementProvider>
      <div className="bg-surface-container-low text-on-surface min-h-screen flex flex-col">
        <EditorTopNav 
          onOpenShare={() => setIsShareOpen(true)} 
          isMobileSidebarOpen={isMobileSidebarOpen}
          onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        <div className="flex flex-1 pt-16 relative">
          <EditorSidebar 
            isMobileSidebarOpen={isMobileSidebarOpen}
            onCloseSidebar={() => setIsMobileSidebarOpen(false)}
          />
          <CanvasArea />
          <BottomNavigator />
          <ShareDrawer isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} />
        </div>
      </div>
    </ActiveElementProvider>
  );
}
