import { NextRequest, NextResponse } from "next/server";
import { searchMulti } from "@/lib/tmdb";
import { searchAnime } from "@/lib/anilist";
import { searchMock } from "@/lib/mock-data";
import type { TitleCard } from "@/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const type = searchParams.get("type") || "all";
  const page = parseInt(searchParams.get("page") || "1");

  if (!query.trim()) {
    return NextResponse.json({ results: [], totalResults: 0 });
  }

  const hasApiKey =
    !!process.env.TMDB_API_KEY &&
    process.env.TMDB_API_KEY !== "your_tmdb_api_key_here";

  if (!hasApiKey) {
    let results = searchMock(query);
    if (type !== "all") {
      results = results.filter((r) => r.type === type);
    }
    return NextResponse.json({ results, totalResults: results.length });
  }

  try {
    const results: TitleCard[] = [];

    // Search TMDB for movies/TV
    if (type === "all" || type === "movie" || type === "tv") {
      try {
        const tmdbResults = await searchMulti(query, page);
        let filtered = tmdbResults.results;
        if (type !== "all") {
          filtered = filtered.filter((r) => r.type === type);
        }
        results.push(...filtered);
      } catch (e) {
        console.error("TMDB search error:", e);
      }
    }

    // Search AniList for anime
    if (type === "all" || type === "anime") {
      try {
        const animeResults = await searchAnime(query, page);
        results.push(...animeResults.results);
      } catch (e) {
        console.error("AniList search error:", e);
      }
    }

    // Sort by popularity
    results.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

    return NextResponse.json({
      results,
      totalResults: results.length,
    });
  } catch (error) {
    console.error("Search error:", error);
    let results = searchMock(query);
    if (type !== "all") {
      results = results.filter((r) => r.type === type);
    }
    return NextResponse.json({ results, totalResults: results.length });
  }
}
