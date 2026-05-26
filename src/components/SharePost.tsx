import { useState } from "react";
import { Share2, Link as LinkIcon, Twitter, Facebook, Send, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface SharePostProps {
  postId?: string;
  title: string;
  slug?: string;
  className?: string;
  iconOnly?: boolean;
}

export function SharePost({ postId, title, slug, className, iconOnly }: SharePostProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}/post/${slug ?? postId ?? ""}`
      : "";
  const text = `${title} — Türkana`;

  const bumpCount = async () => {
    if (!postId) return;
    // best-effort, ignore failures
    try {
      const { data } = await supabase.from("posts").select("share_count").eq("id", postId).single();
      if (data) {
        await supabase
          .from("posts")
          .update({ share_count: (data.share_count ?? 0) + 1 })
          .eq("id", postId);
      }
    } catch {}
  };

  const tryNativeShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text, url });
        bumpCount();
        return;
      } catch {
        /* user cancelled — fall through to dialog */
      }
    }
    setOpen(true);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard");
      bumpCount();
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const shareTo = (target: "twitter" | "facebook" | "whatsapp") => {
    const enc = encodeURIComponent;
    const links = {
      twitter: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
      whatsapp: `https://wa.me/?text=${enc(`${text} ${url}`)}`,
    };
    window.open(links[target], "_blank", "noopener,noreferrer");
    bumpCount();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          onClick={tryNativeShare}
          className={
            className ??
            "inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-grit hover:text-crimson transition-colors"
          }
          aria-label="Share post"
        >
          <Share2 className="h-4 w-4" />
          {!iconOnly && <span>Share</span>}
        </button>
      </DialogTrigger>
      <DialogContent className="bg-card border-line text-bone max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Share this story</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-grit line-clamp-2">{title}</p>
        <div className="grid grid-cols-3 gap-3 mt-2">
          <button
            onClick={() => shareTo("twitter")}
            className="flex flex-col items-center gap-2 p-4 border border-line hover:border-crimson hover:text-crimson transition-colors"
          >
            <Twitter className="h-5 w-5" />
            <span className="text-[10px] uppercase tracking-widest">Twitter</span>
          </button>
          <button
            onClick={() => shareTo("facebook")}
            className="flex flex-col items-center gap-2 p-4 border border-line hover:border-crimson hover:text-crimson transition-colors"
          >
            <Facebook className="h-5 w-5" />
            <span className="text-[10px] uppercase tracking-widest">Facebook</span>
          </button>
          <button
            onClick={() => shareTo("whatsapp")}
            className="flex flex-col items-center gap-2 p-4 border border-line hover:border-crimson hover:text-crimson transition-colors"
          >
            <Send className="h-5 w-5" />
            <span className="text-[10px] uppercase tracking-widest">WhatsApp</span>
          </button>
        </div>
        <button
          onClick={copyLink}
          className="mt-2 flex items-center justify-between gap-3 w-full p-4 border border-line hover:border-gold hover:text-gold transition-colors"
        >
          <span className="flex items-center gap-3 truncate">
            {copied ? <Check className="h-4 w-4 text-gold" /> : <LinkIcon className="h-4 w-4" />}
            <span className="text-xs truncate">{url}</span>
          </span>
          <span className="text-[10px] uppercase tracking-widest shrink-0">
            {copied ? "Copied" : "Copy"}
          </span>
        </button>
      </DialogContent>
    </Dialog>
  );
}
