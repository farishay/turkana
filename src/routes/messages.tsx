import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { Send, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
}
interface DMessage {
  id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  created_at: string;
}
interface ConversationPreview {
  partner: Profile;
  lastMessage: string;
  lastAt: string;
}
const searchSchema = z.object({ to: z.string().uuid().optional() });
export const Route = createFileRoute("/messages")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Messages — Türkana" },
      { name: "description", content: "Direct messages on Türkana." },
    ],
  }),
  component: MessagesPage,
});
function MessagesPage() {
  const { to } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [convos, setConvos] = useState<ConversationPreview[]>([]);
  const [activePartner, setActivePartner] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<DMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(
        ({ data }: { data: { session: { user: { id: string } } | null } }) =>
          setUser(data.session?.user ?? null),
      );
    const { data: sub } = supabase.auth.onAuthStateChange(
      (_e: unknown, s: { user: { id: string } } | null) =>
        setUser(s?.user ?? null),
    );
    return () => sub.subscription.unsubscribe();
  }, []);
  const loadConvos = async () => {
    if (!user) return;
    const { data: msgs } = (await supabase
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
      .order("created_at", { ascending: false })) as {
      data: DMessage[] | null;
    };
    if (!msgs) return;
    const map = new Map<string, { lastMessage: string; lastAt: string }>();
    for (const m of msgs) {
      const partnerId = m.sender_id === user.id ? m.recipient_id : m.sender_id;
      if (!map.has(partnerId)) {
        map.set(partnerId, { lastMessage: m.content, lastAt: m.created_at });
      }
    }
    const partnerIds = Array.from(map.keys());
    if (partnerIds.length === 0) return setConvos([]);
    const { data: profs } = (await supabase
      .from("profiles")
      .select("id, username, full_name, avatar_url")
      .in("id", partnerIds)) as { data: Profile[] | null };
    const list: ConversationPreview[] = (profs ?? []).map((p: Profile) => ({
      partner: p,
      lastMessage: map.get(p.id)!.lastMessage,
      lastAt: map.get(p.id)!.lastAt,
    }));
    list.sort((a, b) => +new Date(b.lastAt) - +new Date(a.lastAt));
    setConvos(list);
  };
  useEffect(() => {
    if (!user) return;
    loadConvos();
    const ch = supabase
      .channel("dm-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload: { new: DMessage }) => {
          const m = payload.new;
          if (m.sender_id === user.id || m.recipient_id === user.id) {
            loadConvos();
            if (
              activePartner &&
              (m.sender_id === activePartner.id ||
                m.recipient_id === activePartner.id)
            ) {
              setMessages((prev) => [...prev, m]);
            }
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, activePartner?.id]);
  // open from ?to=
  useEffect(() => {
    if (!to || !user) return;
    supabase
      .from("profiles")
      .select("id, username, full_name, avatar_url")
      .eq("id", to)
      .maybeSingle()
      .then(
        ({ data }: { data: Profile | null }) => data && setActivePartner(data),
      );
  }, [to, user]);
  useEffect(() => {
    if (!user || !activePartner) return;
    supabase
      .from("messages")
      .select("*")
      .or(
        `and(sender_id.eq.${user.id},recipient_id.eq.${activePartner.id}),and(sender_id.eq.${activePartner.id},recipient_id.eq.${user.id})`,
      )
      .order("created_at", { ascending: true })
      .then(({ data }: { data: DMessage[] | null }) => setMessages(data ?? []));
  }, [user?.id, activePartner?.id]);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activePartner || !draft.trim()) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      sender_id: user.id,
      recipient_id: activePartner.id,
      content: draft.trim(),
    });
    setSending(false);
    if (error) return toast.error(error.message);
    setDraft("");
  };
  if (!user) {
    return (
      <PageShell>
        <div className="pt-44 text-center px-6">
          <h1 className="font-display text-4xl text-bone">Messages</h1>
          <p className="text-grit mt-4">Sign in to view your DMs.</p>
          <Link
            to="/auth"
            className="inline-block mt-8 bg-crimson text-bone px-6 py-3 text-xs uppercase tracking-[0.3em] hover:bg-bone hover:text-ink transition-all"
          >
            Sign in
          </Link>
        </div>
      </PageShell>
    );
  }
  return (
    <PageShell>
      <section className="pt-32 pb-0 max-w-5xl mx-auto px-0 sm:px-6">
        <div className="border border-line bg-card grid sm:grid-cols-[280px_1fr] h-[calc(100vh-180px)] min-h-125">
          {/* Sidebar */}
          <aside
            className={`border-r border-line overflow-y-auto ${activePartner ? "hidden sm:block" : ""}`}
          >
            <div className="p-4 border-b border-line">
              <h2 className="font-display text-xl text-bone">Inbox</h2>
            </div>
            {convos.length === 0 ? (
              <p className="text-grit text-xs uppercase tracking-[0.3em] p-6 text-center">
                No conversations
              </p>
            ) : (
              <ul>
                {convos.map((c) => (
                  <li key={c.partner.id}>
                    <button
                      onClick={() => setActivePartner(c.partner)}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-ink transition-colors border-b border-line/40 text-left ${
                        activePartner?.id === c.partner.id ? "bg-ink" : ""
                      }`}
                    >
                      {c.partner.avatar_url ? (
                        <img
                          src={c.partner.avatar_url}
                          alt=""
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-crimson/30" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-bone truncate">
                          {c.partner.full_name || c.partner.username}
                        </p>
                        <p className="text-xs text-grit truncate">
                          {c.lastMessage}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
          {/* Thread */}
          <main
            className={`flex flex-col ${activePartner ? "" : "hidden sm:flex"}`}
          >
            {!activePartner ? (
              <div className="flex-1 flex items-center justify-center text-grit text-sm uppercase tracking-[0.3em]">
                Pick a conversation
              </div>
            ) : (
              <>
                <header className="flex items-center gap-3 px-4 py-3 border-b border-line">
                  <button
                    onClick={() => {
                      setActivePartner(null);
                      navigate({ search: {}, replace: true });
                    }}
                    className="sm:hidden text-bone p-1 hover:scale-110 transition-transform"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  {activePartner.avatar_url ? (
                    <img
                      src={activePartner.avatar_url}
                      alt=""
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-crimson/30" />
                  )}
                  <Link
                    to="/u/$username"
                    params={{ username: activePartner.username ?? "" }}
                    className="text-bone hover:text-crimson transition-colors"
                  >
                    <p className="text-sm">
                      {activePartner.full_name || activePartner.username}
                    </p>
                    <p className="text-[10px] text-grit uppercase tracking-[0.2em]">
                      @{activePartner.username}
                    </p>
                  </Link>
                </header>
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {messages.map((m) => {
                    const mine = m.sender_id === user.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex ${mine ? "justify-end" : "justify-start"} animate-fade-in`}
                      >
                        <div
                          className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm leading-relaxed ${
                            mine
                              ? "bg-crimson text-bone rounded-br-sm"
                              : "bg-ink text-bone rounded-bl-sm border border-line"
                          }`}
                        >
                          {m.content}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>
                <form
                  onSubmit={send}
                  className="flex items-center gap-2 p-3 border-t border-line"
                >
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Message…"
                    className="flex-1 bg-ink border border-line px-4 py-2.5 rounded-full text-sm text-bone placeholder:text-grit/60 focus:outline-none focus:border-crimson"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="h-10 w-10 rounded-full bg-crimson text-bone flex items-center justify-center hover:bg-bone hover:text-ink transition-all duration-300 hover:scale-110 active:scale-90 disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}
          </main>
        </div>
      </section>
    </PageShell>
  );
}
