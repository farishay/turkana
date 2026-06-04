import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export function StoryComposer({
  userId,
  open,
  onOpenChange,
  onSaved,
}: {
  userId: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSaved: () => void;
}) {
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return toast.error("Image URL required");
    setSaving(true);
    const { error } = await supabase
      .from("stories")
      .insert({
        user_id: userId,
        image_url: imageUrl.trim(),
        caption: caption.trim() || null,
      });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Story posted — lives 24 hours");
    setImageUrl("");
    setCaption("");
    onSaved();
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-line text-bone max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Post a story
          </DialogTitle>
          <DialogDescription className="text-grit">
            Auto-expires in 24 hours.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Image URL (https://…)"
            required
            className="w-full bg-ink border border-line px-3 py-2.5 text-sm placeholder:text-grit/60 focus:outline-none focus:border-crimson"
          />
          {imageUrl && (
            <div className="relative aspect-9/16 max-h-72 mx-auto bg-ink border border-line overflow-hidden">
              <img
                src={imageUrl}
                alt="preview"
                className="h-full w-full object-cover"
              />
              {caption && (
                <div className="absolute inset-x-0 bottom-0 p-3 bg-linear-to-t from-black/80 to-transparent">
                  <p className="text-bone text-sm">{caption}</p>
                </div>
              )}
            </div>
          )}
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Short caption (optional)"
            maxLength={120}
            className="w-full bg-ink border border-line px-3 py-2.5 text-sm placeholder:text-grit/60 focus:outline-none focus:border-crimson"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-crimson text-bone px-4 py-3 text-xs uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:opacity-50"
          >
            {saving ? "Posting…" : "Share story"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
