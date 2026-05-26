import { Link } from "@tanstack/react-router";
import hero from "@/assets/hero-hagia.jpg";
import { ArrowDown, ArrowRight } from "lucide-react";

export function Hero() {
  return (
    <section className="relative h-[100svh] w-full overflow-hidden bg-ink">
      <div className="absolute inset-0">
        <img
          src={hero}
          alt="Hagia Sophia at twilight"
          className="kenburns h-full w-full object-cover"
          width={1920}
          height={1280}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/30 to-ink" />
        <div className="absolute inset-0" style={{ background: "var(--gradient-vignette)" }} />
      </div>

      <div className="relative z-10 h-full max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col justify-end pt-28 pb-16 md:pb-40">
        <div className="flex items-center gap-3 mb-6 md:mb-8" data-reveal>
          <span className="h-2 w-2 rounded-full bg-crimson pulse-dot" />
          <span className="text-[10px] tracking-[0.4em] uppercase text-gold">
            Issue No. 24 · Winter Edition
          </span>
        </div>

        <h1
          className="font-display text-[clamp(2.25rem,9vw,9rem)] leading-[0.95] text-bone max-w-5xl"
          data-reveal
        >
          Where two
          <span className="italic text-crimson"> continents </span>
          <br />
          whisper one story.
        </h1>

        <p
          className="mt-6 md:mt-8 max-w-xl text-base md:text-lg text-bone/75 leading-relaxed"
          data-reveal
        >
          Dispatches from the bazaars of Istanbul, the chimneys of Cappadocia,
          and the marble shores of the Aegean — slow journalism from Anatolia.
        </p>

        <div className="mt-8 md:mt-12 flex flex-wrap gap-3 md:gap-4" data-reveal>
          <Link
            to="/feed"
            className="group inline-flex items-center gap-3 bg-crimson text-bone px-6 md:px-8 py-3 md:py-4 text-xs uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-all"
          >
            Read Stories
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/destinations"
            className="link-underline inline-flex items-center px-6 md:px-8 py-3 md:py-4 text-xs uppercase tracking-[0.3em] text-bone"
          >
            Explore Destinations
          </Link>
        </div>
      </div>

      {/* Side marker — issue + scroll hint */}
      <div className="absolute left-6 lg:left-12 top-1/2 -translate-y-1/2 hidden md:flex flex-col items-center gap-6 z-10">
        <span className="text-[10px] tracking-[0.4em] uppercase text-bone/60 [writing-mode:vertical-rl] rotate-180">
          Anatolia · Vol. III
        </span>
        <div className="h-24 w-px bg-bone/20 overflow-hidden">
          <div className="h-full w-full bg-crimson scrollhint" />
        </div>
      </div>

      <div className="absolute bottom-8 right-6 lg:right-12 hidden md:flex items-center gap-3 text-bone/60 text-xs uppercase tracking-[0.3em]">
        <span>Scroll</span>
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </div>
    </section>
  );
}
