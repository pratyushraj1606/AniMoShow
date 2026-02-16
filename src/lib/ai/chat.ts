import OpenAI from "openai";
import { generateQueryEmbedding } from "./embeddings";
import { createClient } from "@/lib/supabase/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface ChatRecommendation {
  titleId: string;
  title: string;
  type: string;
  year: number | null;
  reason: string;
  similarity: number;
}

/**
 * The core AI recommendation chat.
 * Takes a user's natural language request and returns personalized recommendations
 * with explanations.
 */
export async function getAIRecommendations(
  userMessage: string,
  userId?: string
): Promise<{
  message: string;
  recommendations: ChatRecommendation[];
}> {
  const supabase = await createClient();

  // Step 1: Generate embedding for the user's request
  const queryEmbedding = await generateQueryEmbedding(userMessage);

  // Step 2: Find similar titles using pgvector
  const { data: matches } = await supabase.rpc("find_similar_titles", {
    query_embedding: queryEmbedding,
    match_count: 15,
    filter_type: null,
  });

  if (!matches || matches.length === 0) {
    return {
      message: "I couldn't find matches in the database yet. The recommendation engine needs titles to be seeded with embeddings first. Try seeding some titles via /api/embeddings/seed.",
      recommendations: [],
    };
  }

  // Step 3: Fetch title details for the matches
  const titleIds = matches.map((m: { title_id: string }) => m.title_id);
  const { data: titles } = await supabase
    .from("titles")
    .select("id, title, type, year, overview, genres, poster_path")
    .in("id", titleIds);

  if (!titles || titles.length === 0) {
    return {
      message: "Found matches but couldn't load title details.",
      recommendations: [],
    };
  }

  // Step 4: If user is logged in, filter out already rated/watched titles
  let excludeIds: string[] = [];
  if (userId) {
    const [{ data: rated }, { data: watched }] = await Promise.all([
      supabase.from("user_ratings").select("title_id").eq("user_id", userId),
      supabase.from("user_watchlist").select("title_id").eq("user_id", userId).eq("status", "completed"),
    ]);
    excludeIds = [
      ...(rated || []).map((r) => r.title_id),
      ...(watched || []).map((w) => w.title_id),
    ];
  }

  const filteredTitles = titles.filter((t) => !excludeIds.includes(t.id));
  const topTitles = filteredTitles.slice(0, 6);

  // Step 5: Use GPT to generate personalized explanations
  const titlesContext = topTitles
    .map((t) => `- "${t.title}" (${t.type}, ${t.year}) — ${t.overview?.slice(0, 150)}`)
    .join("\n");

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",  // Latest model - best understanding of nuanced requests
    messages: [
      {
        role: "system",
        content: `You're helping someone find their next watch. You're that friend with impeccable taste who actually gets what they're looking for — even when they can't articulate it well.

When they tell you what they need (a vibe, a mood, "something like X"), look at the titles we found and pick the top 3 that genuinely match. Don't just list them — tell them WHY each one hits. Be specific about the mood, themes, or feel they're after.

Talk like you're texting a friend, not writing a report. Use "you'll," "it's," "honestly," etc. Be enthusiastic but real.

Respond in this exact JSON format:
{
  "message": "A warm, 1-2 sentence opener that shows you understood what they need",
  "picks": [
    { "title": "exact title", "reason": "conversational sentence explaining the specific connection to what they want" },
    { "title": "exact title", "reason": "conversational sentence explaining the specific connection to what they want" },
    { "title": "exact title", "reason": "conversational sentence explaining the specific connection to what they want" }
  ]
}`
      },
      {
        role: "user",
        content: `User wants: "${userMessage}"\n\nMatching titles:\n${titlesContext}`
      },
    ],
    max_completion_tokens: 1024,
    temperature: 0.85,
    top_p: 0.95,
  });

  const responseText = completion.choices[0]?.message?.content || "";

  // Parse GPT response
  let parsed: { message: string; picks: { title: string; reason: string }[] };
  try {
    parsed = JSON.parse(responseText);
  } catch {
    // Fallback if GPT doesn't return valid JSON
    parsed = {
      message: "Here are some recommendations based on what you're looking for:",
      picks: topTitles.slice(0, 3).map((t) => ({
        title: t.title,
        reason: `A great ${t.type} that matches your mood.`,
      })),
    };
  }

  // Map GPT picks back to actual title data
  const recommendations: ChatRecommendation[] = parsed.picks
    .map((pick) => {
      const matchedTitle = topTitles.find(
        (t) => t.title.toLowerCase() === pick.title.toLowerCase()
      );
      const matchScore = matches.find(
        (m: { title_id: string; similarity: number }) => m.title_id === matchedTitle?.id
      );

      if (!matchedTitle) return null;

      return {
        titleId: matchedTitle.id,
        title: matchedTitle.title,
        type: matchedTitle.type,
        year: matchedTitle.year,
        reason: pick.reason,
        similarity: matchScore?.similarity || 0,
      };
    })
    .filter((r): r is ChatRecommendation => r !== null);

  return {
    message: parsed.message,
    recommendations,
  };
}
