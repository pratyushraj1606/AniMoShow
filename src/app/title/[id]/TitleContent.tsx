import Image from "next/image";
import Link from "next/link";
import { Film, Tv, Clapperboard, ArrowLeft, Play, ExternalLink } from "lucide-react";
import { cn, tmdbImage, formatRating, getRatingColor } from "@/lib/utils";
import { RATING_SOURCES } from "@/lib/constants";
import ContentRow from "@/components/shared/ContentRow";
import TitleActions from "@/components/user/TitleActions";
import StreamingBadges from "@/components/shared/StreamingBadges";
import CommentSection from "@/components/title/CommentSection";
import { getMovieDetails, getTVDetails } from "@/lib/tmdb";
import { getAnimeDetails } from "@/lib/anilist";
import { FEATURED_ITEMS, TRENDING_MOVIES, TRENDING_TV, TRENDING_ANIME } from "@/lib/mock-data";
import type { ContentType, TitleCard, RatingSource, Title } from "@/types";

function findMockTitle(id: string): TitleCard | undefined {
  const all = [...FEATURED_ITEMS, ...TRENDING_MOVIES, ...TRENDING_TV, ...TRENDING_ANIME];
  return all.find((item) => item.id === id);
}

function getSimilarMock(type: ContentType): TitleCard[] {
  switch (type) {
    case "movie": return TRENDING_MOVIES.slice(0, 8);
    case "tv": return TRENDING_TV.slice(0, 8);
    case "anime": return TRENDING_ANIME.slice(0, 8);
  }
}

async function fetchTitle(id: string): Promise<{ title: Title | null; card: TitleCard | null }> {
  const mock = findMockTitle(id);

  // Try AniList
  if (id.startsWith("anilist-")) {
    const numericId = parseInt(id.replace("anilist-", ""));
    if (!isNaN(numericId)) {
      try {
        const data = await getAnimeDetails(numericId);
        return { title: data, card: null };
      } catch (e) {
        console.error(`AniList fetch failed for ${numericId}:`, e);
      }
    }
  }

  // Try TMDB Movie
  if (id.startsWith("tmdb-movie-")) {
    const numericId = parseInt(id.replace("tmdb-movie-", ""));
    if (!isNaN(numericId)) {
      try {
        const data = await getMovieDetails(numericId);
        return { title: data, card: null };
      } catch (e) {
        console.error(`TMDB movie fetch failed for ${numericId}:`, e);
      }
    }
  }

  // Try TMDB TV
  if (id.startsWith("tmdb-tv-")) {
    const numericId = parseInt(id.replace("tmdb-tv-", ""));
    if (!isNaN(numericId)) {
      try {
        const data = await getTVDetails(numericId);
        return { title: data, card: null };
      } catch (e) {
        console.error(`TMDB TV fetch failed for ${numericId}:`, e);
      }
    }
  }

  // Fallback to mock data
  if (mock) return { title: null, card: mock };
  return { title: null, card: null };
}

const typeConfig = {
  movie: { icon: Film, label: "Movie" },
  tv: { icon: Tv, label: "TV Show" },
  anime: { icon: Clapperboard, label: "Anime" },
};

function titleToCard(title: Title): TitleCard {
  return {
    id: title.id,
    type: title.type,
    title: title.title,
    posterPath: title.posterPath,
    backdropPath: title.backdropPath,
    year: title.year,
    genres: title.genres,
    ratings: title.ratings,
    averageRating: title.averageRating,
    overview: title.overview,
    popularity: title.popularity,
  };
}

