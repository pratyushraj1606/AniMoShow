import { NextRequest, NextResponse } from "next/server";
import { getTrending, getTopRated } from "@/lib/tmdb";
import { getTrendingAnime } from "@/lib/anilist";
import { getMockTrending, getMockByType } from "@/lib/mock-data";
import type { TitleCard } from "@/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "all";

  const hasApiKey =
    !!process.env.TMDB_API_KEY &&
    process.env.TMDB_API_KEY !== "your_tmdb_api_key_here";

  // No API key — use mock data
  if (!hasApiKey) {
    if (type === "movie" || type === "tv" || type === "anime") {
      return NextResponse.json({ results: getMockByType(type) });
    }
    return NextResponse.json({ results: getMockTrending() });
  }

  try {
    const results: TitleCard[] = [];

    if (type === "anime") {
      // Anime only from AniList
      try {
        const anime = await getTrendingAnime(1, 20);
        results.push(...anime);
      } catch {
        return NextResponse.json({ results: getMockByType("anime") });
      }
    } else if (type === "movie" || type === "tv") {
      // Specific type from TMDB
      const data = await getTopRated(type);
      results.push(...data);
    } else {
      // All — mix of TMDB trending + anime
      const [trending, anime] = await Promise.allSettled([
        getTrending("all", "week"),
        getTrendingAnime(1, 10),
      ]);

      if (trending.status === "fulfilled") results.push(...trending.value);
      if (anime.status === "fulfilled") results.push(...anime.value);
    }

    if (results.length === 0) {
      // Fallback
      if (type === "movie" || type === "tv" || type === "anime") {
        return NextResponse.json({ results: getMockByType(type) });
      }
      return NextResponse.json({ results: getMockTrending() });
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Trending error:", error);
    if (type === "movie" || type === "tv" || type === "anime") {
      return NextResponse.json({ results: getMockByType(type) });
    }
    return NextResponse.json({ results: getMockTrending() });
  }
}
