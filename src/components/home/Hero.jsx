export default function Hero() {
  return (
    <>
      <div 
        aria-hidden="true" 
        className="absolute inset-0 -z-10 overflow-hidden pointer-events-none"
        style={{
          maskImage: 'linear-gradient(to bottom, black 0px, black 100px, transparent 350px)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 0px, black 100px, transparent 350px)'
        }}
      >
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern height="40" id="diagonal-grid" patternTransform="rotate(45)" patternUnits="userSpaceOnUse" width="40">
              <line stroke="rgba(0,0,0,0.08)" strokeWidth="1.5" x1="0" x2="0" y1="0" y2="40"></line>
              <line stroke="rgba(0,0,0,0.08)" strokeWidth="1.5" x1="0" x2="40" y1="0" y2="0"></line>
            </pattern>
          </defs>
          <rect fill="url(#diagonal-grid)" height="100%" width="100%"></rect>
        </svg>
      </div>
      
      <section className="flex flex-col items-center text-center max-w-2xl gap-md mt-lg">
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary lowercase">
          beautiful invitations,<br />coded for you.
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant lowercase">
          choose a template. customize the details. share the link. a hyper-minimalist approach to modern event planning.
        </p>
      </section>

      <section className="flex items-center justify-start md:justify-center gap-sm flex-nowrap overflow-x-auto hide-scrollbar w-full pb-2 [mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent_100%)] md:[mask-image:none]">
        <button className="shrink-0 font-label-sm text-label-sm lowercase px-4 py-2 rounded-full bg-primary text-on-primary transition-colors border border-primary cursor-pointer active:scale-95">all</button>
        <button className="shrink-0 font-label-sm text-label-sm lowercase px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant border border-on-surface/10 hover:border-primary/20 transition-colors cursor-pointer active:scale-95">birthday</button>
        <button className="shrink-0 font-label-sm text-label-sm lowercase px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant border border-on-surface/10 hover:border-primary/20 transition-colors cursor-pointer active:scale-95">weddings</button>
        <button className="shrink-0 font-label-sm text-label-sm lowercase px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant border border-on-surface/10 hover:border-primary/20 transition-colors cursor-pointer active:scale-95">dinner party</button>
        <div className="shrink-0 w-4 md:hidden"></div>
      </section>
    </>
  );
}
