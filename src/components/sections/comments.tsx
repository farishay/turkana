import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Send, Trash2 } from "lucide-react";

interface CommentRow {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles?: { username?: string | null; full_name?: string | null } | null;
}

export function Comments({
  postId,
  postTitle,
  open,
  onOpenChange,
  currentUserId,
}: {
  postId: string;
  postTitle: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  currentUserId?: string;
}) {
  const [items, setItems] = useState<CommentRow[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("comments")
      .select("id, content, created_at, user_id")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });
    if (error) toast.error(error.message);
    const rows = (data ?? []) as CommentRow[];
    const ids = Array.from(new Set(rows.map((r) => r.user_id)));
    if (ids.length) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("id, username, full_name")
        .in("id", ids);
      const map = new Map((profs ?? []).map((p: any) => [p.id, p]));
      rows.forEach(
        (r) =>
          (r.profiles =
            (map.get(r.user_id) as
              | { id?: string; username?: string | null; full_name?: string | null }
              | undefined) ?? null),
      );
    }
    setItems(rows);
    setLoading(false);
  };

  useEffect(() => {
    if (!open) return;
    load();
    const ch = supabase
      .channel(`comments-${postId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "comments", filter: `post_id=eq.${postId}` },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, postId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId) {
      toast.error("Sign in to comment");
      return;
    }
    if (!text.trim()) return;
    setSending(true);
    const { error } = await supabase
      .from("comments")
      .insert({ post_id: postId, user_id: currentUserId, content: text.trim() });
    setSending(false);
    if (error) toast.error(error.message);
    else setText("");
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("comments").delete().eq("id", id);
    if (error) toast.error(error.message);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-line text-bone max-w-lg max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Comments</DialogTitle>
          <DialogDescription className="text-grit line-clamp-1">{postTitle}</DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto space-y-3 py-2 pr-1">
          {loading ? (
            <p className="text-grit text-sm text-center py-8">Loading…</p>
          ) : items.length === 0 ? (
            <p className="text-grit text-sm text-center py-8">Be the first to comment.</p>
          ) : (
            items.map((c) => (
              <div
                key={c.id}
                className="border border-line p-3 animate-in fade-in slide-in-from-bottom-2 duration-300"
              >
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-grit mb-1">
                  <span>{c.profiles?.full_name || c.profiles?.username || "Anonymous"}</span>
                  <span className="flex items-center gap-2">
                    {new Date(c.created_at).toLocaleDateString()}
                    {currentUserId === c.user_id && (
                      <button
                        onClick={() => remove(c.id)}
                        className="hover:text-crimson transition-colors"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                </div>
                <p className="text-sm text-bone whitespace-pre-wrap">{c.content}</p>
              </div>
            ))
          )}
        </div>
        <form onSubmit={submit} className="flex gap-2 pt-3 border-t border-line">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={currentUserId ? "Write a comment…" : "Sign in to comment"}
            disabled={!currentUserId || sending}
            className="flex-1 bg-ink border border-line px-3 py-2 text-sm text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!currentUserId || sending || !text.trim()}
            className="bg-crimson text-bone px-4 py-2 text-xs uppercase tracking-[0.2em] hover:bg-bone hover:text-ink transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
