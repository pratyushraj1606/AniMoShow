import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { computeTasteEmbedding } from "@/lib/ai/embeddings";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const body = await request.json();
    const { titleId, score, reviewText } = body;

    if (!titleId || !score || score < 1 || score > 10) {
      return NextResponse.json({ error: "titleId and score (1-10) required" }, { status: 400 });
    }

    // Upsert rating
    const { error } = await supabase
      .from("user_ratings")
      .upsert(
        {
          user_id: user.id,
          title_id: titleId,
          score,
          review_text: reviewText || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,title_id" }
      );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update taste profile in background
    updateTasteProfile(supabase, user.id).catch(console.error);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Rate error:", error);
    return NextResponse.json({ error: "Failed to save rating" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const titleId = searchParams.get("titleId");

    if (!titleId) {
      return NextResponse.json({ error: "titleId required" }, { status: 400 });
    }

    await supabase
      .from("user_ratings")
      .delete()
      .eq("user_id", user.id)
      .eq("title_id", titleId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete rating error:", error);
    return NextResponse.json({ error: "Failed to delete rating" }, { status: 500 });
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function updateTasteProfile(supabase: any, userId: string) {
  // Get all user ratings with their embeddings
  const { data: ratings } = await supabase
    .from("user_ratings")
    .select("title_id, score")
    .eq("user_id", userId);

  if (!ratings || ratings.length === 0) return;

  const titleIds = ratings.map((r: { title_id: string }) => r.title_id);

  const { data: embeddings } = await supabase
    .from("title_embeddings")
    .select("title_id, embedding")
    .in("title_id", titleIds);

  if (!embeddings || embeddings.length === 0) return;

  // Merge ratings with embeddings
  const ratingEmbeddings = ratings
    .map((r: { title_id: string; score: number }) => {
      const emb = embeddings.find((e: { title_id: string }) => e.title_id === r.title_id);
      if (!emb) return null;
      return { embedding: emb.embedding, score: r.score };
    })
    .filter(Boolean);

  if (ratingEmbeddings.length === 0) return;

  const tasteEmbedding = computeTasteEmbedding(ratingEmbeddings);

  // Get top genres from highly rated titles
  const highlyRated = ratings.filter((r: { score: number }) => r.score >= 7);
  const { data: titles } = await supabase
    .from("titles")
    .select("genres")
    .in("id", highlyRated.map((r: { title_id: string }) => r.title_id));

  const genreCounts: Record<string, number> = {};
  (titles || []).forEach((t: { genres: { name: string }[] }) => {
    (t.genres || []).forEach((g: { name: string }) => {
      genreCounts[g.name] = (genreCounts[g.name] || 0) + 1;
    });
  });

  const topGenres = Object.entries(genreCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // Upsert taste profile
  await supabase
    .from("user_taste_profiles")
    .upsert(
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
