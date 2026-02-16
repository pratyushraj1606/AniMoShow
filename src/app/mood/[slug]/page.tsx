import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MOODS } from "@/lib/constants";
import TitleCard from "@/components/shared/TitleCard";
import { notFound } from "next/navigation";
import MoodSearchBar from "@/components/mood/MoodSearchBar";
import { getTrending } from "@/lib/tmdb";
import { getTrendingAnime } from "@/lib/anilist";
import type { TitleCard as TitleCardType } from "@/types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const MOOD_GENRE_MAP: Record<string, { movieGenres: number[]; tvGenres: number[] }> = {
  "feel-good": { movieGenres: [35, 10751], tvGenres: [35, 10751] },
  "mind-bending": { movieGenres: [53, 9648, 878], tvGenres: [9648, 10765] },
  "ugly-cry": { movieGenres: [18, 10749], tvGenres: [18] },
  "edge-of-seat": { movieGenres: [28, 53], tvGenres: [10759, 80] },
  "cozy-night": { movieGenres: [10749, 35], tvGenres: [35, 18] },
  "epic-adventure": { movieGenres: [12, 14], tvGenres: [10759, 10765] },
  "dark-deep": { movieGenres: [80, 53, 27], tvGenres: [80, 9648] },
  "laugh-out-loud": { movieGenres: [35], tvGenres: [35] },
};

async function getMoodContent(slug: string): Promise<TitleCardType[]> {
  try {
    const [trendingAll, trendingAnime] = await Promise.all([
      getTrending("all", "week").catch(() => [] as TitleCardType[]),
      getTrendingAnime(1, 20).catch(() => [] as TitleCardType[]),
    ]);

    const allContent = [...trendingAll, ...trendingAnime];
    const moodGenres = MOOD_GENRE_MAP[slug];

    if (!moodGenres) return allContent.slice(0, 12);

    const relevantGenreIds = new Set([...moodGenres.movieGenres, ...moodGenres.tvGenres]);
    const filtered = allContent.filter((item) =>
      item.genres.some((g) => relevantGenreIds.has(g.id))
    );

    if (filtered.length >= 6) return filtered.slice(0, 12);
    return allContent.slice(0, 12);
  } catch {
    return [];
  }
}

export default async function MoodPage({ params }: PageProps) {
  const { slug } = await params;
  const mood = MOODS.find((m) => m.slug === slug);

  if (!mood) {
    notFound();
  }

  const moodContent = await getMoodContent(slug);

  return (
    <div className="pt-20 pb-16 px-6">
      <div className="mx-auto max-w-[1400px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[12px] text-[#606060] hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="h-3 w-3" />
          Back
        </Link>

        <div className="mb-12">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">{mood.emoji}</span>
            <h1 className="text-2xl font-light text-white tracking-tight">
              {mood.name}
            </h1>
          </div>
          <p className="text-[13px] text-[#505050] max-w-xl">
            {mood.description} — or describe exactly what you&apos;re feeling for AI-powered results.
          </p>
        </div>

        {/* AI Mood Search */}
        <div className="mb-16">
          <MoodSearchBar initialMood={mood.keywords.join(", ")} moodName={mood.name} />
        </div>

        {/* Mood-Matched Content */}
        {moodContent.length > 0 && (
          <div>
            <h2 className="text-[11px] font-medium text-[#606060] uppercase tracking-[0.2em] mb-6">
              Popular for {mood.name}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {moodContent.map((item) => (
                <TitleCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
