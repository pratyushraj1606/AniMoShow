import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Star, Clock, CheckCircle, XCircle, User } from "lucide-react";
import LogoutButton from "@/components/auth/LogoutButton";
import ImportRatings from "@/components/user/ImportRatings";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: ratings } = await supabase
    .from("user_ratings")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  const { data: watchlist } = await supabase
    .from("user_watchlist")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  const { data: tasteProfile } = await supabase
    .from("user_taste_profiles")
    .select("top_genres, ratings_count")
    .eq("user_id", user.id)
    .single();

  const watchlistStats = {
    want: (watchlist || []).filter((w) => w.status === "want").length,
    watching: (watchlist || []).filter((w) => w.status === "watching").length,
    completed: (watchlist || []).filter((w) => w.status === "completed").length,
    dropped: (watchlist || []).filter((w) => w.status === "dropped").length,
  };

  const avgRating = ratings && ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length).toFixed(1)
    : null;

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1000px]">
        {/* Profile Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#141414] border border-[#2a2a2a]">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="h-full w-full rounded-full object-cover" />
              ) : (
                <User className="h-7 w-7 text-[#707070]" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                {profile?.display_name || user.email?.split("@")[0]}
              </h1>
              <p className="text-sm text-[#a0a0a0]">{user.email}</p>
              {profile?.username && (
                <p className="text-xs text-[#707070]">@{profile.username}</p>
              )}
            </div>
          </div>
          <LogoutButton />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="rounded-lg bg-[#141414] border border-[#2a2a2a] p-4">
            <div className="flex items-center gap-2 mb-1">
              <Star className="h-4 w-4 text-[#fbbf24]" />
              <span className="text-xs text-[#a0a0a0]">Ratings</span>
            </div>
            <p className="text-2xl font-bold text-white">{ratings?.length || 0}</p>
            {avgRating && <p className="text-[11px] text-[#707070]">Avg: {avgRating}/10</p>}
          </div>
          <div className="rounded-lg bg-[#141414] border border-[#2a2a2a] p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-[#4a9eff]" />
              <span className="text-xs text-[#a0a0a0]">Want to Watch</span>
            </div>
            <p className="text-2xl font-bold text-white">{watchlistStats.want}</p>
          </div>
          <div className="rounded-lg bg-[#141414] border border-[#2a2a2a] p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="h-4 w-4 text-[#4ade80]" />
              <span className="text-xs text-[#a0a0a0]">Completed</span>
            </div>
            <p className="text-2xl font-bold text-white">{watchlistStats.completed}</p>
          </div>
          <div className="rounded-lg bg-[#141414] border border-[#2a2a2a] p-4">
            <div className="flex items-center gap-2 mb-1">
              <XCircle className="h-4 w-4 text-[#ef4444]" />
              <span className="text-xs text-[#a0a0a0]">Dropped</span>
            </div>
            <p className="text-2xl font-bold text-white">{watchlistStats.dropped}</p>
          </div>
        </div>

        {/* Taste Profile */}
        {tasteProfile && tasteProfile.top_genres && (tasteProfile.top_genres as { name: string }[]).length > 0 && (
          <div className="rounded-lg bg-[#141414] border border-[#2a2a2a] p-5 mb-8">
            <h2 className="text-sm font-semibold text-white mb-3">Your Taste Profile</h2>
            <div className="flex flex-wrap gap-2">
              {(tasteProfile.top_genres as { name: string; count: number }[]).map((g) => (
                <span key={g.name} className="rounded bg-white/10 border border-white/10 px-2.5 py-1 text-xs text-white">
                  {g.name} ({g.count})
                </span>
              ))}
            </div>
            <p className="text-[11px] text-[#707070] mt-2">
              Based on {tasteProfile.ratings_count} ratings. Rate more to improve recommendations.
            </p>
          </div>
        )}

        {/* Recent Ratings */}
        {ratings && ratings.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-semibold text-white mb-3">Recent Ratings</h2>
            <div className="space-y-2">
              {ratings.slice(0, 10).map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-lg bg-[#0a0a0a] border border-[#2a2a2a] p-3">
                  <Link href={`/title/${r.title_id}`} className="text-sm text-white hover:text-[#4a9eff] transition-colors truncate">
                    {r.title_id}
                  </Link>
                  <div className="flex items-center gap-1 shrink-0">
                    <Star className="h-3 w-3 fill-[#fbbf24] text-[#fbbf24]" />
                    <span className="text-sm font-bold text-[#fbbf24]">{r.score}</span>
                    <span className="text-xs text-[#707070]">/10</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Import Section */}
        <div className="mb-8">
          <ImportRatings />
        </div>

        {/* Empty State */}
        {(!ratings || ratings.length === 0) && (!watchlist || watchlist.length === 0) && (
          <div className="rounded-lg bg-[#0a0a0a] border border-[#2a2a2a] p-8 text-center">
            <h3 className="text-base font-medium text-white mb-2">Start discovering</h3>
            <p className="text-sm text-[#a0a0a0] mb-4">
              Rate movies, TV shows, and anime to get personalized AI recommendations.
            </p>
            <Link href="/" className="inline-flex rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-black">
              Browse Content
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
