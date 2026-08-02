import Hero from '@/components/home/Hero';
import TemplateGrid from '@/components/home/TemplateGrid';

export default function Home() {
  return (
    <div className="bg-surface-container-low antialiased min-h-screen flex flex-col relative z-0">
      <main className="relative flex-grow flex flex-col items-center w-full max-w-[1440px] mx-auto px-md lg:px-container-padding py-xl gap-xl">
        {/* Dot grid for the lower part of the page, avoiding the footer */}
        <div 
          aria-hidden="true" 
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.06) 1.5px, transparent 1.5px)',
            backgroundSize: '24px 24px',
            maskImage: 'linear-gradient(to bottom, transparent 0px, transparent 100px, black 350px, black 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0px, transparent 100px, black 350px, black 100%)'
          }}
        ></div>
        <Hero />
        <TemplateGrid />
      </main>
      <footer className="w-full py-lg bg-surface dark:bg-surface border-t border-on-surface/10 flex flex-col items-center justify-center gap-xs mt-xl">
        <div className="flex gap-md mb-sm">
          <a className="font-label-sm text-label-sm lowercase text-on-surface-variant hover:text-primary transition-colors cursor-pointer" href="#">terms</a>
          <a className="font-label-sm text-label-sm lowercase text-on-surface-variant hover:text-primary transition-colors cursor-pointer" href="#">privacy</a>
          <a className="font-label-sm text-label-sm lowercase text-on-surface-variant hover:text-primary transition-colors cursor-pointer" href="#">help</a>
        </div>
        <span className="font-body-md text-body-md text-primary lowercase">digito 2024</span>
      </footer>
    </div>
  );
}
