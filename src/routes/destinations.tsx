import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import cappa from "@/assets/dest-cappadocia.jpg";
import bazaar from "@/assets/dest-bazaar.jpg";
import pamu from "@/assets/dest-pamukkale.jpg";
import blue from "@/assets/dest-bluemosque.jpg";
import bosp from "@/assets/exp-bosphorus.jpg";
import dervish from "@/assets/exp-dervish.jpg";
import { ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/destinations")({
  head: () => ({
    meta: [
      { title: "Destinations — Türkana" },
      {
        name: "description",
        content:
          "Explore Anatolian destinations — Istanbul, Cappadocia, Pamukkale, Ephesus, Antalya and beyond.",
      },
      { property: "og:title", content: "Destinations — Türkana" },
    ],
  }),
  component: DestinationsPage,
});

const places = [
  { img: cappa, name: "Cappadocia", region: "Central Anatolia", desc: "Volcanic valleys, cave churches, and balloons at dawn." },
  { img: blue, name: "Sultanahmet", region: "Istanbul", desc: "The Blue Mosque, six minarets against a Bosphorus sky." },
  { img: bazaar, name: "Grand Bazaar", region: "Istanbul", desc: "Sixty alleys, four thousand shops, six centuries of trade." },
  { img: pamu, name: "Pamukkale", region: "Denizli", desc: "Cotton-white travertines stepping down to thermal pools." },
  { img: bosp, name: "Bosphorus", region: "Istanbul", desc: "The strait that knits Asia to Europe — by ferry, every twenty minutes." },
  { img: dervish, name: "Konya", region: "Central Anatolia", desc: "Rumi's resting place, and the home of the whirling Sema." },
];

function DestinationsPage() {
  return (
    <PageShell>
      <section className="pt-44 pb-20 max-w-[1400px] mx-auto px-6 lg:px-12">
        <span className="text-[10px] tracking-[0.4em] uppercase text-gold" data-reveal>
          ◆ Atlas
        </span>
        <h1 className="font-display text-6xl md:text-8xl text-bone mt-4 max-w-4xl" data-reveal>
          The road across <span className="italic text-crimson">Anatolia</span>.
        </h1>
        <p className="mt-8 max-w-2xl text-lg text-grit" data-reveal>
          A working atlas of every place we've stayed long enough to tell a
          story about. Updated each season.
        </p>
      </section>

      <section className="max-w-[1400px] mx-auto px-6 lg:px-12 pb-32">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger" data-reveal>
          {places.map((p, i) => (
            <Link
              key={p.name}
              to="/feed"
              className="group reveal relative overflow-hidden h-[60vh] block"
            >
              <img src={p.img} alt={p.name} loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1500ms] group-hover:scale-110" />
              <div className="absolute inset-0" style={{ background: "var(--gradient-overlay)" }} />
              <div className="absolute inset-0 p-7 flex flex-col justify-between">
                <span className="text-[10px] tracking-[0.4em] uppercase text-bone/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="text-[10px] tracking-[0.4em] uppercase text-gold mb-2">
                    {p.region}
                  </div>
                  <h3 className="font-display text-4xl text-bone">{p.name}</h3>
                  <p className="mt-3 text-sm text-bone/70 line-clamp-2">{p.desc}</p>
                  <div className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-bone">
                    Read stories <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
