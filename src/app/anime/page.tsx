import { Metadata } from "next";
import { getTrendingAnime, getPopularAnimeByGenre } from "@/lib/anilist";
import InfiniteScroller from "@/components/shared/InfiniteScroller";
import ContentRow from "@/components/shared/ContentRow";

export const metadata: Metadata = {
  title: "Anime — AniMoShow",
  description: "Discover trending anime, top rated series, and AI-powered anime recommendations. Browse by genre, mood, or let our AI find your next watch.",
  openGraph: {
    title: "Anime — AniMoShow",
    description: "Discover trending anime and AI-powered recommendations.",
  },
};

export default async function AnimePage() {
  const [trending, action, romance, fantasy] = await Promise.all([
    getTrendingAnime(1, 20).catch(() => []),
    getPopularAnimeByGenre("Action", 1).catch(() => []),
    getPopularAnimeByGenre("Romance", 1).catch(() => []),
    getPopularAnimeByGenre("Fantasy", 1).catch(() => []),
  ]);

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="container mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="mb-16">
          <h1 className="text-xl font-extralight text-white mb-2">Anime</h1>
          <p className="text-[11px] text-[#505050] font-extralight">Explore the world of anime</p>
        </div>

        {/* Trending */}
        {trending.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[13px] font-extralight text-white tracking-tight">Trending Now</h2>
            </div>
            <InfiniteScroller items={trending.slice(0, 15)} speed="normal" direction="left" />
          </div>
        )}

        {/* Rows */}
        <div className="space-y-20">
          {trending.length > 0 && (
            <ContentRow title="This Season" subtitle="Currently airing anime" items={trending.slice(0, 15)} viewAllHref="/schedule" />
          )}

          {action.length > 0 && (
            <ContentRow title="Action" items={action.slice(0, 15)} viewAllHref="/genre/action" />
          )}

          {romance.length > 0 && (
            <ContentRow title="Romance" items={romance.slice(0, 15)} viewAllHref="/genre/romance" />
          )}

          {fantasy.length > 0 && (
            <ContentRow title="Fantasy" items={fantasy.slice(0, 15)} viewAllHref="/genre/fantasy" />
          )}
        </div>
      </div>
    </div>
  );
}
