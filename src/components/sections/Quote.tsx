export function Quote() {
  return (
    <section className="bg-background py-32 md:py-48">
      <div className="max-w-5xl mx-auto px-6 lg:px-12 text-center" data-reveal>
        <span className="font-display text-7xl text-crimson leading-none">"</span>
        <blockquote className="font-display text-3xl md:text-5xl text-bone leading-[1.2] -mt-6 italic">
          If one had but a single glance to give the world, one should gaze on
          Istanbul.
        </blockquote>
        <cite className="block mt-10 text-[10px] tracking-[0.4em] uppercase text-grit not-italic">
          — Alphonse de Lamartine · 1835
        </cite>
      </div>
    </section>
  );
}
