import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import hero from "@/assets/exp-bosphorus.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Türkana" },
      {
        name: "description",
        content: "Behind Türkana — a slow-journalism journal of Anatolia.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PageShell>
      <section className="relative h-[70vh] overflow-hidden">
        <img
          src={hero}
          alt="Bosphorus skyline"
          className="kenburns absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-ink/40 to-ink" />
        <div className="relative h-full max-w-350 mx-auto px-6 lg:px-12 flex items-end pb-20">
          <div>
            <span
              className="text-[10px] tracking-[0.4em] uppercase text-gold"
              data-reveal
            >
              ◆ About the Journal
            </span>
            <h1
              className="font-display text-6xl md:text-8xl text-bone mt-4 max-w-3xl"
              data-reveal
            >
              A field office,{" "}
              <span className="italic text-crimson">not a magazine.</span>
            </h1>
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 lg:px-12 py-32 space-y-8 text-lg leading-relaxed text-bone/85">
        <p data-reveal>
          Türkana began in 2014 as a notebook in the back of a Volkswagen
          Caravelle parked outside the Sirkeci train station. Twelve years later
          it is a quarterly publication, a podcast, and a slow-travel community
          of 14,000 readers who care about Anatolia the way a gardener cares
          about a single tree.
        </p>
        <p data-reveal>
          We publish long. We publish slow. We do not rank cities. We do not do
          top-tens. We sit in çay houses for hours and write down what we heard.
        </p>
        <p data-reveal className="font-display text-3xl italic text-crimson">
          "Yavaş yavaş — slowly, slowly."
        </p>
        <p data-reveal>That is the only editorial rule. Welcome.</p>
      </section>
    </PageShell>
  );
}
