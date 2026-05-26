import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Instagram, Twitter, Youtube } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-ink border-t border-line">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-20">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2 space-y-6">
            <Logo />
            <p className="text-grit max-w-sm leading-relaxed">
              A journal of Anatolia — its cities, kitchens, ruins and rituals,
              told through long-form stories and field photography.
            </p>
            <div className="flex gap-4">
              {[
                { Icon: Instagram, label: "Instagram" },
                { Icon: Twitter, label: "Twitter" },
                { Icon: Youtube, label: "YouTube" },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="h-10 w-10 border border-line flex items-center justify-center text-grit hover:text-crimson hover:border-crimson transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.3em] text-grit mb-5">
              Explore
            </h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/destinations" className="link-underline">Destinations</Link></li>
              <li><Link to="/feed" className="link-underline">Stories</Link></li>
              <li><Link to="/about" className="link-underline">About</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.3em] text-grit mb-5">
              Account
            </h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/auth" className="link-underline">Sign in</Link></li>
              <li><Link to="/auth" search={{ mode: "signup" }} className="link-underline">Join</Link></li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-line flex flex-col md:flex-row justify-between gap-4 text-xs text-grit uppercase tracking-widest">
          <span>© {new Date().getFullYear()} Türkana Journal</span>
          <span>Istanbul · Cappadocia · Ephesus</span>
        </div>
      </div>
    </footer>
  );
}
