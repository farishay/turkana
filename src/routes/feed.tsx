import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { SharePost } from "@/components/SharePost";
import { Comments } from "@/components/Comments";
import { Heart, MessageCircle, Plus, LogOut, Eye, Trash2 } from "lucide-react";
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
      { title: "Stories — Türkana" },
      { name: "description", content: "Dispatches and stories from the Türkana community." },
    ],
  }),
  component: FeedPage,
});

function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("posts")
      .select("*, profiles!posts_author_id_fkey_profiles(username, full_name, avatar_url), likes!likes_post_id_fkey(count), comments!comments_post_id_fkey(count)")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      console.error("Fetch posts error:", error);
      toast.error(error.message);
    }
    console.log("Posts fetched:", data?.length);
    setPosts((data as unknown as Post[]) ?? []);
    if (user) {
      const { data: lk } = await supabase.from("likes").select("post_id").eq("user_id", user.id);
      setLikedIds(new Set((lk ?? []).map((l) => l.post_id)));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
    const channel = supabase
      .channel("feed-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => fetchPosts())
      .on("postgres_changes", { event: "*", schema: "public", table: "likes" }, () => fetchPosts())
      .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, () =>
        fetchPosts(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const toggleLike = async (post: Post) => {
    if (!user) {
      toast.error("Sign in to like posts");
      return;
    }
    const liked = likedIds.has(post.id);
    if (liked) {
      await supabase.from("likes").delete().eq("user_id", user.id).eq("post_id", post.id);
      const next = new Set(likedIds);
      next.delete(post.id);
      setLikedIds(next);
    } else {
      await supabase.from("likes").insert({ user_id: user.id, post_id: post.id });
      setLikedIds(new Set(likedIds).add(post.id));
    }
    fetchPosts();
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
    fetchPosts();
  };

  return (
    <PageShell>
      <section className="pt-44 pb-12 max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="flex items-end justify-between flex-wrap gap-6" data-reveal>
          <div>
            <span className="text-[10px] tracking-[0.4em] uppercase text-gold">◆ Stories</span>
            <h1 className="font-display text-6xl md:text-8xl text-bone mt-4">
              From the <span className="italic text-crimson">field</span>.
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <button
                  onClick={() => setShowCompose((s) => !s)}
                  className="inline-flex items-center gap-2 bg-crimson text-bone px-6 py-3 text-xs uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-all duration-300 hover:scale-105 active:scale-95 hover:shadow-[0_0_30px_rgba(220,38,38,0.4)]"
                >
                  <Plus className="h-4 w-4" /> New Story
                </button>
              </>
            ) : null}
          </div>
        </div>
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

      <section className="max-w-[1400px] mx-auto px-6 lg:px-12 pb-32">
        {loading ? (
          <p className="text-grit text-center py-20">Loading dispatches…</p>
        ) : posts.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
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
    <div className="text-center py-32 border border-line" data-reveal>
      <h2 className="font-display text-4xl text-bone">No stories yet.</h2>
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
  const author = post.profiles?.full_name || post.profiles?.username || "Anonymous";
  const likeCount = post.likes?.[0]?.count ?? 0;
  const commentCount = post.comments?.[0]?.count ?? 0;
  const isOwner = !!currentUserId && currentUserId === post.author_id;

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
      className="group border border-line bg-card overflow-hidden reveal transition-all duration-500 hover:border-crimson/60 hover:shadow-[0_20px_60px_-20px_rgba(220,38,38,0.35)] hover:-translate-y-1"
      data-reveal
    >
      {post.cover_image && (
        <div className="relative h-72 overflow-hidden">
          <img
            src={post.cover_image}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[1500ms] group-hover:scale-110"
          />
          {post.category && (
            <span className="absolute top-4 left-4 bg-ink/80 text-gold text-[10px] tracking-[0.3em] uppercase px-3 py-1.5">
              {post.category}
            </span>
          )}
        </div>
      )}
      <div className="p-8 space-y-4">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-grit">
          <span>{author}</span>
          <span>
            {new Date(post.created_at).toLocaleDateString("en", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
        <h3 className="font-display text-3xl text-bone leading-tight group-hover:text-crimson transition-colors">
          {post.title}
        </h3>
        {post.excerpt && <p className="text-grit leading-relaxed line-clamp-3">{post.excerpt}</p>}
        <div className="pt-4 border-t border-line flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-grit">
            <button
              onClick={onLike}
              className={`inline-flex items-center gap-2 hover:text-crimson transition-all duration-300 hover:scale-110 active:scale-90 ${liked ? "text-crimson" : ""}`}
              aria-label="Like"
            >
              <Heart
                className={`h-4 w-4 transition-transform ${liked ? "fill-current scale-110" : ""}`}
              />
              {likeCount}
            </button>
            <button
              onClick={() => setCommentsOpen(true)}
              className="inline-flex items-center gap-2 hover:text-crimson transition-all duration-300 hover:scale-110 active:scale-90"
              aria-label="Comments"
            >
              <MessageCircle className="h-4 w-4" /> {commentCount}
            </button>
            <button
              onClick={bumpView}
              className="inline-flex items-center gap-2 hover:text-gold transition-all duration-300 hover:scale-110 active:scale-90"
              aria-label="Views"
              title="Mark as viewed"
            >
              <Eye className="h-4 w-4" /> {views}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <SharePost postId={post.id} title={post.title} slug={post.slug} />
            {isOwner && (
              <button
                onClick={onDelete}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-grit hover:text-crimson transition-all duration-300 hover:scale-110 active:scale-90"
                aria-label="Delete story"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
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
    <section className="max-w-3xl mx-auto px-6 lg:px-12 pb-20">
      <form onSubmit={submit} className="border border-line bg-card p-8 space-y-5">
        <h2 className="font-display text-3xl text-bone">Compose a dispatch</h2>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          required
          className="w-full bg-ink border border-line px-4 py-3 text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson"
        />
        <input
          value={cover}
          onChange={(e) => setCover(e.target.value)}
          placeholder="Cover image URL (optional)"
          className="w-full bg-ink border border-line px-4 py-3 text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson"
        />
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="w-full bg-ink border border-line px-4 py-3 text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson"
        />
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Excerpt (optional)"
          rows={2}
          className="w-full bg-ink border border-line px-4 py-3 text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson resize-none"
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tell the story…"
          rows={8}
          required
          className="w-full bg-ink border border-line px-4 py-3 text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson resize-none"
        />
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-crimson text-bone px-6 py-3 text-xs uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-colors disabled:opacity-50"
          >
            {saving ? "Publishing…" : "Publish"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="border border-line text-bone px-6 py-3 text-xs uppercase tracking-[0.3em] hover:border-crimson"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

// Suppress unused import warning for useNavigate
void useNavigate;
