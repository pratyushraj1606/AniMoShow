import { NextRequest, NextResponse } from "next/server";
import { searchMulti } from "@/lib/tmdb";
import { searchAnime } from "@/lib/anilist";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  if (!query.trim() || query.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  const hasApiKey =
    !!process.env.TMDB_API_KEY &&
    process.env.TMDB_API_KEY !== "your_tmdb_api_key_here";

  if (!hasApiKey) {
    return NextResponse.json({ suggestions: [] });
  }

  try {
    const suggestions: { id: string; title: string; type: string; year?: number; posterPath: string | null }[] = [];

    const [tmdbResults, animeResults] = await Promise.all([
      searchMulti(query, 1).catch(() => ({ results: [], totalResults: 0, totalPages: 0 })),
      searchAnime(query, 1).catch(() => ({ results: [], totalResults: 0, totalPages: 0 })),
    ]);

    for (const item of tmdbResults.results.slice(0, 4)) {
      suggestions.push({
        id: item.id,
        title: item.title,
        type: item.type === "tv" ? "TV Show" : "Movie",
        year: item.year,
        posterPath: item.posterPath,
      });
    }

    for (const item of animeResults.results.slice(0, 3)) {
      suggestions.push({
        id: item.id,
        title: item.title,
        type: "Anime",
        year: item.year,
        posterPath: item.posterPath,
      });
    }

    return NextResponse.json({ suggestions: suggestions.slice(0, 7) });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
