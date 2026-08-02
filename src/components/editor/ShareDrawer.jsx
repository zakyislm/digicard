export default function ShareDrawer({ isOpen, onClose }) {
  return (
    <div className={`fixed top-16 bottom-0 right-0 w-[360px] bg-surface-container-lowest border-l border-on-surface/10 shadow-xl z-50 flex flex-col transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      <div className="p-md border-b border-on-surface/10 flex items-center justify-between">
        <h2 className="font-headline-md text-headline-md text-primary lowercase">share design</h2>
        <button 
          onClick={onClose}
          className="p-xs hover:bg-surface-variant/50 rounded-full transition-colors text-on-surface-variant hover:text-primary flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-md flex flex-col gap-lg">
        <div className="flex flex-col gap-sm">
          <label className="font-label-sm text-label-sm text-on-surface-variant lowercase">invite via email</label>
          <div className="flex gap-sm">
            <input 
              className="flex-1 bg-surface border border-on-surface/10 rounded-lg px-sm py-2 font-body-md text-body-md text-primary outline-none lowercase placeholder:text-on-surface-variant/50 focus:border-primary/50" 
              placeholder="enter email address" 
              type="email" 
            />
            <button className="bg-primary text-on-primary px-md py-2 rounded-lg font-label-sm text-label-sm lowercase hover:opacity-80 transition-opacity whitespace-nowrap">
              send
            </button>
          </div>
        </div>
        
        <div className="flex flex-col gap-sm">
          <label className="font-label-sm text-label-sm text-on-surface-variant lowercase">share link</label>
          <div className="flex items-center gap-sm bg-surface border border-on-surface/10 rounded-lg px-sm py-2">
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">link</span>
            <input 
              className="flex-1 bg-transparent border-none p-0 focus:ring-0 font-body-md text-body-md text-on-surface-variant lowercase outline-none" 
              readOnly 
              type="text" 
              value="https://jeki.app/d/b83kd92" 
            />
            <button className="text-primary font-label-sm text-label-sm lowercase hover:opacity-80 transition-opacity">copy</button>
          </div>
        </div>
        
        <div className="border-t border-on-surface/10 pt-md mt-sm flex flex-col gap-sm">
          <h3 className="font-label-sm text-label-sm text-on-surface-variant lowercase mb-xs">export options</h3>
          <button className="flex items-center gap-sm w-full p-sm hover:bg-surface-variant/50 rounded-lg transition-colors border border-transparent hover:border-on-surface/10">
            <span className="material-symbols-outlined text-primary text-[24px]">picture_as_pdf</span>
            <div className="flex flex-col text-left">
              <span className="font-label-sm text-label-sm text-primary lowercase">download as pdf</span>
              <span className="font-body-md text-[13px] text-on-surface-variant lowercase">best for printing</span>
            </div>
          </button>
          <button className="flex items-center gap-sm w-full p-sm hover:bg-surface-variant/50 rounded-lg transition-colors border border-transparent hover:border-on-surface/10">
            <span className="material-symbols-outlined text-primary text-[24px]">image</span>
            <div className="flex flex-col text-left">
              <span className="font-label-sm text-label-sm text-primary lowercase">export as images</span>
              <span className="font-body-md text-[13px] text-on-surface-variant lowercase">high quality pngs</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
