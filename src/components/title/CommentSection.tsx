"use client";

import { useState, useEffect, useCallback } from "react";
import { MessageSquare, Send, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface Comment {
  id: number;
  title_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: {
    username: string | null;
    display_name: string | null;
    avatar_url: string | null;
  };
}

interface CommentSectionProps {
  titleId: string;
  titleName: string;
}

const AVATAR_COLORS = [
  "bg-[#7c3aed]", "bg-[#ec4899]", "bg-[#4a9eff]",
  "bg-[#22c55e]", "bg-[#f59e0b]", "bg-[#ef4444]",
];

function getColor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string) {
  return name.split(/\s+/).map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

function timeAgo(dateStr: string) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function CommentSection({ titleId, titleName }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const supabase = createClient();

  const loadComments = useCallback(async () => {
    const { data } = await supabase
      .from("title_comments")
      .select("*, profiles(username, display_name, avatar_url)")
      .eq("title_id", titleId)
      .order("created_at", { ascending: false })
      .limit(50);

    setComments((data as Comment[]) || []);
    setLoading(false);
  }, [supabase, titleId]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id || null));
    loadComments();

    // Realtime subscription
    const channel = supabase
      .channel(`comments-${titleId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "title_comments",
          filter: `title_id=eq.${titleId}`,
        },
        async (payload) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("username, display_name, avatar_url")
            .eq("id", payload.new.user_id)
            .single();

          const newComment: Comment = {
            ...(payload.new as Comment),
            profiles: profile || undefined,
          };
          setComments((prev) => [newComment, ...prev]);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabase, titleId, loadComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || sending) return;

    if (!userId) {
      window.location.href = "/auth/login";
      return;
    }

    setSending(true);
    const { error } = await supabase.from("title_comments").insert({
      title_id: titleId,
      user_id: userId,
      content: newComment.trim(),
    });

    if (!error) setNewComment("");
    setSending(false);
  };

  return (
    <div>
      <div className="flex items-center gap-2.5 mb-6">
        <MessageSquare className="h-4 w-4 text-[#404040]" />
        <h2 className="text-[13px] font-medium text-white tracking-tight">
          Discussion
        </h2>
        {comments.length > 0 && (
          <span className="text-[11px] text-[#404040]">{comments.length}</span>
        )}
      </div>

      {/* Comment Input */}
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="flex gap-3">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder={userId ? `Share your thoughts on ${titleName}...` : "Sign in to comment"}
            disabled={!userId || sending}
            rows={2}
            className="flex-1 bg-[#111111] border border-[#222222] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#404040] outline-none focus:border-[#444444] transition-colors resize-none disabled:opacity-50"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <button
            type="submit"
            disabled={!newComment.trim() || sending || !userId}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-black hover:bg-gray-200 transition-all disabled:opacity-30 self-end shrink-0"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </form>

      {/* Comments List */}
      {loading && (
        <div className="flex justify-center py-8">
          <Loader2 className="h-4 w-4 animate-spin text-[#2a2a2a]" />
        </div>
      )}

      {!loading && comments.length === 0 && (
        <div className="text-center py-10">
          <MessageSquare className="h-8 w-8 text-[#1a1a1a] mx-auto mb-3" />
          <p className="text-[12px] text-[#404040]">No comments yet. Start the discussion!</p>
        </div>
      )}

      <div className="space-y-4">
        {comments.map((comment) => {
          const name = comment.profiles?.display_name || comment.profiles?.username || "User";
          return (
            <div key={comment.id} className="flex gap-3">
              <div className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white shrink-0",
                getColor(comment.user_id)
              )}>
                {getInitials(name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-[12px] font-medium text-white">{name}</span>
                  <span className="text-[10px] text-[#404040]">{timeAgo(comment.created_at)}</span>
                </div>
                <p className="text-[13px] text-[#a0a0a0] leading-relaxed break-words">{comment.content}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
