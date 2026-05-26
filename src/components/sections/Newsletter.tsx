import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Please enter a valid email");
      return;
    }
    toast.success("Welcome to Türkana — check your inbox.");
    setEmail("");
  };

  return (
    <section className="bg-background py-24 md:py-32">
      <div className="max-w-4xl mx-auto px-6 lg:px-12 text-center" data-reveal>
        <span className="text-[10px] tracking-[0.4em] uppercase text-gold">
          ◆ The Dispatch
        </span>
        <h2 className="font-display text-5xl md:text-6xl text-bone mt-4">
          One letter, every Sunday.
        </h2>
        <p className="mt-6 text-grit text-lg max-w-xl mx-auto">
          A field report from the road — recipes, ruins, recommendations.
          No spam, ever. Unsubscribe with a tap.
        </p>
        <form onSubmit={submit} className="mt-12 flex max-w-lg mx-auto border border-line bg-ink">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="flex-1 bg-transparent px-6 py-5 text-bone placeholder:text-grit/60 focus:outline-none"
            required
          />
          <button
            type="submit"
            className="bg-crimson text-bone px-8 flex items-center gap-3 text-xs uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-colors"
          >
            Subscribe <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
