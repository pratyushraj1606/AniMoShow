import { Metadata } from "next";
import { getAiringSchedule, type AiringScheduleItem } from "@/lib/anilist";
import ScheduleContent from "./ScheduleContent";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Release Schedule — AniMoShow",
  description: "Live release schedule for anime, movies, and TV shows. Never miss a new episode or theatrical release.",
  openGraph: {
    title: "Release Schedule — AniMoShow",
    description: "Upcoming releases for anime, movies, and TV shows.",
  },
};

const TMDB_API_KEY = process.env.TMDB_API_KEY || "";
const TMDB_BASE = process.env.TMDB_BASE_URL || "https://api.themoviedb.org/3";

export interface ScheduleItem {
  id: string;
  title: string;
  posterPath: string | null;
  date: string;
  voteAverage: number;
  overview: string;
  extra?: string;
  href: string;
}

async function getUpcomingMovies(): Promise<ScheduleItem[]> {
  if (!TMDB_API_KEY) return [];
  try {
    const now = new Date();
    const monthLater = new Date(now.getTime() + 30 * 86400000);
    const from = now.toISOString().split("T")[0];
    const to = monthLater.toISOString().split("T")[0];

    const res = await fetch(
      `${TMDB_BASE}/discover/movie?api_key=${TMDB_API_KEY}&region=US&sort_by=popularity.desc&primary_release_date.gte=${from}&primary_release_date.lte=${to}&page=1`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).slice(0, 20).map((m: { id: number; title: string; poster_path: string | null; release_date: string; overview: string; vote_average: number }) => ({
      id: `movie-${m.id}`,
      title: m.title,
      posterPath: m.poster_path ? `https://image.tmdb.org/t/p/w342${m.poster_path}` : null,
      date: m.release_date,
      voteAverage: m.vote_average,
      overview: m.overview || "",
      href: `/title/tmdb-movie-${m.id}`,
    }));
  } catch {
    return [];
  }
}

async function getUpcomingTV(): Promise<ScheduleItem[]> {
  if (!TMDB_API_KEY) return [];
  try {
    const now = new Date();
    const monthLater = new Date(now.getTime() + 30 * 86400000);
    const from = now.toISOString().split("T")[0];
    const to = monthLater.toISOString().split("T")[0];

    const res = await fetch(
      `${TMDB_BASE}/discover/tv?api_key=${TMDB_API_KEY}&sort_by=popularity.desc&first_air_date.gte=${from}&first_air_date.lte=${to}&page=1`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).slice(0, 20).map((t: { id: number; name: string; poster_path: string | null; first_air_date: string; overview: string; vote_average: number }) => ({
      id: `tv-${t.id}`,
      title: t.name,
      posterPath: t.poster_path ? `https://image.tmdb.org/t/p/w342${t.poster_path}` : null,
      date: t.first_air_date,
      voteAverage: t.vote_average,
      overview: t.overview || "",
      href: `/title/tmdb-tv-${t.id}`,
    }));
  } catch {
    return [];
  }
}

async function getAnimeSchedule(): Promise<ScheduleItem[]> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const dayInSeconds = 86400;
    const items: ScheduleItem[] = [];

    for (let i = 0; i < 14; i++) {
      const dayStart = now + i * dayInSeconds - (now % dayInSeconds);
      const dayEnd = dayStart + dayInSeconds;

      try {
        const dayItems: AiringScheduleItem[] = await getAiringSchedule(dayStart, dayEnd);
        for (const a of dayItems) {
          const dateObj = new Date(a.airingAt * 1000);
          const dateStr = dateObj.toISOString().split("T")[0];
          const timeStr = dateObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
          items.push({
            id: `anime-${a.id}`,
            title: a.media.title.english || a.media.title.romaji,
            posterPath: a.media.coverImage?.large || null,
            date: dateStr,
            voteAverage: a.media.averageScore ? a.media.averageScore / 10 : 0,
            overview: "",
            extra: `EP ${a.episode} · ${timeStr}`,
            href: `/title/anilist-${a.media.id}`,
          });
        }
      } catch {
        // skip failed day
      }
    }

    return items;
  } catch {
    return [];
  }
}

export default async function SchedulePage() {
  const [movies, tvShows, anime] = await Promise.all([
    getUpcomingMovies(),
    getUpcomingTV(),
    getAnimeSchedule(),
  ]);

  return <ScheduleContent movies={movies} tvShows={tvShows} anime={anime} />;
}
