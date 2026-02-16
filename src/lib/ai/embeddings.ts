import OpenAI from "openai";
import type { ContentType } from "@/types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Builds a rich text description of a title for embedding.
 * The richer this text, the better the semantic similarity search.
 */
export function buildEmbeddingText(item: {
  title: string;
  type: ContentType;
  overview: string;
  genres?: { name: string }[];
  year?: number;
  tags?: string[];
  studio?: string;
  averageRating?: number;
}): string {
  const parts: string[] = [];

  parts.push(`${item.title} (${item.year || "Unknown Year"})`);

  const typeLabel = item.type === "anime" ? "Anime" : item.type === "tv" ? "TV Show" : "Movie";
  parts.push(`Type: ${typeLabel}`);

  if (item.genres && item.genres.length > 0) {
    parts.push(`Genres: ${item.genres.map((g) => g.name).join(", ")}`);
  }

  if (item.overview) {
    parts.push(item.overview);
  }

  if (item.tags && item.tags.length > 0) {
    parts.push(`Tags: ${item.tags.join(", ")}`);
  }

  if (item.studio) {
    parts.push(`Studio: ${item.studio}`);
  }

  if (item.averageRating) {
    parts.push(`Rating: ${item.averageRating}/10`);
  }

  return parts.join(" | ");
}

/**
 * Generate an embedding vector for a text string.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });

  return response.data[0].embedding;
}

/**
 * Generate embeddings for multiple texts in a batch.
 * OpenAI supports up to 2048 texts per request.
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const batchSize = 100;
  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);

    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: batch,
    });

    const embeddings = response.data
      .sort((a, b) => a.index - b.index)
      .map((d) => d.embedding);

    allEmbeddings.push(...embeddings);

    // Small delay between batches to avoid rate limiting
    if (i + batchSize < texts.length) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  return allEmbeddings;
}

/**
 * Generate an embedding for a user's mood/query description.
 * This is used for "Find Me Something" feature.
 */
export async function generateQueryEmbedding(query: string): Promise<number[]> {
  // Enhance the query to get better semantic matches
  const enhancedQuery = `Looking for content that is: ${query}. This should match movies, TV shows, and anime that feel like: ${query}`;
  return generateEmbedding(enhancedQuery);
}

/**
 * Compute a weighted average embedding from a user's ratings.
 * Titles rated higher contribute more to the taste profile.
 */
export function computeTasteEmbedding(
  ratings: { embedding: number[]; score: number }[]
): number[] {
  if (ratings.length === 0) return [];

  const dim = ratings[0].embedding.length;
  const result = new Array(dim).fill(0);
  let totalWeight = 0;

  for (const { embedding, score } of ratings) {
    // Weight: score normalized to 0-1, with bias toward high ratings
    const weight = Math.pow(score / 10, 2);
    totalWeight += weight;

    for (let i = 0; i < dim; i++) {
      result[i] += embedding[i] * weight;
    }
  }

  // Normalize
  if (totalWeight > 0) {
    for (let i = 0; i < dim; i++) {
      result[i] /= totalWeight;
    }
  }

  // L2 normalize the result
  const norm = Math.sqrt(result.reduce((sum, v) => sum + v * v, 0));
  if (norm > 0) {
    for (let i = 0; i < dim; i++) {
      result[i] /= norm;
    }
  }

  return result;
}
