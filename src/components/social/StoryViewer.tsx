import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { StoryGroup } from "./StoriesBar";
import { toast } from "sonner";
const DURATION = 5000;
export function StoryViewer({
  groups,
  startIndex,
  currentUserId,
  onClose,
  onDeleted,
}: {
  groups: StoryGroup[];
  startIndex: number;
  currentUserId?: string;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [groupIdx, setGroupIdx] = useState(startIndex);
  const [storyIdx, setStoryIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const group = groups[groupIdx];
  const story = group?.stories[storyIdx];
  useEffect(() => {
    setProgress(0);
    if (!story) return;
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / DURATION) * 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(interval);
        advance();
      }
    }, 50);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupIdx, storyIdx]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") advance();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  });
  const advance = () => {
    if (!group) return;
    if (storyIdx < group.stories.length - 1) {
      setStoryIdx((i) => i + 1);
    } else if (groupIdx < groups.length - 1) {
      setGroupIdx((i) => i + 1);
      setStoryIdx(0);
    } else {
      onClose();
    }
  };
  const back = () => {
    if (storyIdx > 0) setStoryIdx((i) => i - 1);
    else if (groupIdx > 0) {
      const prev = groups[groupIdx - 1];
      setGroupIdx((i) => i - 1);
      setStoryIdx(prev.stories.length - 1);
    }
  };
  const deleteStory = async () => {
    if (!story || !currentUserId || story.user_id !== currentUserId) return;
    if (!confirm("Delete this story?")) return;
    const { error } = await supabase
      .from("stories")
      .delete()
      .eq("id", story.id);
    if (error) return toast.error(error.message);
    toast.success("Story deleted");
    onDeleted();
    onClose();
  };
  if (!group || !story) return null;
  return (
    <div className="fixed inset-0 z-100 bg-black/95 backdrop-blur-md flex items-center justify-center animate-fade-in">
      <button
        onClick={back}
        className="hidden md:flex absolute left-8 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 items-center justify-center text-bone hover:bg-white/20 hover:scale-110 transition-all"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={advance}
        className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/10 items-center justify-center text-bone hover:bg-white/20 hover:scale-110 transition-all"
      >
        <ChevronRight className="h-6 w-6" />
      </button>
      <button
        onClick={onClose}
        className="absolute top-6 right-6 h-10 w-10 rounded-full bg-white/10 flex items-center justify-center text-bone hover:bg-white/20 hover:scale-110 transition-all z-10"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="relative w-full max-w-105 h-full md:h-[90vh] md:rounded-xl overflow-hidden bg-ink animate-scale-in">
        <div className="absolute top-0 left-0 right-0 z-10 p-3 space-y-3">
          <div className="flex gap-1">
            {group.stories.map((_, i) => (
              <div
                key={i}
                className="flex-1 h-0.5 bg-white/30 overflow-hidden rounded-full"
              >
                <div
                  className="h-full bg-bone transition-all"
                  style={{
                    width: `${i < storyIdx ? 100 : i === storyIdx ? progress : 0}%`,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3">
            {group.avatar ? (
              <img
                src={group.avatar}
                alt=""
                className="h-9 w-9 rounded-full object-cover border border-bone/40"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-crimson/30" />
            )}
            <div className="flex-1">
              <p className="text-bone text-sm font-medium">
                {group.fullName || group.username}
              </p>
              <p className="text-bone/60 text-[10px] uppercase tracking-[0.2em]">
                {new Date(story.created_at).toLocaleTimeString("en", {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
            </div>
            {story.user_id === currentUserId && (
              <button
                onClick={deleteStory}
                className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center text-bone hover:bg-crimson hover:scale-110 transition-all"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        <img
          src={story.image_url}
          alt=""
          className="h-full w-full object-cover"
        />
        {story.caption && (
          <div className="absolute inset-x-0 bottom-0 p-6 pb-10 bg-linear-to-t from-black/90 via-black/40 to-transparent">
            <p className="text-bone text-base leading-relaxed">
              {story.caption}
            </p>
          </div>
        )}
        {/* Mobile tap zones */}
        <button
          onClick={back}
          className="md:hidden absolute inset-y-0 left-0 w-1/3"
          aria-label="Previous"
        />
        <button
          onClick={advance}
          className="md:hidden absolute inset-y-0 right-0 w-1/3"
          aria-label="Next"
        />
      </div>
    </div>
  );
}
