import { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Users, Film, MessageSquare, Star, ListMusic, BarChart3 } from "lucide-react";

export const metadata: Metadata = { title: "Admin Dashboard — AniMoShow" };

async function getStats() {
  const supabase = await createClient();

  const [profiles, titles, comments, ratings, playlists, chatMessages] = await Promise.allSettled([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("titles").select("id", { count: "exact", head: true }),
    supabase.from("title_comments").select("id", { count: "exact", head: true }),
    supabase.from("user_ratings").select("id", { count: "exact", head: true }),
    supabase.from("playlists").select("id", { count: "exact", head: true }),
    supabase.from("chat_messages").select("id", { count: "exact", head: true }),
  ]);

  return {
    users: profiles.status === "fulfilled" ? profiles.value.count || 0 : 0,
    titles: titles.status === "fulfilled" ? titles.value.count || 0 : 0,
    comments: comments.status === "fulfilled" ? comments.value.count || 0 : 0,
    ratings: ratings.status === "fulfilled" ? ratings.value.count || 0 : 0,
    playlists: playlists.status === "fulfilled" ? playlists.value.count || 0 : 0,
    chatMessages: chatMessages.status === "fulfilled" ? chatMessages.value.count || 0 : 0,
  };
}

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  // Simple admin check — in production, use a proper admin role
  const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase());
  const isAdmin = adminEmails.includes(user.email?.toLowerCase() || "");

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-[24px] font-bold text-white mb-3" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
            Access Denied
          </h1>
          <p className="text-[15px] text-[#888888]">You don&apos;t have admin privileges.</p>
        </div>
      </div>
    );
  }

  const stats = await getStats();

  const cards = [
    { label: "Total Users", value: stats.users, icon: Users, color: "text-blue-400" },
    { label: "Seeded Titles", value: stats.titles, icon: Film, color: "text-emerald-400" },
    { label: "User Ratings", value: stats.ratings, icon: Star, color: "text-amber-400" },
    { label: "Comments", value: stats.comments, icon: MessageSquare, color: "text-purple-400" },
    { label: "Playlists", value: stats.playlists, icon: ListMusic, color: "text-pink-400" },
    { label: "Chat Messages", value: stats.chatMessages, icon: BarChart3, color: "text-cyan-400" },
  ];

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-[1100px] mx-auto px-8 py-24">
        <h1 className="text-[32px] font-bold text-white mb-2" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
          Admin Dashboard
        </h1>
        <p className="text-[15px] text-[#666666] mb-12">Platform overview and statistics</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map((card) => (
            <div key={card.label} className="rounded-2xl bg-[#0a0a0a] border border-[#1a1a1a] p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[13px] text-[#666666] font-medium">{card.label}</span>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className="text-[32px] font-bold text-white tracking-tight">
                {card.value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-[#0a0a0a] border border-[#1a1a1a] p-6">
          <h2 className="text-[16px] font-semibold text-white mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <a
              href="/api/embeddings/seed"
              className="rounded-xl bg-[#111111] border border-[#222222] hover:border-[#333333] px-5 py-3 text-[13px] text-[#999999] hover:text-white transition-colors"
            >
              Re-seed Embeddings
            </a>
            <a
              href="/community"
              className="rounded-xl bg-[#111111] border border-[#222222] hover:border-[#333333] px-5 py-3 text-[13px] text-[#999999] hover:text-white transition-colors"
            >
              View Community Chat
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
