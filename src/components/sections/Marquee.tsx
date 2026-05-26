const words = [
  "Istanbul",
  "★",
  "Cappadocia",
  "★",
  "Pamukkale",
  "★",
  "Ephesus",
  "★",
  "Antalya",
  "★",
  "Bodrum",
  "★",
  "Konya",
  "★",
  "Trabzon",
  "★",
];

export function Marquee() {
  const items = [...words, ...words];
  return (
     <section className="py-4 md:py-5 border-y border-line bg-ink overflow-hidden">
      <div className="flex marquee-track whitespace-nowrap">
        {items.map((w, i) => (
          <span
            key={i}
             className={`mx-5 md:mx-7 font-display text-xl md:text-2xl tracking-wide transition-colors duration-500 hover:text-crimson ${
              w === "★" ? "text-crimson" : "text-bone/40"
            }`}
          >
            {w}
          </span>
        ))}
      </div>
    </section>
  );
}
