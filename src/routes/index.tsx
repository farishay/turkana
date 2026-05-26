import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { Featured } from "@/components/sections/Featured";
import { Destinations } from "@/components/sections/Destinations";
import { Quote } from "@/components/sections/Quote";
import { Food } from "@/components/sections/Food";
import { Experience } from "@/components/sections/Experience";
import { Stats } from "@/components/sections/Stats";
import { Newsletter } from "@/components/sections/Newsletter";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Türkana — A Journal of Anatolia" },
      {
        name: "description",
        content:
          "Long-form dispatches from Istanbul, Cappadocia, Pamukkale and beyond. Slow journalism, field photography, and Turkish culture.",
      },
      { property: "og:title", content: "Türkana — A Journal of Anatolia" },
      {
        property: "og:description",
        content: "Slow journalism and field photography across Turkey.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <PageShell>
      <Hero />
      <Marquee />
      <Featured />
      <Destinations />
      <Quote />
      <Food />
      <Experience />
      <Stats />
      <Newsletter />
    </PageShell>
  );
}
