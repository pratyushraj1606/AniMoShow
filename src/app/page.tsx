import Link from "next/link";
import Image from "next/image";
import { Star, Play, TrendingUp } from "lucide-react";
import { getTrending as getTMDBTrending } from "@/lib/tmdb";
import { getTrendingAnime } from "@/lib/anilist";
import InfiniteScroller from "@/components/shared/InfiniteScroller";
import TitleCard from "@/components/shared/TitleCard";
import { TRENDING_MOVIES, TRENDING_TV, TRENDING_ANIME } from "@/lib/mock-data";
import { tmdbImage, formatRating } from "@/lib/utils";

async function getHomeData() {
  try {
    const [trendingMovies, trendingTV, trendingAnime] = await Promise.all([
      getTMDBTrending("movie", "week").catch(() => TRENDING_MOVIES),
      getTMDBTrending("tv", "week").catch(() => TRENDING_TV),
      getTrendingAnime(1, 20).catch(() => TRENDING_ANIME),
    ]);
    return { trendingMovies, trendingTV, trendingAnime };
  } catch {
    return { trendingMovies: TRENDING_MOVIES, trendingTV: TRENDING_TV, trendingAnime: TRENDING_ANIME };
  }
}

export default async function HomePage() {
  const { trendingMovies, trendingTV, trendingAnime } = await getHomeData();

  const heroItem = trendingAnime[0] || trendingMovies[0] || trendingTV[0];
  const heroBackdrop = heroItem?.backdropPath?.startsWith("http")
    ? heroItem.backdropPath
    : tmdbImage(heroItem?.backdropPath, "original");

  const topReleases = [...trendingAnime.slice(0, 4), ...trendingMovies.slice(0, 4), ...trendingTV.slice(0, 2)]
    .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
    .slice(0, 8);

  return (
    <div className="min-h-screen bg-black">

      {/* ============ HERO BANNER ============ */}
      {heroItem && (
        <section className="relative h-[65vh] min-h-[500px] flex items-end">
          <div className="absolute inset-0">
            {heroItem.backdropPath && (
              <Image
                src={heroBackdrop}
                alt={heroItem.title}
                fill
                className="object-cover"
                priority
                sizes="100vw"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 container mx-auto max-w-[1400px] pb-16 px-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/5 backdrop-blur-sm mb-4">
                <TrendingUp className="h-3 w-3 text-white" />
                <span className="text-[9px] font-extralight text-white uppercase tracking-[0.2em]">#1 Trending</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-extralight text-white mb-4 leading-[1.1]">
                {heroItem.title}
              </h1>

              {heroItem.overview && (
                <p className="text-[12px] text-[#909090] mb-6 line-clamp-2 leading-[1.8] font-extralight">
                  {heroItem.overview}
                </p>
              )}

              <div className="flex items-center gap-4 mb-8 text-[12px] text-[#707070] font-extralight">
                {heroItem.ratings[0] && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fbbf24]" />
                    <span className="font-extralight text-white">{formatRating(heroItem.ratings[0].score, heroItem.ratings[0].maxScore)}</span>
                  </div>
                )}
                {heroItem.year && <span>{heroItem.year}</span>}
                {heroItem.genres[0] && <span>{heroItem.genres[0].name}</span>}
              </div>

              <div className="flex items-center gap-3">
                <Link href={`/title/${heroItem.id}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black font-extralight text-[12px] hover:bg-[#e0e0e0] transition-colors">
                  <Play className="h-3.5 w-3.5 fill-black" />
                  Details
                </Link>
                <Link href={`/title/${heroItem.id}`} className="inline-flex items-center px-5 py-2.5 rounded-lg bg-white/5 backdrop-blur-sm text-white font-extralight text-[12px] hover:bg-white/10 transition-colors">
                  More Info
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============ TOP 10 SECTIONS - 3 Columns, 5 Items Each, Scrollable ============ */}
      <section className="py-32 px-6">
        <div className="container mx-auto max-w-[1400px]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

            {/* Top 10 Anime */}
            {trendingAnime.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-[13px] font-extralight text-white tracking-tight">Top 10 Anime</h2>
                  <Link href="/anime" className="text-[10px] font-extralight text-[#505050] hover:text-white transition-colors uppercase tracking-[0.2em]">
                    View All
                  </Link>
                </div>
                <div className="space-y-1 max-h-[400px] overflow-y-auto scrollbar-thin pr-2">
                  {trendingAnime.slice(0, 10).map((item, i) => (
                    <TitleCard key={item.id} item={item} variant="list" showRank={i + 1} />
                  ))}
                </div>
              </div>
            )}

            {/* Top 10 Movies */}
            {trendingMovies.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-[13px] font-extralight text-white tracking-tight">Top 10 Movies</h2>
                  <Link href="/movies" className="text-[10px] font-extralight text-[#505050] hover:text-white transition-colors uppercase tracking-[0.2em]">
                    View All
                  </Link>
                </div>
                <div className="space-y-1 max-h-[400px] overflow-y-auto scrollbar-thin pr-2">
                  {trendingMovies.slice(0, 10).map((item, i) => (
                    <TitleCard key={item.id} item={item} variant="list" showRank={i + 1} />
                  ))}
                </div>
              </div>
            )}

            {/* Top 10 TV Shows */}
            {trendingTV.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-[13px] font-extralight text-white tracking-tight">Top 10 Shows</h2>
                  <Link href="/tv-shows" className="text-[10px] font-extralight text-[#505050] hover:text-white transition-colors uppercase tracking-[0.2em]">
                    View All
                  </Link>
                </div>
                <div className="space-y-1 max-h-[400px] overflow-y-auto scrollbar-thin pr-2">
                  {trendingTV.slice(0, 10).map((item, i) => (
                    <TitleCard key={item.id} item={item} variant="list" showRank={i + 1} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============ TOP NEW RELEASES - Horizontal Scroll ============ */}
      {topReleases.length > 0 && (
        <section className="py-28 px-6 border-t border-[#0a0a0a]">
          <div className="container mx-auto max-w-[1400px]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[12px] font-extralight text-white tracking-tight">Top New Releases</h2>
              <span className="text-[9px] text-[#303030] font-extralight uppercase tracking-[0.2em]">This Week</span>
            </div>

            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2" style={{ scrollbarWidth: "none" }}>
              {topReleases.map((item, i) => {
                const backdrop = item.backdropPath?.startsWith("http")
                  ? item.backdropPath
                  : tmdbImage(item.backdropPath, "w780");
                const topRating = item.ratings[0];
                return (
                  <Link
                    key={item.id}
                    href={`/title/${item.id}`}
                    className="group relative flex-shrink-0 w-[320px] sm:w-[380px] h-[200px] sm:h-[220px] rounded-lg overflow-hidden bg-[#0a0a0a]"
                  >
                    {item.backdropPath && (
                      <Image src={backdrop} alt={item.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="380px" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />

                    <div className="absolute top-3 left-3 text-[9px] font-extralight text-white bg-black/60 backdrop-blur-sm rounded px-2 py-0.5">
                      #{i + 1}
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="text-[8px] text-[#707070] uppercase tracking-[0.2em] mb-1 font-extralight">
                        {item.type === "anime" ? "Anime" : item.type === "tv" ? "TV Show" : "Movie"}
                      </p>
                      <h3 className="text-[13px] font-extralight text-white leading-tight line-clamp-1 mb-1.5">
                        {item.title}
                      </h3>
                      <div className="flex items-center gap-3 text-[9px] text-[#707070] font-extralight">
                        {topRating && (
                          <div className="flex items-center gap-1">
                            <Star className="h-2.5 w-2.5 fill-[#fbbf24] text-[#fbbf24]" />
                            <span className="text-white font-extralight">{formatRating(topRating.score, topRating.maxScore)}</span>
                          </div>
                        )}
                        {item.year && <span>{item.year}</span>}
                        {item.genres[0] && <span>{item.genres[0].name}</span>}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============ TRENDING SECTIONS - Horizontal Scrollers ============ */}
      <section className="py-28 border-t border-[#0a0a0a]">
        <div className="container mx-auto max-w-[1400px] space-y-32">

          {trendingAnime.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-6 px-6">
                <h2 className="text-[12px] font-extralight text-white tracking-tight">Trending Anime</h2>
                <Link href="/anime" className="text-[10px] font-extralight text-[#505050] hover:text-white transition-colors uppercase tracking-[0.2em]">
                  View All
                </Link>
              </div>
              <div className="px-2">
                <InfiniteScroller items={trendingAnime.slice(0, 15)} speed="normal" direction="left" />
              </div>
            </div>
          )}

          {trendingMovies.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-6 px-6">
                <h2 className="text-[12px] font-extralight text-white tracking-tight">Trending Movies</h2>
                <Link href="/movies" className="text-[10px] font-extralight text-[#505050] hover:text-white transition-colors uppercase tracking-[0.2em]">
                  View All
                </Link>
              </div>
              <div className="px-2">
                <InfiniteScroller items={trendingMovies.slice(0, 15)} speed="normal" direction="right" />
              </div>
            </div>
          )}

          {trendingTV.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-6 px-6">
                <h2 className="text-[12px] font-extralight text-white tracking-tight">Trending TV Shows</h2>
                <Link href="/tv-shows" className="text-[10px] font-extralight text-[#505050] hover:text-white transition-colors uppercase tracking-[0.2em]">
                  View All
                </Link>
              </div>
              <div className="px-2">
                <InfiniteScroller items={trendingTV.slice(0, 15)} speed="slow" direction="left" />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
