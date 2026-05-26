import baklava from "@/assets/food-baklava.jpg";
import tea from "@/assets/food-tea.jpg";
import kebab from "@/assets/food-kebab.jpg";

const dishes = [
  { img: baklava, name: "Baklava", origin: "Gaziantep", note: "Forty leaves of phyllo, pistachio and patience." },
  { img: kebab, name: "Adana Kebabı", origin: "Adana", note: "Hand-minced lamb, sumac onions, charcoal." },
  { img: tea, name: "Çay", origin: "Rize", note: "Brewed twice, served in tulip glass, never refused." },
];

export function Food() {
  return (
    <section className="bg-ink py-24 md:py-40 noise">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative">
        <div className="text-center mb-20" data-reveal>
          <span className="text-[10px] tracking-[0.4em] uppercase text-gold">
            ◆ The Kitchen
          </span>
          <h2 className="font-display text-5xl md:text-7xl text-bone mt-4 max-w-3xl mx-auto">
            A cuisine measured
            <span className="italic text-crimson"> in centuries</span>.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 md:gap-10 stagger" data-reveal>
          {dishes.map((d, i) => (
            <article key={d.name} className="reveal group">
              <div className="relative overflow-hidden h-[60vh]">
                <img
                  src={d.img}
                  alt={d.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1500ms] group-hover:scale-110"
                />
                <div className="absolute top-4 left-4 h-10 w-10 border border-bone/30 flex items-center justify-center text-bone text-xs">
                  {String(i + 1).padStart(2, "0")}
                </div>
              </div>
              <div className="pt-6 space-y-2">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-3xl text-bone">{d.name}</h3>
                  <span className="text-[10px] tracking-[0.3em] uppercase text-grit">
                    {d.origin}
                  </span>
                </div>
                <p className="text-grit leading-relaxed">{d.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
