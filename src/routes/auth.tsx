import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { PageShell } from "@/components/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import hero from "@/assets/dest-bazaar.jpg";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup"]).optional().default("signin"),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in — Türkana" },
      { name: "description", content: "Sign in or join Türkana." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(mode === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => setIsSignup(mode === "signup"), [mode]);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }: { data: { session: { user: unknown } | null } }) => {
        if (data.session) navigate({ to: "/feed" });
      });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isSignup) {
        const redirectTo = `${window.location.origin}/feed`;
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo, data: { full_name: name } },
        });
        if (error) throw error;
        toast.success("Account created — welcome to Türkana");
        navigate({ to: "/feed" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate({ to: "/feed" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell>
      <section className="min-h-screen pt-32 pb-20 grid md:grid-cols-2">
        <div className="relative hidden md:block">
          <img
            src={hero}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent" />
          <div className="relative h-full flex items-end p-12">
            <div>
              <span className="text-[10px] tracking-[0.4em] uppercase text-gold">
                ◆ The Journal
              </span>
              <h2 className="font-display text-5xl text-bone mt-4 max-w-sm">
                Join the slow road across{" "}
                <span className="italic text-crimson">Anatolia</span>.
              </h2>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center p-8 md:p-16">
          <form onSubmit={submit} className="w-full max-w-md space-y-6">
            <div>
              <span className="text-[10px] tracking-[0.4em] uppercase text-gold">
                ◆ {isSignup ? "Create account" : "Welcome back"}
              </span>
              <h1 className="font-display text-5xl text-bone mt-3">
                {isSignup ? "Join Türkana" : "Sign in"}
              </h1>
            </div>

            {isSignup && (
              <Input label="Name" value={name} onChange={setName} type="text" />
            )}
            <Input
              label="Email"
              value={email}
              onChange={setEmail}
              type="email"
              required
            />
            <Input
              label="Password"
              value={password}
              onChange={setPassword}
              type="password"
              required
              minLength={6}
            />

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-crimson text-bone px-6 py-4 text-xs uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-colors disabled:opacity-50"
            >
              {busy ? "…" : isSignup ? "Create account" : "Sign in"}
            </button>

            <button
              type="button"
              onClick={() => setIsSignup((s) => !s)}
              className="block text-xs uppercase tracking-[0.3em] text-grit hover:text-bone link-underline"
            >
              {isSignup
                ? "Already have an account? Sign in"
                : "New here? Create an account"}
            </button>
          </form>
        </div>
      </section>
    </PageShell>
  );
}

function Input({
  label,
  value,
  onChange,
  type,
  required,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-[0.3em] text-grit mb-2">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        minLength={minLength}
        className="w-full bg-ink border border-line px-4 py-3.5 text-bone focus:outline-none focus:border-crimson"
      />
    </label>
  );
}
