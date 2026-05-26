import { useAutoReveal, useParallax } from "@/hooks/use-reveal";
import { SiteNav } from "./SiteNav";
import { SiteFooter } from "./SiteFooter";
import { Toaster } from "@/components/ui/sonner";

export function PageShell({ children }: { children: React.ReactNode }) {
  useAutoReveal();
  useParallax();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <main className="pt-18">{children}</main>
      <SiteFooter />
      <Toaster />
    </div>
  );
}
