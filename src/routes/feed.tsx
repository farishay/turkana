import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { SharePost } from "@/components/SharePost";
import { Comments } from "@/components/Comments";
import { StoriesBar } from "@/components/social/StoriesBar";
import { FollowButton } from "@/components/social/FollowButton";
import {
  Heart,
  MessageCircle,
  Plus,
  LogOut,
  Eye,
  Trash2,
  User as UserIcon,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";

interface Post {
  id: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  category: string | null;
  slug: string;
  share_count: number;
  view_count: number;
  created_at: string;
  author_id: string;
  profiles?: {
    username: string | null;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
  likes?: { count: number }[];
  comments?: { count: number }[];
}

export const Route = createFileRoute("/feed")({
  head: () => ({
    meta: [
      { title: "Feed — Türkana" },
      {
        name: "description",
        content: "Dispatches and stories from the Türkana community.",
      },
    ],
  }),
  component: FeedPage,
});

function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(
        ({
          data,
        }: {
          data: { session: { user: { id: string; email?: string } } | null };
        }) => {
          setUser(data.session?.user ?? null);
        },
      );
    const { data: sub } = supabase.auth.onAuthStateChange(
      (
        _e: unknown,
        session: { user: { id: string; email?: string } } | null,
      ) => {
        setUser(session?.user ?? null);
      },
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from("posts")
      .select(
        "*, profiles!posts_author_id_fkey_profiles(username, full_name, avatar_url), likes!likes_post_id_fkey(count), comments!comments_post_id_fkey(count)",
      )
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error("Fetch posts error:", error);
      toast.error(error.message);
    }
    console.log("Posts fetched:", data?.length);
    setPosts((data as unknown as Post[]) ?? []);

    setLoading(false);
  };
  const fetchLikes = async (uid: string) => {
    const { data } = await supabase
      .from("likes")
      .select("post_id")
      .eq("user_id", uid);
    setLikedIds(
      new Set((data ?? []).map((l: { post_id: string }) => l.post_id)),
    );
  };

  useEffect(() => {
    fetchPosts();
    if (user) fetchLikes(user.id);
    const channel = supabase
      .channel("feed-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        () => fetchPosts(),
      )

      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);
  // Optimistic like - doesn't refetch entire feed (post isolation)
  const toggleLike = async (post: Post) => {
    if (!user) {
      toast.error("Sign in to like posts");
      return;
    }
    const liked = likedIds.has(post.id);
    // optimistic
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (liked) next.delete(post.id);
      else next.add(post.id);
      return next;
    });
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              likes: [
                {
                  count: Math.max(
                    0,
                    (p.likes?.[0]?.count ?? 0) + (liked ? -1 : 1),
                  ),
                },
              ],
            }
          : p,
      ),
    );
    if (liked) {
      await supabase
        .from("likes")
        .delete()
        .eq("user_id", user.id)
        .eq("post_id", post.id);
    } else {
      await supabase
        .from("likes")
        .insert({ user_id: user.id, post_id: post.id });
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
  };

  const removePost = async (post: Post) => {
    if (!user || user.id !== post.author_id) return;
    if (!confirm("Delete this story permanently?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", post.id);
    if (error) return toast.error(error.message);
    toast.success("Story deleted");
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
  };

  return (
    <PageShell>
      <section className="pt-32 pb-6 max-w-117.5 mx-auto px-4">
        <div className="flex items-center justify-between mb-6" data-reveal>
          <h1 className="font-display text-3xl text-bone">
            Feed<span className="italic text-crimson">.</span>
          </h1>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <button
                  onClick={() => setShowCompose((s) => !s)}
                  className="inline-flex items-center gap-1.5 bg-crimson text-bone px-3 py-2 text-[10px] uppercase tracking-[0.25em] hover:bg-bone hover:text-ink transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" /> Post
                </button>
                <Link
                  to="/messages"
                  className="inline-flex items-center border border-line text-bone p-2 hover:border-gold hover:text-gold transition-all duration-300 hover:scale-105 active:scale-95"
                  aria-label="Messages"
                >
                  <MessageSquare className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => setProfileOpen(true)}
                  className="inline-flex items-center border border-line text-bone p-2 hover:border-gold hover:text-gold transition-all duration-300 hover:scale-105 active:scale-95"
                  aria-label="Profile"
                >
                  <UserIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={signOut}
                  className="inline-flex items-center border border-line text-bone p-2 hover:border-crimson hover:text-crimson transition-all duration-300 hover:scale-105 active:scale-95"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 bg-crimson text-bone px-4 py-2 text-[10px] uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-all duration-300 hover:scale-105 active:scale-95"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>

        <StoriesBar currentUserId={user?.id} />
      </section>

      {showCompose && user && (
        <ComposePost
          userId={user.id}
          onClose={() => setShowCompose(false)}
          onSaved={() => {
            setShowCompose(false);
            fetchPosts();
          }}
        />
      )}

      <section className="max-w-117.5 mx-auto px-0 sm:px-4 pb-32">
        {loading ? (
          <p className="text-grit text-center py-20">Loading dispatches…</p>
        ) : posts.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-6">
            {posts.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                liked={likedIds.has(p.id)}
                onLike={() => toggleLike(p)}
                currentUserId={user?.id}
                onDelete={() => removePost(p)}
              />
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-32 border border-line mx-4" data-reveal>
      <h2 className="font-display text-3xl text-bone">No stories yet.</h2>
      <p className="mt-4 text-grit">Sign in and publish the first dispatch.</p>
    </div>
  );
}

function PostCard({
  post,
  liked,
  onLike,
  currentUserId,
  onDelete,
}: {
  post: Post;
  liked: boolean;
  onLike: () => void;
  currentUserId?: string;
  onDelete: () => void;
}) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [views, setViews] = useState(post.view_count ?? 0);
  const [viewed, setViewed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const author =
    post.profiles?.full_name || post.profiles?.username || "Anonymous";
  const username = post.profiles?.username ?? "";
  const avatar = post.profiles?.avatar_url ?? null;
  const likeCount = post.likes?.[0]?.count ?? 0;
  const commentCount = post.comments?.[0]?.count ?? 0;
  const isOwner = !!currentUserId && currentUserId === post.author_id;
  const fullBody = (post.excerpt ? post.excerpt + "\n\n" : "") + post.content;
  const isLong = fullBody.length > 180;
  const visibleBody =
    expanded || !isLong ? fullBody : fullBody.slice(0, 180).trimEnd() + "…";

  const bumpView = async () => {
    if (viewed) return;
    setViewed(true);
    setViews((v) => v + 1);
    try {
      await supabase
        .from("posts")
        .update({ view_count: (post.view_count ?? 0) + 1 })
        .eq("id", post.id);
    } catch {
      /* ignore */
    }
  };

  return (
    <article
      className="border border-line bg-card overflow-hidden reveal animate-fade-in"
      data-reveal
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3">
        <Link
          to={username ? "/u/$username" : "/feed"}
          params={username ? { username } : undefined}
          className="flex items-center gap-3 group min-w-0"
        >
          <div className="p-0.5 rounded-full bg-linear-to-tr from-crimson to-gold">
            {avatar ? (
              <img
                src={avatar}
                alt={author}
                className="h-9 w-9 rounded-full object-cover border border-ink"
              />
            ) : (
              <div className="h-9 w-9 rounded-full bg-ink" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm text-bone truncate group-hover:text-crimson transition-colors">
              {author}
            </p>
            <p className="text-[10px] text-grit uppercase tracking-[0.2em] truncate">
              {post.category} ·{" "}
              {new Date(post.created_at).toLocaleDateString("en", {
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <FollowButton
            targetUserId={post.author_id}
            currentUserId={currentUserId}
          />
          {isOwner && (
            <button
              onClick={onDelete}
              className="text-grit hover:text-crimson p-1.5 hover:scale-110 active:scale-90 transition-all"
              aria-label="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>
      {/* Cover */}

      {post.cover_image && (
        <div className="relative aspect-square bg-ink overflow-hidden">
          <img
            src={post.cover_image}
            alt={post.title}
            loading="lazy"
            onDoubleClick={onLike}
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-105 cursor-pointer"
          />
        </div>
      )}
      {/* Actions */}
      <div className="px-4 pt-3 flex items-center gap-4">
        <button
          onClick={onLike}
          className={`hover:text-crimson transition-all duration-300 hover:scale-125 active:scale-90 ${liked ? "text-crimson" : "text-bone"}`}
          aria-label="Like"
        >
          <Heart
            className={`h-6 w-6 transition-all ${liked ? "fill-current" : ""}`}
          />
        </button>
        <button
          onClick={() => setCommentsOpen(true)}
          className="text-bone hover:text-crimson transition-all duration-300 hover:scale-125 active:scale-90"
          aria-label="Comments"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
        <SharePost
          postId={post.id}
          title={post.title}
          slug={post.slug}
          iconOnly
          className="text-bone hover:text-crimson transition-all duration-300 hover:scale-125 active:scale-90"
        />
        <button
          onClick={bumpView}
          className="ml-auto text-grit hover:text-gold inline-flex items-center gap-1 text-xs hover:scale-110 active:scale-90 transition-all"
          aria-label="Views"
        >
          <Eye className="h-4 w-4" /> {views}
        </button>
      </div>
      {/* Counts + content */}
      <div className="px-4 pt-2 pb-4 space-y-2">
        <p className="text-xs text-bone font-medium">
          {likeCount} {likeCount === 1 ? "like" : "likes"}
        </p>
        <h3 className="font-display text-xl text-bone leading-tight">
          {post.title}
        </h3>
        <p className="text-sm text-bone/80 leading-relaxed whitespace-pre-wrap">
          <Link
            to={username ? "/u/$username" : "/feed"}
            params={username ? { username } : undefined}
            className="font-semibold text-bone hover:text-crimson transition-colors mr-2"
          >
            {author}
          </Link>
          {visibleBody}
        </p>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs text-grit hover:text-bone transition-colors"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
        {commentCount > 0 && (
          <button
            onClick={() => setCommentsOpen(true)}
            className="block text-xs text-grit hover:text-bone transition-colors"
          >
            View all {commentCount} comments
          </button>
        )}
      </div>
      <Comments
        postId={post.id}
        postTitle={post.title}
        open={commentsOpen}
        onOpenChange={setCommentsOpen}
        currentUserId={currentUserId}
      />
    </article>
  );
}

function ComposePost({
  userId,
  onClose,
  onSaved,
}: {
  userId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [cover, setCover] = useState("");
  const [category, setCategory] = useState("Travel");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required");
      return;
    }
    setSaving(true);
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) +
      "-" +
      Math.random().toString(36).slice(2, 7);
    const { error } = await supabase.from("posts").insert({
      author_id: userId,
      title: title.trim(),
      excerpt: excerpt.trim() || null,
      content: content.trim(),
      cover_image: cover.trim() || null,
      category,
      slug,
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Story published");
    onSaved();
  };

  return (
    <section className="max-w-117.5 mx-auto px-4 pb-8">
      <form
        onSubmit={submit}
        className="border border-line bg-card p-5 space-y-3 animate-scale-in"
      >
        <h2 className="font-display text-2xl text-bone">New post</h2>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          required
          className="w-full bg-ink border border-line px-3 py-2.5 text-sm text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson"
        />
        <input
          value={cover}
          onChange={(e) => setCover(e.target.value)}
          placeholder="Cover image URL"
          className="w-full bg-ink border border-line px-3 py-2.5 text-sm text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson"
        />
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="w-full bg-ink border border-line px-3 py-2.5 text-sm text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson"
        />
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Excerpt (optional)"
          rows={2}
          className="w-full bg-ink border border-line px-3 py-2.5 text-sm text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson resize-none"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your dispatch…"
          rows={6}
          required
          className="w-full bg-ink border border-line px-3 py-2.5 text-sm text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson resize-none"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-crimson text-bone px-4 py-2.5 text-xs uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-all duration-300 hover:scale-[1.02] active:scale-95 disabled:opacity-50"
          >
            {saving ? "Publishing…" : "Publish"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="border border-line text-bone px-4 py-2.5 text-xs uppercase tracking-[0.3em] hover:border-crimson hover:text-crimson transition-all"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
