import { NextRequest, NextResponse } from "next/server";
import { discoverWithFilters, getTrending, getTopRated } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const type = (searchParams.get("type") as "movie" | "tv") || "movie";
  const genreId = searchParams.get("genre") ? parseInt(searchParams.get("genre")!) : undefined;
  const year = searchParams.get("year") || undefined;
  const minRating = searchParams.get("rating") || undefined;
  const sortBy = searchParams.get("sort") || "popularity.desc";
  const page = parseInt(searchParams.get("page") || "1");

  try {
    const data = await discoverWithFilters(type, {
      genreId,
      year,
      minRating,
      sortBy,
      page,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("Browse API error:", error);
    
    // Fallback to trending/top rated if discover fails
    try {
      const fallback = page === 1 
        ? await getTopRated(type).catch(() => getTrending(type, "week"))
        : [];
      
      return NextResponse.json({ 
        results: fallback, 
        totalPages: 1 
      });
    } catch {
      return NextResponse.json({ results: [], totalPages: 0 });
    }
  }
}
