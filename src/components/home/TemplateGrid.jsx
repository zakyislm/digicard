import Link from 'next/link';

const TEMPLATES = [
  {
    id: "1",
    category: "birthday",
    name: "birthday - midnight",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBXro-Eb1rZKsBKiEn067UGObBzkwgusGxylLkBpNZSlYPM3GH6cdzp5cOhyWwOY-wQO6TFv-xSiYln2C8a_yHmYH-2MoRKWn8JZmLJ3b83wvy9uIr1NzuUjIugId9txWZBlTUVAAO0s7se0-q51jXd_3DI0egldK2XgBR8iMZ2g619iZnUXUNH-u8padnZY8gnznI8g1WiImA9XnUDlZ7sAtTKJ_kYoVzO34rq8HAwEtYW8HpPsA9RxA",
    alt: "A striking digital birthday invitation design displayed on a screen. Dark mode."
  }
];

export default function TemplateGrid() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter w-full">
      {TEMPLATES.map((tpl) => (
        <article key={tpl.id} className="group relative flex flex-col bg-surface-container-low rounded-3xl border border-on-surface/20 overflow-hidden transition-all duration-300 hover:border-primary/40">
          <div className="h-10 border-b border-on-surface/20 flex items-center justify-center bg-surface-container-low px-4">
            <span className="font-label-sm text-label-sm text-on-surface-variant lowercase">{tpl.name}</span>
          </div>
          <div className="relative aspect-video overflow-hidden bg-surface-container-highest">
            <img
              src={tpl.image}
              alt={tpl.alt}
              className="object-cover w-full h-full"
            />
            <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
              <Link
                href={`/create?cat=${tpl.category}&t=${tpl.id}`}
                className="font-label-sm text-label-sm lowercase px-6 py-3 rounded-2xl bg-surface text-primary border border-on-surface/20 shadow-sm hover:scale-105 transition-transform"
              >
                customize
              </Link>
            </div>
          </div>
        </article>
      ))}

      {/* Blank Canvas Card */}
      <article className="group relative flex flex-col bg-surface-container-low rounded-3xl border-2 border-dashed border-on-surface/30 overflow-hidden transition-all duration-300 hover:border-primary/50 items-center justify-center aspect-video">
        <Link href="/create?cat=blank&t=0" className="flex flex-col items-center gap-sm text-center p-md w-full h-full justify-center">
          <span className="material-symbols-outlined text-outline text-3xl" style={{ fontWeight: 200 }}>add</span>
          <span className="font-label-sm text-label-sm text-on-surface-variant lowercase group-hover:text-primary transition-colors">start from scratch</span>
          <p className="font-body-md text-body-md text-outline-variant lowercase max-w-[200px] mt-xs">open the blank canvas editor</p>
        </Link>
      </article>
    </section>
  );
}
