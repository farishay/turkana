import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { FollowButton } from "@/components/social/FollowButton";
import { MessageCircle, Grid3X3 } from "lucide-react";
interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
}
interface PostLite {
  id: string;
  title: string;
  slug: string;
  cover_image: string | null;
  created_at: string;
}
export const Route = createFileRoute("/u/$username")({
  head: ({ params }: { params: { username: string } }) => ({
    meta: [
      { title: `@${params.username} — Türkana` },
      {
        name: "description",
        content: `${params.username}'s dispatches on Türkana.`,
      },
    ],
  }),
  component: ProfilePage,
});
function ProfilePage() {
  const { username } = Route.useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<PostLite[]>([]);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [currentUserId, setCurrentUserId] = useState<string>();
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    const { data: prof } = await supabase
      .from("profiles")
      .select("id, username, full_name, avatar_url, bio")
      .eq("username", username)
      .maybeSingle();
    if (!prof) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setProfile(prof);
    const [{ data: ps }, { count: fc }, { count: fg }] = await Promise.all([
      supabase
        .from("posts")
        .select("id, title, slug, cover_image, created_at")
        .eq("author_id", prof.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("follows")
        .select("*", { count: "exact", head: true })
        .eq("following_id", prof.id),
      supabase
        .from("follows")
        .select("*", { count: "exact", head: true })
        .eq("follower_id", prof.id),
    ]);
    setPosts(ps ?? []);
    setFollowers(fc ?? 0);
    setFollowing(fg ?? 0);
    setLoading(false);
  };
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(
        ({ data }: { data: { session: { user: { id: string } } | null } }) =>
          setCurrentUserId(data.session?.user?.id ?? undefined),
      );
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);
  if (loading) {
    return (
      <PageShell>
        <div className="pt-44 text-center text-grit">Loading profile…</div>
      </PageShell>
    );
  }
  if (!profile) {
    return (
      <PageShell>
        <div className="pt-44 max-w-md mx-auto text-center px-6">
          <h1 className="font-display text-5xl text-bone">@{username}</h1>
          <p className="text-grit mt-4">No profile found with that handle.</p>
          <Link
            to="/feed"
            className="inline-block mt-8 text-xs uppercase tracking-[0.3em] text-crimson hover:text-gold"
          >
            ← Back to feed
          </Link>
        </div>
      </PageShell>
    );
  }
  return (
    <PageShell>
      <section className="pt-40 pb-12 max-w-4xl mx-auto px-6">
        <div
          className="flex flex-col sm:flex-row items-center sm:items-start gap-8"
          data-reveal
        >
          <div className="p-0.75 rounded-full bg-linear-to-tr from-crimson via-gold to-crimson">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.username ?? ""}
                className="h-32 w-32 sm:h-40 sm:w-40 rounded-full object-cover border-2 border-ink"
              />
            ) : (
              <div className="h-32 w-32 sm:h-40 sm:w-40 rounded-full bg-ink border-2 border-line" />
            )}
          </div>
          <div className="flex-1 text-center sm:text-left space-y-4">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4">
              <h1 className="font-display text-4xl text-bone">
                {profile.full_name || profile.username}
              </h1>
              <FollowButton
                targetUserId={profile.id}
                currentUserId={currentUserId}
                onChange={load}
                size="md"
              />
              {currentUserId && currentUserId !== profile.id && (
                <button
                  onClick={() =>
                    navigate({ to: "/messages", search: { to: profile.id } })
                  }
                  className="inline-flex items-center gap-1.5 border border-line text-bone px-4 py-2 text-[10px] uppercase tracking-[0.25em] hover:border-gold hover:text-gold transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <MessageCircle className="h-3 w-3" /> Message
                </button>
              )}
            </div>
            <p className="text-sm text-grit uppercase tracking-[0.3em]">
              @{profile.username}
            </p>
            <div className="flex items-center justify-center sm:justify-start gap-8 text-bone">
              <span>
                <strong className="font-display text-2xl">
                  {posts.length}
                </strong>{" "}
                <span className="text-grit text-xs uppercase tracking-[0.2em]">
                  posts
                </span>
              </span>
              <span>
                <strong className="font-display text-2xl">{followers}</strong>{" "}
                <span className="text-grit text-xs uppercase tracking-[0.2em]">
                  followers
                </span>
              </span>
              <span>
                <strong className="font-display text-2xl">{following}</strong>{" "}
                <span className="text-grit text-xs uppercase tracking-[0.2em]">
                  following
                </span>
              </span>
            </div>
            {profile.bio && (
              <p className="text-bone/80 max-w-prose">{profile.bio}</p>
            )}
          </div>
        </div>
        <div className="mt-16 border-t border-line pt-8">
          <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-bone mb-6">
            <Grid3X3 className="h-4 w-4" /> Posts
          </div>
          {posts.length === 0 ? (
            <p className="text-center text-grit py-20">No dispatches yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-2">
              {posts.map((p) => (
                <div
                  key={p.id}
                  className="relative aspect-square overflow-hidden bg-card group cursor-pointer"
                  data-reveal
                >
                  {p.cover_image ? (
                    <img
                      src={p.cover_image}
                      alt={p.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center p-4 text-center text-bone bg-linear-to-br from-crimson/20 to-ink">
                      <span className="font-display text-sm">{p.title}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-colors duration-300 flex items-end p-3">
                    <p className="text-bone text-xs opacity-0 group-hover:opacity-100 transition-opacity line-clamp-2 font-display">
                      {p.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
