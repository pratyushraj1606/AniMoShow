import { Suspense } from "react";
import { Metadata } from "next";
import TitleContent from "./TitleContent";
import { getMovieDetails, getTVDetails } from "@/lib/tmdb";
import { getAnimeDetails } from "@/lib/anilist";
import { tmdbImage } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

/**
 * Dynamic metadata for SEO — each title page gets unique meta tags,
 * OpenGraph images, and Twitter cards.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;

  let title = "AniMoShow";
  let description = "Discover what to watch with AI-powered recommendations.";
  let image: string | null = null;
  let type: "movie" | "tv" | "anime" = "movie";

  try {
    if (id.startsWith("anilist-")) {
      const numericId = parseInt(id.replace("anilist-", ""));
      if (!isNaN(numericId)) {
        const data = await getAnimeDetails(numericId);
        title = `${data.title} — AniMoShow`;
        description = data.overview?.slice(0, 160) || `Watch ${data.title} — AI recommendations and ratings on AniMoShow.`;
        image = data.backdropPath || data.posterPath;
        type = "anime";
      }
    } else if (id.startsWith("tmdb-movie-")) {
      const numericId = parseInt(id.replace("tmdb-movie-", ""));
      if (!isNaN(numericId)) {
        const data = await getMovieDetails(numericId);
        title = `${data.title}${data.year ? ` (${data.year})` : ""} — AniMoShow`;
        description = data.overview?.slice(0, 160) || `${data.title} — ratings, reviews, and AI analysis on AniMoShow.`;
        image = data.backdropPath || data.posterPath;
        type = "movie";
      }
    } else if (id.startsWith("tmdb-tv-")) {
      const numericId = parseInt(id.replace("tmdb-tv-", ""));
      if (!isNaN(numericId)) {
        const data = await getTVDetails(numericId);
        title = `${data.title}${data.year ? ` (${data.year})` : ""} — AniMoShow`;
        description = data.overview?.slice(0, 160) || `${data.title} — ratings, reviews, and AI analysis on AniMoShow.`;
        image = data.backdropPath || data.posterPath;
        type = "tv";
      }
    }
  } catch {
    // Fall through to defaults
  }

  const imageUrl = image?.startsWith("http") ? image : image ? tmdbImage(image, "w1280") : null;

  const typeLabel = type === "anime" ? "Anime" : type === "tv" ? "TV Show" : "Movie";

  return {
    title,
    description,
    keywords: [`${typeLabel}`, "rating", "review", "recommendation", "AniMoShow", "what to watch"],
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "AniMoShow",
      ...(imageUrl && {
        images: [
          {
            url: imageUrl,
            width: 1280,
            height: 720,
            alt: title,
          },
        ],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(imageUrl && { images: [imageUrl] }),
    },
  };
}

export default async function TitlePage({ params }: PageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<TitleSkeleton />}>
      <TitleContent id={id} />
    </Suspense>
  );
}

function TitleSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="relative h-[40vh] min-h-[320px] w-full bg-[#0a0a0a] animate-pulse" />
      <div className="relative -mt-48 pb-12">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-12">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="w-[200px] aspect-[2/3] rounded-lg bg-[#141414] animate-pulse shrink-0 mx-auto lg:mx-0" />
            <div className="flex-1 space-y-4">
              <div className="h-4 w-32 bg-[#141414] rounded animate-pulse" />
              <div className="h-10 w-80 bg-[#141414] rounded animate-pulse" />
              <div className="h-3 w-64 bg-[#141414] rounded animate-pulse" />
              <div className="h-20 w-full max-w-lg bg-[#141414] rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
