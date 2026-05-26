import dervish from "@/assets/exp-dervish.jpg";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

export function Experience() {
  return (
    <section className="relative h-[90vh] overflow-hidden bg-ink">
      <div className="absolute inset-0">
        <img
          src={dervish}
          alt="Whirling dervishes"
          loading="lazy"
          className="h-full w-full object-cover opacity-70"
          data-parallax="0.15"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" />
      </div>

      <div className="relative z-10 h-full max-w-[1400px] mx-auto px-6 lg:px-12 flex items-center">
        <div className="max-w-2xl space-y-8">
          <span className="text-[10px] tracking-[0.4em] uppercase text-gold" data-reveal>
            ◆ Experience
          </span>
          <h2 className="font-display text-5xl md:text-7xl text-bone leading-[1]" data-reveal>
            The Sema —
            <br />
            <span className="italic text-crimson">a turn toward the divine.</span>
          </h2>
          <p className="text-lg text-bone/75 leading-relaxed" data-reveal>
            Konya's whirling dervishes have been spinning the same prayer for
            750 years. We sat in the back row for three nights to learn why.
          </p>
          <Link
            to="/feed"
            data-reveal
            className="inline-flex items-center gap-3 bg-bone text-ink px-8 py-4 text-xs uppercase tracking-[0.3em] hover:bg-crimson hover:text-bone transition-colors"
          >
            Read the dispatch <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