export default async function TitleContent({ id }: { id: string }) {
  const { title: liveTitle, card: mockCard } = await fetchTitle(id);

  const displayTitle = liveTitle?.title || mockCard?.title;
  const displayType = liveTitle?.type || mockCard?.type || "movie";
  const displayYear = liveTitle?.year || mockCard?.year;
  const displayOverview = liveTitle?.overview || mockCard?.overview || "";
  const displayGenres = liveTitle?.genres || mockCard?.genres || [];
  const displayPoster = liveTitle?.posterPath || mockCard?.posterPath;
  const displayBackdrop = liveTitle?.backdropPath || mockCard?.backdropPath;
  const displayRatings: RatingSource[] = liveTitle?.ratings || mockCard?.ratings || [];
  const displaySimilar = liveTitle?.similar || getSimilarMock(displayType as ContentType).filter(s => s.id !== id);
  const displayCast = liveTitle?.cast;
  const displayStudio = liveTitle?.studio;
  const displayTagline = liveTitle?.tagline;
  const displayRuntime = liveTitle?.runtime;
  const displayEpisodes = liveTitle?.episodeCount;
  const displaySeasons = liveTitle?.seasonCount;
  const displayTrailer = liveTitle?.trailer;
  const displayTags = liveTitle?.tags;

  if (!displayTitle) {
    const source = id.startsWith("anilist-") ? "AniList" : id.startsWith("tmdb-") ? "TMDB" : "Unknown";
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#141414] border border-[#2a2a2a] flex items-center justify-center">
            <Film className="h-7 w-7 text-[#707070]" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">Couldn&apos;t Load Title</h1>
          <p className="text-sm text-[#a0a0a0] mb-2">
            We tried fetching from {source} but the request failed.
          </p>
          <p className="text-xs text-[#707070] mb-6">
            This could be a network issue, rate limiting, or an invalid ID. Try refreshing the page.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141414] border border-[#2a2a2a] text-white text-sm font-medium hover:border-[#404040] transition-colors">
              <ArrowLeft className="h-4 w-4" /> Home
            </Link>
            <Link href={`/title/${id}`} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black text-sm font-semibold hover:bg-[#e0e0e0] transition-colors">
              Retry
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const config = typeConfig[displayType as keyof typeof typeConfig] || typeConfig.movie;
  const TypeIcon = config.icon;

  const isExternalPoster = displayPoster?.startsWith("http");
  const posterSrc = isExternalPoster ? displayPoster! : tmdbImage(displayPoster ?? null, "w500");
  const isExternalBackdrop = displayBackdrop?.startsWith("http");
  const backdropSrc = isExternalBackdrop ? displayBackdrop! : tmdbImage(displayBackdrop ?? null, "original");

  const cardForAI: TitleCard = liveTitle
    ? titleToCard(liveTitle)
    : mockCard || {
        id, type: displayType as ContentType, title: displayTitle, posterPath: displayPoster || null,
        backdropPath: displayBackdrop || null, year: displayYear, genres: displayGenres,
        ratings: displayRatings, averageRating: displayRatings[0]?.score, overview: displayOverview, popularity: 0,
      };

  return (
    <div className="min-h-screen bg-black">
      {/* Backdrop */}
      <div className="relative h-[50vh] min-h-[400px] w-full overflow-hidden">
        {displayBackdrop ? (
          <Image src={backdropSrc} alt={displayTitle} fill className="object-cover object-top" priority sizes="100vw" />
        ) : (
          <div className="absolute inset-0 bg-[#0a0a0a]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
      </div>

      {/* Content */}
      <div className="relative -mt-48 pb-24">
        <div className="mx-auto max-w-[1100px] px-6">

          {/* Back */}
          <Link href="/" className="inline-flex items-center gap-2 text-[12px] text-[#606060] hover:text-white transition-colors mb-12 font-light group">
            <ArrowLeft className="h-3 w-3 group-hover:-translate-x-1 transition-transform" />
            Back
          </Link>

          {/* Main layout */}
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-14">

            {/* Poster */}
            <div className="shrink-0 mx-auto lg:mx-0">
              <div className="relative w-[200px] sm:w-[240px] aspect-[2/3] rounded-lg overflow-hidden bg-[#141414] shadow-2xl">
                {displayPoster ? (
                  <Image src={posterSrc} alt={displayTitle} fill className="object-cover" sizes="240px" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]">
                    <TypeIcon className="h-12 w-12 text-[#2a2a2a]" />
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 space-y-0">

              {/* Type + Meta line */}
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#606060] mb-6 font-light">
                <span className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-normal uppercase tracking-[0.15em]",
                  displayType === "anime" && "bg-[#f472b6]/10 text-[#f472b6]",
                  displayType === "movie" && "bg-[#4a9eff]/10 text-[#4a9eff]",
                  displayType === "tv" && "bg-[#4ade80]/10 text-[#4ade80]"
                )}>
                  <TypeIcon className="h-2.5 w-2.5" />
                  {config.label}
                </span>
                {displayYear && <span>{displayYear}</span>}
                {displayStudio && <><span className="text-[#2a2a2a]">·</span><span>{displayStudio}</span></>}
                {displayRuntime && <><span className="text-[#2a2a2a]">·</span><span>{displayRuntime} min</span></>}
                {displayEpisodes && (
                  <><span className="text-[#2a2a2a]">·</span><span>{displayEpisodes} eps{displaySeasons ? ` · ${displaySeasons} seasons` : ""}</span></>
                )}
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl font-extralight text-white leading-[1.15] mb-8">
                {displayTitle}
              </h1>

              {/* Tagline */}
              {displayTagline && (
                <p className="text-[12px] text-[#505050] italic mb-10 font-extralight">{displayTagline}</p>
              )}

              {/* Genres row */}
              {displayGenres.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5 mb-10">
                  {displayGenres.map((genre) => (
                    <Link key={genre.id} href={`/genre/${genre.slug}`}
                      className="rounded-lg bg-black px-3.5 py-2 text-[10px] text-[#808080] hover:text-white transition-colors font-extralight border border-[#1a1a1a] hover:border-[#2a2a2a]">
                      {genre.name}
                    </Link>
                  ))}
                  {displayTags && displayTags.slice(0, 3).map((tag) => (
                    <span key={tag} className="rounded-lg bg-black px-3.5 py-2 text-[9px] text-[#404040] font-extralight border border-[#0a0a0a]">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Ratings */}
              {displayRatings.length > 0 && (
                <div className="flex flex-wrap gap-6 mb-12">
                  {displayRatings.map((rating) => {
                    const ratingConfig = RATING_SOURCES[rating.source];
                    if (!ratingConfig) return null;
                    return (
                      <div key={rating.source} className="flex items-center gap-3">
                        <span className="text-xl">{ratingConfig.icon}</span>
                        <div>
                          <div className="flex items-baseline gap-1">
                            <span className={cn("text-xl font-light", getRatingColor(rating.score, rating.maxScore))}>
                              {formatRating(rating.score, rating.maxScore)}
                            </span>
                            <span className="text-[10px] text-[#404040] font-light">/ {rating.maxScore}</span>
                          </div>
                          <p className="text-[9px] text-[#606060] font-light uppercase tracking-wider">{ratingConfig.label}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Synopsis */}
              {displayOverview && (
                <div className="mb-12">
                  <h2 className="text-[10px] font-light text-[#505050] uppercase tracking-[0.2em] mb-4">Synopsis</h2>
                  <p className="text-[13px] text-[#b0b0b0] leading-[1.9] max-w-2xl font-light">{displayOverview}</p>
                </div>
              )}

              {/* Cast */}
              {displayCast && displayCast.length > 0 && (
                <div className="mb-12">
                  <h2 className="text-[10px] font-light text-[#505050] uppercase tracking-[0.2em] mb-4">Cast</h2>
                  <div className="flex flex-wrap gap-2.5">
                    {displayCast.slice(0, 8).map((member) => (
                      <div key={member.id} className="bg-[#0a0a0a] rounded px-3 py-2 border border-[#1a1a1a]">
                        <p className="text-[11px] text-[#d0d0d0] font-light">{member.name}</p>
                        <p className="text-[9px] text-[#505050] font-light">{member.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Trailer */}
              {displayTrailer && (
                <div className="mb-12">
                  <a
                    href={displayTrailer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-lg bg-[#4a9eff] hover:bg-[#3b8eef] text-white transition-all text-[11px] font-extralight"
                  >
                    <Play className="h-3.5 w-3.5 fill-white" />
                    Watch Trailer
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {/* Streaming */}
              <div className="mb-12">
                <h2 className="text-[10px] font-light text-[#505050] uppercase tracking-[0.2em] mb-4">Watch On</h2>
                <StreamingBadges
                  titleId={id}
                  type={displayType as ContentType}
                  title={displayTitle}
                  year={displayYear}
                />
              </div>

              {/* Actions */}
              <div className="pt-4">
                <TitleActions item={cardForAI} />
              </div>
            </div>
          </div>

          {/* Similar */}
          {displaySimilar && displaySimilar.length > 0 && (
            <div className="mt-20 pt-10 border-t border-[#141414]">
              <ContentRow title="More Like This" items={displaySimilar} />
            </div>
          )}

          {/* Comments */}
          <div className="mt-20 pt-10 border-t border-[#141414]">
            <CommentSection titleId={id} titleName={displayTitle} />
          </div>
        </div>
      </div>
    </div>
  );
}
