import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GENRES } from "@/lib/constants";
import TitleCard from "@/components/shared/TitleCard";
import { notFound } from "next/navigation";
import { discoverByGenre } from "@/lib/tmdb";
import { getPopularAnimeByGenre } from "@/lib/anilist";
import type { TitleCard as TitleCardType } from "@/types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const GENRE_NAME_TO_ANILIST: Record<string, string> = {
  action: "Action",
  adventure: "Adventure",
  animation: "Animation",
  comedy: "Comedy",
  crime: "Crime",
  drama: "Drama",
  fantasy: "Fantasy",
  horror: "Horror",
  mystery: "Mystery",
  romance: "Romance",
  "sci-fi": "Sci-Fi",
  thriller: "Thriller",
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const genre = GENRES.find((g) => g.slug === slug);
  if (!genre) return { title: "Genre — AniMoShow" };

  return {
    title: `${genre.name} Movies, TV Shows & Anime — AniMoShow`,
    description: `Discover the best ${genre.name.toLowerCase()} content across movies, TV shows, and anime. AI-powered recommendations and aggregated ratings.`,
    openGraph: {
      title: `${genre.name} — AniMoShow`,
      description: `Best ${genre.name.toLowerCase()} recommendations across all mediums.`,
    },
  };
}

export default async function GenrePage({ params }: PageProps) {
  const { slug } = await params;
  const genre = GENRES.find((g) => g.slug === slug);

  if (!genre) {
    notFound();
  }

  const results: TitleCardType[] = [];

  const moviePromise = discoverByGenre(genre.id, "movie", 1).catch(() => [] as TitleCardType[]);
  const tvPromise = discoverByGenre(genre.id, "tv", 1).catch(() => [] as TitleCardType[]);

  const anilistGenre = GENRE_NAME_TO_ANILIST[slug];
  const animePromise = anilistGenre
    ? getPopularAnimeByGenre(anilistGenre, 1).catch(() => [] as TitleCardType[])
    : Promise.resolve([] as TitleCardType[]);

  const [movies, tvShows, anime] = await Promise.all([moviePromise, tvPromise, animePromise]);

  results.push(...movies.slice(0, 8), ...tvShows.slice(0, 8), ...anime.slice(0, 8));
  results.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

  const movieCount = movies.length;
  const tvCount = tvShows.length;
  const animeCount = anime.length;

  return (
    <div className="pt-20 pb-16 px-6">
      <div className="mx-auto max-w-[1400px]">
        <Link
          href="/genres"
          className="inline-flex items-center gap-1.5 text-[12px] text-[#606060] hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="h-3 w-3" />
          All Genres
        </Link>

        <div className="mb-10">
          <h1 className="text-2xl font-light text-white mb-2 tracking-tight">
            {genre.name}
          </h1>
          <p className="text-[13px] text-[#505050]">
            {movieCount + tvCount + animeCount} titles across movies, TV shows, and anime
          </p>
        </div>

        {/* Sections */}
        {movies.length > 0 && (
          <section className="mb-14">
            <h2 className="text-[11px] font-medium text-[#606060] uppercase tracking-[0.2em] mb-5">
              Movies
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {movies.slice(0, 12).map((item) => (
                <TitleCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {tvShows.length > 0 && (
          <section className="mb-14">
            <h2 className="text-[11px] font-medium text-[#606060] uppercase tracking-[0.2em] mb-5">
              TV Shows
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {tvShows.slice(0, 12).map((item) => (
                <TitleCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {anime.length > 0 && (
          <section className="mb-14">
            <h2 className="text-[11px] font-medium text-[#606060] uppercase tracking-[0.2em] mb-5">
              Anime
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {anime.slice(0, 12).map((item) => (
                <TitleCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {results.length === 0 && (
          <div className="text-center py-20">
            <p className="text-[14px] text-[#505050]">No titles found for this genre. Check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
}
