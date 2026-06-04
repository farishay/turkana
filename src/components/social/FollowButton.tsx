import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserPlus, UserCheck } from "lucide-react";
export function FollowButton({
  targetUserId,
  currentUserId,
  onChange,
  size = "sm",
}: {
  targetUserId: string;
  currentUserId?: string;
  onChange?: () => void;
  size?: "sm" | "md";
}) {
  const [following, setFollowing] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!currentUserId || currentUserId === targetUserId) return;
    supabase
      .from("follows")
      .select("id")
      .eq("follower_id", currentUserId)
      .eq("following_id", targetUserId)
      .maybeSingle()
      .then(({ data }: { data: { id: string } | null }) =>
        setFollowing(!!data),
      );
  }, [currentUserId, targetUserId]);
  if (!currentUserId || currentUserId === targetUserId) return null;
  const toggle = async () => {
    setBusy(true);
    if (following) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", currentUserId)
        .eq("following_id", targetUserId);
      if (error) toast.error(error.message);
      else setFollowing(false);
    } else {
      const { error } = await supabase
        .from("follows")
        .insert({ follower_id: currentUserId, following_id: targetUserId });
      if (error) toast.error(error.message);
      else setFollowing(true);
    }
    setBusy(false);
    onChange?.();
  };
  const padding =
    size === "md" ? "px-5 py-2.5 text-xs" : "px-3 py-1.5 text-[10px]";
  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`inline-flex items-center gap-1.5 uppercase tracking-[0.25em] transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 ${padding} ${
        following
          ? "border border-line text-bone hover:border-crimson hover:text-crimson"
          : "bg-crimson text-bone hover:bg-bone hover:text-ink"
      }`}
    >
      {following ? (
        <UserCheck className="h-3 w-3" />
      ) : (
        <UserPlus className="h-3 w-3" />
      )}
      {following ? "Following" : "Follow"}
    </button>
  );
}
