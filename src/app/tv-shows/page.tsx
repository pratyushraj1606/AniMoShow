import { Metadata } from "next";
import { getTrending, getTopRated } from "@/lib/tmdb";
import InfiniteScroller from "@/components/shared/InfiniteScroller";
import ContentRow from "@/components/shared/ContentRow";
import BrowseFilters from "@/components/shared/BrowseFilters";

export const metadata: Metadata = {
  title: "TV Shows — AniMoShow",
  description: "Discover trending TV shows, binge-worthy series, and get AI-powered recommendations. Aggregated ratings and streaming availability.",
  openGraph: {
    title: "TV Shows — AniMoShow",
    description: "Trending TV shows and AI-powered recommendations.",
  },
};

export default async function TVShowsPage() {
  const [trending, topRated] = await Promise.all([
    getTrending("tv", "week").catch(() => []),
    getTopRated("tv").catch(() => []),
  ]);

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="container mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="mb-16">
          <h1 className="text-xl font-extralight text-white mb-2">TV Shows</h1>
          <p className="text-[11px] text-[#505050] font-extralight">Binge the best series</p>
        </div>

        {/* Trending */}
        {trending.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[13px] font-extralight text-white tracking-tight">Trending Shows</h2>
            </div>
            <InfiniteScroller items={trending.slice(0, 15)} speed="normal" direction="left" />
          </div>
        )}

        {/* Rows */}
        <div className="space-y-20 mb-20">
          {trending.length > 0 && (
            <ContentRow title="Popular This Week" items={trending.slice(0, 15)} viewAllHref="/genres" />
          )}

          {topRated.length > 0 && (
            <ContentRow title="Top Rated" subtitle="Best series of all time" items={topRated.slice(0, 15)} />
          )}
        </div>

        {/* Browse with Filters */}
        <div className="pt-10 border-t border-[#0e0e0e]">
          <h2 className="text-[15px] font-light text-white mb-6 tracking-tight">Browse TV Shows</h2>
          <BrowseFilters type="tv" initialItems={topRated.slice(0, 20)} />
        </div>
      </div>
    </div>
  );
}
