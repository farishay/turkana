import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { supabase } from "@/integrations/supabase/client";

const links = [
  { to: "/", label: "Home" },
  { to: "/destinations", label: "Destinations" },
  { to: "/feed", label: "Feed" },
  { to: "/messages", label: "Messages" },
  { to: "/about", label: "About" },
] as const;

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }: { data: { session: { user: unknown } | null } }) =>
        setSignedIn(!!data.session),
      );
    const { data: sub } = supabase.auth.onAuthStateChange(
      (_e: unknown, session: unknown) => setSignedIn(!!session),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-ink/85 backdrop-blur-xl border-b border-line/60 py-3"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-350 mx-auto px-6 lg:px-12 flex items-center justify-between">
        <Link to="/" aria-label="Türkana home">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="link-underline text-xs uppercase tracking-[0.25em] text-bone/80 hover:text-bone transition-colors"
              activeProps={{ className: "text-crimson" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {signedIn ? (
            <Link
              to="/feed"
              className="text-xs uppercase tracking-[0.25em] px-5 py-3 bg-crimson text-bone hover:bg-crimson/90 transition-colors"
            >
              My Feed
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="link-underline text-xs uppercase tracking-[0.25em] text-bone/80 hover:text-bone"
              >
                Sign in
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="text-xs uppercase tracking-[0.25em] px-5 py-3 bg-crimson text-bone hover:bg-crimson/90 transition-colors"
              >
                Join
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-bone p-2"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-ink border-t border-line mt-3 px-6 py-8 space-y-6">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block text-xl font-display text-bone hover:text-crimson"
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/auth"
            onClick={() => setOpen(false)}
            className="block text-xs uppercase tracking-[0.25em] px-5 py-3 bg-crimson text-bone text-center"
          >
            {signedIn ? "My Feed" : "Sign in / Join"}
          </Link>
        </div>
      )}
    </header>
  );
}
