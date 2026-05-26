import bosphorus from "@/assets/exp-bosphorus.jpg";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SharePost } from "@/components/SharePost";

export function Featured() {
  return (
    <section className="relative bg-ink py-24 md:py-40 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="flex items-baseline justify-between mb-16" data-reveal>
          <div>
            <span className="text-[10px] tracking-[0.4em] uppercase text-gold">
              ◆ Featured Dispatch
            </span>
            <h2 className="font-display text-5xl md:text-7xl text-bone mt-4">
              The story of the week
            </h2>
          </div>
          <Link
            to="/feed"
            className="link-underline hidden md:inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-bone/70"
          >
            All stories <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="md:col-span-7 relative group overflow-hidden" data-reveal>
            <img
              src={bosphorus}
              alt="Bosphorus at twilight"
              loading="lazy"
              className="w-full h-[60vh] object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0" style={{ background: "var(--gradient-overlay)" }} />
            <div className="absolute bottom-6 left-6 text-bone/70 text-xs uppercase tracking-[0.3em]">
              Istanbul · 12 min read
            </div>
          </div>

          <article className="md:col-span-5 space-y-6" data-reveal>
            <span className="inline-block text-[10px] tracking-[0.4em] uppercase text-crimson border-b border-crimson pb-1">
              Long Read
            </span>
            <h3 className="font-display text-4xl md:text-5xl text-bone leading-tight">
              On the Bosphorus, where Asia exhales and Europe holds its breath.
            </h3>
            <p className="text-grit leading-relaxed text-lg">
              A ferry-bound essay on the strait that has carried emperors,
              fishmongers, and rebels for sixteen centuries — and on the city
              that learned to live in two languages, two faiths, two continents
              at once.
            </p>
            <div className="flex items-center gap-6 pt-2">
              <Link
                to="/feed"
                className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-bone hover:text-crimson transition-colors"
              >
                Read essay <ArrowUpRight className="h-4 w-4" />
              </Link>
              <SharePost title="On the Bosphorus" slug="bosphorus" />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
