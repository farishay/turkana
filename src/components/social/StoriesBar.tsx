import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus } from "lucide-react";
import { StoryComposer } from "./StoryComposer";
import { StoryViewer } from "./StoryViewer";
export interface Story {
  id: string;
  user_id: string;
  image_url: string;
  caption: string | null;
  created_at: string;
  expires_at: string;
}
export interface StoryGroup {
  userId: string;
  username: string;
  fullName: string | null;
  avatar: string | null;
  stories: Story[];
}
interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
}
export function StoriesBar({ currentUserId }: { currentUserId?: string }) {
  const [groups, setGroups] = useState<StoryGroup[]>([]);
  const [composeOpen, setComposeOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const fetchStories = async () => {
    const { data: stories } = (await supabase
      .from("stories")
      .select("*")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: true })) as { data: Story[] | null };
    if (!stories?.length) return setGroups([]);
    const userIds = Array.from(new Set(stories.map((s: Story) => s.user_id)));
    const { data: profs } = (await supabase
      .from("profiles")
      .select("id, username, full_name, avatar_url")
      .in("id", userIds)) as { data: Profile[] | null };
    const pMap = new Map((profs ?? []).map((p: Profile) => [p.id, p]));
    const grouped = new Map<string, StoryGroup>();
    for (const s of stories) {
      const p = pMap.get(s.user_id);
      const existing = grouped.get(s.user_id);
      if (existing) {
        existing.stories.push(s);
      } else {
        grouped.set(s.user_id, {
          userId: s.user_id,
          username: p?.username ?? "user",
          fullName: p?.full_name ?? null,
          avatar: p?.avatar_url ?? null,
          stories: [s],
        });
      }
    }
    // current user first
    const arr = Array.from(grouped.values());
    arr.sort((a, b) =>
      a.userId === currentUserId ? -1 : b.userId === currentUserId ? 1 : 0,
    );
    setGroups(arr);
  };
  useEffect(() => {
    fetchStories();
    const ch = supabase
      .channel("stories-feed")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "stories" },
        fetchStories,
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);
  return (
    <>
      <div className="border-y border-line bg-card/50 backdrop-blur-sm overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-4 px-4 py-5 min-w-max">
          {currentUserId && (
            <button
              onClick={() => setComposeOpen(true)}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="relative h-16 w-16 rounded-full bg-ink border-2 border-dashed border-line flex items-center justify-center group-hover:border-crimson transition-all duration-300 group-hover:scale-105">
                <Plus className="h-6 w-6 text-grit group-hover:text-crimson transition-colors" />
              </div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-grit">
                Your story
              </span>
            </button>
          )}
          {groups.map((g, i) => (
            <button
              key={g.userId}
              onClick={() => setViewerIndex(i)}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="p-0.5 rounded-full bg-linear-to-tr from-crimson via-gold to-crimson group-hover:scale-110 transition-transform duration-300">
                <div className="h-16 w-16 rounded-full bg-ink p-0.5">
                  {g.avatar ? (
                    <img
                      src={g.avatar}
                      alt={g.username}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full rounded-full bg-crimson/20" />
                  )}
                </div>
              </div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-bone max-w-18 truncate">
                {g.userId === currentUserId ? "You" : g.username}
              </span>
            </button>
          ))}
          {!groups.length && !currentUserId && (
            <p className="text-xs text-grit uppercase tracking-[0.3em] py-4">
              No active stories
            </p>
          )}
        </div>
      </div>
      {currentUserId && (
        <StoryComposer
          userId={currentUserId}
          open={composeOpen}
          onOpenChange={setComposeOpen}
          onSaved={fetchStories}
        />
      )}
      {viewerIndex !== null && (
        <StoryViewer
          groups={groups}
          startIndex={viewerIndex}
          currentUserId={currentUserId}
          onClose={() => setViewerIndex(null)}
          onDeleted={fetchStories}
        />
      )}
    </>
  );
}
