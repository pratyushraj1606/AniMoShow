import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  parseLetterboxdCSV,
  matchToTMDB,
  type ImportResult,
} from "@/lib/importers/letterboxd";
import {
  parseMALXml,
  fetchMALUserList,
  matchMALToAniList,
  type MALImportResult,
} from "@/lib/importers/mal";
import { computeTasteEmbedding } from "@/lib/ai/embeddings";

/**
 * POST /api/user/import
 *
 * Imports user ratings from external platforms.
 * Supports:
 * - Letterboxd CSV (ratings export)
 * - MAL XML (anime list export)
 * - MAL username (fetch via Jikan API)
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const formData = await request.formData();
    const source = formData.get("source") as string;

    if (!source) {
      return NextResponse.json(
        { error: "Source is required (letterboxd, mal_xml, mal_username)" },
        { status: 400 }
      );
    }

    let result: ImportResult | MALImportResult;

    switch (source) {
      case "letterboxd": {
        const file = formData.get("file") as File;
        if (!file) {
          return NextResponse.json(
            { error: "CSV file is required" },
            { status: 400 }
          );
        }
        const csvText = await file.text();
        result = await processLetterboxdImport(csvText, user.id, supabase);
        break;
      }

      case "mal_xml": {
        const file = formData.get("file") as File;
        if (!file) {
          return NextResponse.json(
            { error: "XML file is required" },
            { status: 400 }
          );
        }
        const xmlText = await file.text();
        result = await processMALXmlImport(xmlText, user.id, supabase);
        break;
      }

      case "mal_username": {
        const username = formData.get("username") as string;
        if (!username) {
          return NextResponse.json(
            { error: "MAL username is required" },
            { status: 400 }
          );
        }
        result = await processMALUsernameImport(
          username,
          user.id,
          supabase
        );
        break;
      }

      default:
        return NextResponse.json(
          { error: `Unknown source: ${source}` },
          { status: 400 }
        );
    }

    // Rebuild taste profile after import
    rebuildTasteProfile(supabase, user.id).catch(console.error);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Import error:", error);
    const message =
      error instanceof Error ? error.message : "Import failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function processLetterboxdImport(csvText: string, userId: string, supabase: any): Promise<ImportResult> {
  const entries = parseLetterboxdCSV(csvText);

  if (entries.length === 0) {
    throw new Error("No valid ratings found in CSV");
  }

  const result: ImportResult = {
    total: entries.length,
    matched: 0,
    failed: 0,
    entries: [],
  };

  // Process in batches of 5 to avoid rate limiting
  for (let i = 0; i < entries.length; i += 5) {
    const batch = entries.slice(i, i + 5);

    const batchResults = await Promise.all(
      batch.map(async (entry) => {
        try {
          const match = await matchToTMDB(entry.name, entry.year);

          if (!match) {
            return {
              name: entry.name,
              year: entry.year,
              rating: entry.ratingConverted,
              titleId: null as string | null,
              status: "not_found" as const,
            };
          }

          // Upsert the rating
          await supabase.from("user_ratings").upsert(
            {
              user_id: userId,
              title_id: match.titleId,
              score: entry.ratingConverted,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,title_id" }
          );

          return {
            name: entry.name,
            year: entry.year,
            rating: entry.ratingConverted,
            titleId: match.titleId,
            status: "matched" as const,
          };
        } catch {
          return {
            name: entry.name,
            year: entry.year,
            rating: entry.ratingConverted,
            titleId: null as string | null,
            status: "error" as const,
          };
        }
      })
    );

    result.entries.push(...batchResults);

    // Small delay between batches
    if (i + 5 < entries.length) {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  result.matched = result.entries.filter((e) => e.status === "matched").length;
  result.failed = result.entries.filter(
    (e) => e.status !== "matched"
  ).length;

  return result;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function processMALXmlImport(xmlText: string, userId: string, supabase: any): Promise<MALImportResult> {
  const entries = parseMALXml(xmlText);
  return processMALEntries(entries, userId, supabase);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function processMALUsernameImport(username: string, userId: string, supabase: any): Promise<MALImportResult> {
  const entries = await fetchMALUserList(username);
  return processMALEntries(entries, userId, supabase);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function processMALEntries(entries: { malId: number; title: string; score: number; status: string }[], userId: string, supabase: any): Promise<MALImportResult> {
  // Only import entries that have a score
  const scoredEntries = entries.filter((e) => e.score > 0);

  const result: MALImportResult = {
    total: entries.length,
    matched: 0,
    failed: 0,
    entries: [],
  };

  // Process in batches of 3 (AniList is stricter on rate limits)
  for (let i = 0; i < scoredEntries.length; i += 3) {
    const batch = scoredEntries.slice(i, i + 3);

    const batchResults = await Promise.all(
      batch.map(async (entry) => {
        try {
          const match = await matchMALToAniList(entry.malId);

          if (!match) {
            return {
              title: entry.title,
              malId: entry.malId,
              score: entry.score,
              titleId: null as string | null,
              status: "not_found" as const,
            };
          }

          // Upsert the rating
          await supabase.from("user_ratings").upsert(
            {
              user_id: userId,
              title_id: match.titleId,
              score: entry.score,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,title_id" }
          );

          return {
            title: entry.title,
            malId: entry.malId,
            score: entry.score,
            titleId: match.titleId,
            status: "matched" as const,
          };
        } catch {
          return {
            title: entry.title,
            malId: entry.malId,
            score: entry.score,
            titleId: null as string | null,
            status: "error" as const,
          };
        }
      })
    );

    result.entries.push(...batchResults);

    // Respect rate limits
    if (i + 3 < scoredEntries.length) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  result.matched = result.entries.filter((e) => e.status === "matched").length;
  result.failed = result.entries.filter(
    (e) => e.status !== "matched"
  ).length;

  return result;
}

/**
 * Rebuild the user's taste profile after import.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function rebuildTasteProfile(supabase: any, userId: string) {
  const { data: ratings } = await supabase
    .from("user_ratings")
    .select("title_id, score")
    .eq("user_id", userId);

  if (!ratings || ratings.length === 0) return;

  const titleIds = ratings.map(
    (r: { title_id: string }) => r.title_id
  );

  const { data: embeddings } = await supabase
    .from("title_embeddings")
    .select("title_id, embedding")
    .in("title_id", titleIds);

  if (!embeddings || embeddings.length === 0) return;

  const ratingEmbeddings = ratings
    .map((r: { title_id: string; score: number }) => {
      const emb = embeddings.find(
        (e: { title_id: string }) => e.title_id === r.title_id
      );
      if (!emb) return null;
      return { embedding: emb.embedding, score: r.score };
    })
    .filter(Boolean);

  if (ratingEmbeddings.length === 0) return;

  const tasteEmbedding = computeTasteEmbedding(ratingEmbeddings);

  // Compute top genres
  const highlyRated = ratings.filter(
    (r: { score: number }) => r.score >= 7
  );
  const { data: titles } = await supabase
    .from("titles")
    .select("genres")
    .in(
      "id",
      highlyRated.map((r: { title_id: string }) => r.title_id)
    );

  const genreCounts: Record<string, number> = {};
  (titles || []).forEach(
    (t: { genres: { name: string }[] }) => {
      (t.genres || []).forEach((g: { name: string }) => {
        genreCounts[g.name] = (genreCounts[g.name] || 0) + 1;
      });
    }
  );

  const topGenres = Object.entries(genreCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  await supabase.from("user_taste_profiles").upsert(
    {
      user_id: userId,
      embedding: JSON.stringify(tasteEmbedding),
      top_genres: topGenres,
      ratings_count: ratings.length,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
}
