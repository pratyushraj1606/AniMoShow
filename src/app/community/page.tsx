"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Hash, Users, Send, Loader2, MessageCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const CHANNELS = [
  { id: "general", name: "general", label: "General Chat", desc: "Talk about anything" },
  { id: "anime", name: "anime", label: "Anime", desc: "Anime discussion" },
  { id: "movies", name: "movies", label: "Movies", desc: "Movie recommendations" },
  { id: "tv-shows", name: "tv-shows", label: "TV Shows", desc: "TV show talk" },
  { id: "recommendations", name: "recommendations", label: "Recs", desc: "Get recommendations" },
];

interface ChatMessage {
  id: number;
  channel: string;
  content: string;
  created_at: string;
  user_id: string;
  profiles?: {
    username: string | null;
    display_name: string | null;
    avatar_url: string | null;
  };
}

const AVATAR_COLORS = [
  "from-violet-500 to-purple-600",
  "from-pink-500 to-rose-600",
  "from-blue-500 to-cyan-600",
  "from-emerald-500 to-green-600",
  "from-amber-500 to-orange-600",
  "from-red-500 to-pink-600",
  "from-cyan-500 to-teal-600",
  "from-indigo-500 to-violet-600",
];

function getAvatarColor(userId: string) {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string) {
  return name.split(/\s+/).map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

function timeAgo(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function CommunityPage() {
  const [activeChannel, setActiveChannel] = useState("general");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [onlineCount, setOnlineCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id || null);
    });
  }, [supabase]);

  useEffect(() => {
    setLoading(true);
    setMessages([]);

    const loadMessages = async () => {
      const { data } = await supabase
        .from("chat_messages")
        .select("*, profiles(username, display_name, avatar_url)")
        .eq("channel", activeChannel)
        .order("created_at", { ascending: true })
        .limit(100);

      setMessages((data as ChatMessage[]) || []);
      setLoading(false);
      setTimeout(scrollToBottom, 100);
    };

    loadMessages();

    const channel = supabase
      .channel(`chat-${activeChannel}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `channel=eq.${activeChannel}`,
        },
        async (payload) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("username, display_name, avatar_url")
            .eq("id", payload.new.user_id)
            .single();

          const newMsg: ChatMessage = {
            ...(payload.new as ChatMessage),
            profiles: profile || undefined,
          };

          setMessages((prev) => [...prev, newMsg]);
          setTimeout(scrollToBottom, 50);
        }
      )
      .subscribe();

    const presence = supabase.channel("online-users");
    presence
      .on("presence", { event: "sync" }, () => {
        setOnlineCount(Object.keys(presence.presenceState()).length);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await presence.track({ user_id: userId || "anon", channel: activeChannel });
        }
      });

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(presence);
    };
  }, [activeChannel, supabase, userId, scrollToBottom]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    if (!userId) {
      window.location.href = "/auth/login";
      return;
    }

    setSending(true);
    const { error } = await supabase.from("chat_messages").insert({
      channel: activeChannel,
      user_id: userId,
      content: message.trim(),
    });

    if (!error) {
      setMessage("");
    }
    setSending(false);
  };

  const activeChannelData = CHANNELS.find((c) => c.id === activeChannel);

  return (
    <div className="h-[calc(100vh-4rem)] pt-16 flex bg-black">
      {/* ===== SIDEBAR ===== */}
      <div className="w-64 bg-[#060606] border-r border-[#111111] flex flex-col shrink-0">
        {/* Sidebar header */}
        <div className="px-5 pt-6 pb-5">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
              <MessageCircle className="h-4 w-4 text-black" />
            </div>
            <h2 className="text-[15px] font-medium text-white tracking-tight">Community</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="text-[11px] text-[#505050]">{onlineCount || 1} online</span>
          </div>
        </div>

        <div className="px-3 mb-2">
          <p className="text-[10px] text-[#303030] uppercase tracking-[0.15em] font-medium px-2">Channels</p>
        </div>

        {/* Channel list */}
        <div className="flex-1 overflow-y-auto px-3 space-y-0.5">
          {CHANNELS.map((channel) => (
            <button
              key={channel.id}
              onClick={() => setActiveChannel(channel.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200",
                activeChannel === channel.id
                  ? "bg-white/[0.06] text-white"
                  : "text-[#505050] hover:bg-white/[0.03] hover:text-[#909090]"
              )}
            >
              <Hash className={cn(
                "h-4 w-4 shrink-0",
                activeChannel === channel.id ? "text-white" : "text-[#303030]"
              )} />
              <div className="min-w-0">
                <span className="text-[13px] font-medium block truncate">{channel.name}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Sign in prompt */}
        {!userId && (
          <div className="p-4 border-t border-[#111111]">
            <a
              href="/auth/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white hover:bg-gray-100 py-2.5 text-[12px] font-medium text-black transition-colors"
            >
              Sign in to chat
            </a>
          </div>
        )}
      </div>

      {/* ===== CHAT AREA ===== */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#030303]">
        {/* Chat header */}
        <div className="h-14 px-6 border-b border-[#111111] flex items-center justify-between shrink-0 bg-[#060606]/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06]">
              <Hash className="h-3.5 w-3.5 text-[#606060]" />
            </div>
            <div>
              <h3 className="text-[14px] font-medium text-white">{activeChannelData?.label}</h3>
              <p className="text-[10px] text-[#404040]">{activeChannelData?.desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-3 py-1.5">
            <Users className="h-3 w-3 text-[#404040]" />
            <span className="text-[11px] text-[#505050] font-medium">{onlineCount || 1}</span>
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
          {loading && (
            <div className="flex items-center justify-center py-24">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-[#303030]" />
                <span className="text-[11px] text-[#303030]">Loading messages...</span>
              </div>
            </div>
          )}

          {!loading && messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-5">
                <Sparkles className="h-6 w-6 text-[#303030]" />
              </div>
              <p className="text-[15px] text-[#505050] font-medium mb-1">Welcome to #{activeChannel}</p>
              <p className="text-[12px] text-[#303030] max-w-xs">
                This is the beginning of the conversation. Say something to get things started.
              </p>
            </div>
          )}

          {messages.map((msg, i) => {
            const displayName = msg.profiles?.display_name || msg.profiles?.username || "User";
            const showAvatar = i === 0 || messages[i - 1]?.user_id !== msg.user_id;

            return (
              <div
                key={msg.id}
                className={cn(
                  "flex items-start gap-3.5 hover:bg-white/[0.015] rounded-lg px-3 py-1.5 transition-colors group",
                  showAvatar ? "mt-5 pt-1" : ""
                )}
              >
                {showAvatar ? (
                  <div className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white shrink-0 shadow-lg",
                    getAvatarColor(msg.user_id)
                  )}>
                    {getInitials(displayName)}
                  </div>
                ) : (
                  <div className="w-9 shrink-0 flex items-center justify-center">
                    <span className="text-[9px] text-[#202020] opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                      {new Date(msg.created_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  {showAvatar && (
                    <div className="flex items-baseline gap-2.5 mb-1">
                      <span className="text-[13px] font-semibold text-white">{displayName}</span>
                      <span className="text-[10px] text-[#303030]">{timeAgo(msg.created_at)}</span>
                    </div>
                  )}
                  <p className="text-[14px] text-[#b0b0b0] leading-[1.7] break-words">{msg.content}</p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Message input */}
        <div className="px-5 py-4 border-t border-[#111111] bg-[#060606]/50">
          <form onSubmit={handleSend}>
            <div className={cn(
              "flex items-center gap-3 rounded-2xl border px-4 py-1 transition-all",
              userId
                ? "bg-white/[0.03] border-white/[0.06] focus-within:border-white/15 focus-within:bg-white/[0.04]"
                : "bg-white/[0.02] border-white/[0.04]"
            )}>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={userId ? `Message #${activeChannel}` : "Sign in to send messages"}
                disabled={!userId || sending}
                className="flex-1 bg-transparent py-3 text-[14px] text-white placeholder:text-[#303030] outline-none disabled:opacity-40"
              />
              <button
                type="submit"
                disabled={!message.trim() || sending || !userId}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg transition-all shrink-0",
                  message.trim() && userId
                    ? "bg-white text-black hover:bg-gray-200"
                    : "bg-white/[0.05] text-[#303030]"
                )}
              >
                {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
