import { createClient } from "@/lib/supabase/server";
import { generateQueryEmbedding } from "./embeddings";
import type { TitleCard, ContentType, RatingSource } from "@/types";

interface SimilarResult {
  title_id: string;
  similarity: number;
}

/**
 * Find titles similar to a given title using pgvector.
 */
export async function findSimilarTitles(
  titleId: string,
  count: number = 10,
  filterType?: ContentType
): Promise<{ titleId: string; similarity: number }[]> {
  const supabase = await createClient();

  // Get the embedding for the source title
  const { data: sourceEmb } = await supabase
    .from("title_embeddings")
    .select("embedding")
    .eq("title_id", titleId)
    .single();

  if (!sourceEmb?.embedding) return [];

  // Call the similarity search function
  const { data, error } = await supabase.rpc("find_similar_titles", {
    query_embedding: sourceEmb.embedding,
    match_count: count + 1, // +1 because it'll match itself
    filter_type: filterType || null,
  });

  if (error || !data) return [];

  return (data as SimilarResult[])
    .filter((r) => r.title_id !== titleId)
    .slice(0, count)
    .map((r) => ({ titleId: r.title_id, similarity: r.similarity }));
}

/**
 * Find titles matching a mood/vibe description.
 */
export async function findByMood(
  moodDescription: string,
  count: number = 12,
  filterType?: ContentType
): Promise<{ titleId: string; similarity: number }[]> {
  const supabase = await createClient();
  const embedding = await generateQueryEmbedding(moodDescription);

  const { data, error } = await supabase.rpc("find_similar_titles", {
    query_embedding: embedding,
    match_count: count,
    filter_type: filterType || null,
  });

  if (error || !data) return [];

  return (data as SimilarResult[]).map((r) => ({
    titleId: r.title_id,
    similarity: r.similarity,
  }));
}

/**
 * Get personalized recommendations for a user based on their taste profile.
 */
export async function getPersonalizedRecommendations(
  userId: string,
  count: number = 20
): Promise<{ titleId: string; similarity: number }[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_recommendations_for_user", {
    p_user_id: userId,
    match_count: count,
  });

  if (error || !data) return [];

  return (data as SimilarResult[]).map((r) => ({
    titleId: r.title_id,
    similarity: r.similarity,
  }));
}

/**
 * Fetch full title data for a list of title IDs from the database.
 */
export async function getTitlesByIds(titleIds: string[]): Promise<TitleCard[]> {
  if (titleIds.length === 0) return [];

  const supabase = await createClient();

  const { data: titles } = await supabase
    .from("titles")
    .select(`
      id, type, title, overview, poster_path, backdrop_path, year, genres, popularity,
      title_ratings (source, score, max_score, vote_count)
    `)
    .in("id", titleIds);

  if (!titles) return [];

  return titles.map((t) => ({
    id: t.id,
    type: t.type as ContentType,
    title: t.title,
    posterPath: t.poster_path,
    backdropPath: t.backdrop_path,
    year: t.year,
    genres: (t.genres as { id: number; name: string; slug: string }[]) || [],
    ratings: (t.title_ratings || []).map((r: { source: string; score: number; max_score: number; vote_count: number | null }) => ({
      source: r.source as RatingSource["source"],
      score: r.score,
      maxScore: r.max_score,
      voteCount: r.vote_count ?? undefined,
      label: r.source.toUpperCase(),
    })),
    averageRating: t.title_ratings?.[0]?.score,
    overview: t.overview || "",
    popularity: t.popularity,
  }));
}
