import cappa from "@/assets/dest-cappadocia.jpg";
import bazaar from "@/assets/dest-bazaar.jpg";
import pamu from "@/assets/dest-pamukkale.jpg";
import blue from "@/assets/dest-bluemosque.jpg";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

const items = [
  { img: cappa, name: "Cappadocia", region: "Central Anatolia", count: 14, accent: true },
  { img: bazaar, name: "Grand Bazaar", region: "Istanbul", count: 22 },
  { img: pamu, name: "Pamukkale", region: "Denizli", count: 8 },
  { img: blue, name: "Sultanahmet", region: "Istanbul", count: 19 },
];

export function Destinations() {
  return (
    <section className="bg-background py-24 md:py-40">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid md:grid-cols-2 gap-8 items-end mb-16" data-reveal>
          <div>
            <span className="text-[10px] tracking-[0.4em] uppercase text-gold">
              ◆ Destinations
            </span>
            <h2 className="font-display text-5xl md:text-7xl text-bone mt-4 leading-[0.95]">
              Seven regions,
              <br />
              <span className="italic text-crimson">one ancient road.</span>
            </h2>
          </div>
          <p className="text-grit text-lg leading-relaxed md:pl-12">
            From the labyrinth of the Spice Bazaar to the lunar valleys of
            Göreme — every dispatch is a slow walk through a place worth
            staying with.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 stagger" data-reveal>
          {items.map((d, i) => (
            <Link
              key={d.name}
              to="/destinations"
              className={`group relative overflow-hidden block reveal ${
                i === 0 ? "md:col-span-7 md:row-span-2 h-[60vh] md:h-[70vh]" : "md:col-span-5 h-[35vh]"
              }`}
            >
              <img
                src={d.img}
                alt={d.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0" style={{ background: "var(--gradient-overlay)" }} />
              <div className="absolute inset-0 p-8 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] tracking-[0.4em] uppercase text-bone/70">
                    {String(i + 1).padStart(2, "0")} / 04
                  </span>
                  <span className="text-[10px] tracking-[0.4em] uppercase text-bone/70">
                    {d.count} stories
                  </span>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.4em] uppercase text-gold mb-2">
                    {d.region}
                  </div>
                  <h3 className={`font-display text-bone ${d.accent ? "text-6xl md:text-8xl" : "text-4xl"}`}>
                    {d.name}
                  </h3>
                  <div className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-bone opacity-0 group-hover:opacity-100 transition-opacity">
                    Discover <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
