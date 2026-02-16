import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildEmbeddingText, generateEmbeddings } from "@/lib/ai/embeddings";
import { getTrending, getTopRated } from "@/lib/tmdb";
import { getTrendingAnime } from "@/lib/anilist";
import type { TitleCard } from "@/types";

/**
 * POST /api/embeddings/seed
 * 
 * Seeds the database with titles and their embeddings.
 * This is meant to be called once (or periodically) to populate
 * the recommendation engine.
 * 
 * Requires: TMDB_API_KEY, OPENAI_API_KEY, Supabase configured
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limit — 2 per hour
    const { rateLimit, getClientIP, RATE_LIMITS } = await import("@/lib/rate-limit");
    const ip = getClientIP(request);
    const limit = rateLimit(ip, RATE_LIMITS.seed);
    if (!limit.success) {
      return NextResponse.json({ error: "Seed rate limited. Try again later." }, { status: 429 });
    }

    // Validate keys
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your_openai_key_here") {
      return NextResponse.json({ error: "OPENAI_API_KEY is required" }, { status: 400 });
    }

    const hasTMDB = process.env.TMDB_API_KEY && process.env.TMDB_API_KEY !== "your_tmdb_api_key_here";

    const supabase = await createClient();

    // Step 1: Fetch titles from APIs
    const allTitles: TitleCard[] = [];

    if (hasTMDB) {
      const [trending, topMovies, topTV] = await Promise.allSettled([
        getTrending("all", "week"),
        getTopRated("movie"),
        getTopRated("tv"),
      ]);

      if (trending.status === "fulfilled") allTitles.push(...trending.value);
      if (topMovies.status === "fulfilled") allTitles.push(...topMovies.value);
      if (topTV.status === "fulfilled") allTitles.push(...topTV.value);
    }

    // AniList (no key needed)
    try {
      const anime = await getTrendingAnime(1, 30);
      allTitles.push(...anime);
    } catch (e) {
      console.error("AniList fetch failed:", e);
    }

    // Deduplicate
    const unique = Array.from(new Map(allTitles.map((t) => [t.id, t])).values());

    if (unique.length === 0) {
      return NextResponse.json({ error: "No titles fetched. Check API keys." }, { status: 400 });
    }

    // Step 2: Insert titles into database
    const titleRows = unique.map((t) => ({
      id: t.id,
      type: t.type,
      title: t.title,
      overview: t.overview,
      poster_path: t.posterPath,
      backdrop_path: t.backdropPath,
      year: t.year,
      genres: t.genres,
      popularity: t.popularity || 0,
    }));

    const { error: insertError } = await supabase
      .from("titles")
      .upsert(titleRows, { onConflict: "id" });

    if (insertError) {
      console.error("Title insert error:", insertError);
      return NextResponse.json({ error: `Failed to insert titles: ${insertError.message}` }, { status: 500 });
    }

    // Step 3: Insert ratings
    const ratingRows = unique.flatMap((t) =>
      t.ratings.map((r) => ({
        title_id: t.id,
        source: r.source,
        score: r.score,
        max_score: r.maxScore,
        vote_count: r.voteCount || null,
      }))
    );

    if (ratingRows.length > 0) {
      await supabase
        .from("title_ratings")
        .upsert(ratingRows, { onConflict: "title_id,source" });
    }

    // Step 4: Generate embeddings
    const textsToEmbed = unique.map((t) =>
      buildEmbeddingText({
        title: t.title,
        type: t.type,
        overview: t.overview,
        genres: t.genres,
        year: t.year,
        averageRating: t.averageRating,
      })
    );

    const embeddings = await generateEmbeddings(textsToEmbed);

    // Step 5: Insert embeddings
    const embeddingRows = unique.map((t, i) => ({
      title_id: t.id,
      embedding: JSON.stringify(embeddings[i]),
    }));

    const { error: embError } = await supabase
      .from("title_embeddings")
      .upsert(embeddingRows, { onConflict: "title_id" });

    if (embError) {
      console.error("Embedding insert error:", embError);
      return NextResponse.json({ error: `Failed to insert embeddings: ${embError.message}` }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      seeded: unique.length,
      message: `Successfully seeded ${unique.length} titles with embeddings.`,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: `Seed failed: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 }
    );
  }
}
