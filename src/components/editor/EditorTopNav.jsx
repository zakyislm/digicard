import Link from 'next/link';

export default function EditorTopNav({ onOpenShare, onToggleSidebar, isMobileSidebarOpen, title = "birthday cards - modern minimalist" }) {
  return (
    <nav className="bg-surface-container-low fixed top-0 w-full border-b border-on-surface/10 flex justify-between items-center px-container-padding h-16 z-50">
      <div className="flex items-center gap-md">
        {/* Mobile Hamburger */}
        <button 
          onClick={onToggleSidebar}
          className="md:hidden flex items-center justify-center hover:opacity-70 transition-opacity"
        >
          <span className="material-symbols-outlined text-primary">
            {isMobileSidebarOpen ? 'close' : 'menu'}
          </span>
        </button>

        {/* Desktop Home */}
        <Link href="/" className="hidden md:flex items-center justify-center hover:opacity-70 transition-opacity">
          <span className="material-symbols-outlined text-primary">home</span>
        </Link>
        
        <span className="text-headline-md font-headline-md text-primary lowercase tracking-tighter">jeki</span>
        <span className="text-on-surface-variant font-body-md text-body-md lowercase ml-sm border-l border-on-surface/10 pl-sm hidden md:inline-block">
          {title}
        </span>
      </div>
      <div className="flex items-center gap-sm">
        <Link href="/v" target="_blank" className="text-primary font-label-sm text-label-sm lowercase px-sm py-xs border border-on-surface/10 rounded-2xl hover:opacity-70 transition-opacity">
          preview
        </Link>
        <button onClick={onOpenShare} className="bg-primary text-on-primary font-label-sm text-label-sm lowercase px-sm py-xs rounded-2xl hover:opacity-70 transition-opacity">
          share
        </button>
      </div>
    </nav>
  );
}
