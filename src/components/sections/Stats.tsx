const stats = [
  { n: "81", l: "Provinces traveled" },
  { n: "240+", l: "Long-form essays" },
  { n: "12yr", l: "On the road" },
  { n: "1.4M", l: "Monthly readers" },
];

export function Stats() {
  return (
    <section className="bg-ink py-20 border-y border-line">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 grid grid-cols-2 md:grid-cols-4 gap-12 stagger" data-reveal>
        {stats.map((s) => (
          <div key={s.l} className="reveal">
            <div className="font-display text-5xl md:text-6xl text-crimson">{s.n}</div>
            <div className="mt-3 text-[10px] tracking-[0.3em] uppercase text-grit">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
