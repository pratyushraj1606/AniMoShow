/**
 * AniMoShow Mood Engine
 *
 * This is what makes our recommendations genuinely different.
 * Instead of static genre → title mappings, we use a GPT-powered
 * emotional understanding layer that:
 *
 * 1. Takes a natural language mood description ("I just got dumped
 *    and want to cry but also laugh")
 * 2. GPT interprets the emotional nuance and generates a rich
 *    semantic search query optimized for our embedding space
 * 3. The enhanced query finds titles that match the emotional arc,
 *    not just surface-level genre tags
 * 4. GPT explains WHY each recommendation fits the mood
 *
 * This is the core differentiator. No one else does mood → content
 * matching with this level of emotional intelligence.
 */

import OpenAI from "openai";
import { generateEmbedding } from "./embeddings";
import { createClient } from "@/lib/supabase/server";
import type { ContentType } from "@/types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface MoodSearchResult {
  titleId: string;
  title: string;
  type: string;
  year: number | null;
  overview: string;
  posterPath: string | null;
  similarity: number;
  moodMatch: string; // GPT-generated explanation of why this fits the mood
  genres: string[];
}

export interface MoodResponse {
  interpretation: string; // How we understood their mood
  recommendations: MoodSearchResult[];
  suggestions: string[]; // Follow-up mood suggestions
}

/**
 * The core mood search function.
 * Takes raw natural language and returns emotionally-matched content.
 */
export async function searchByMood(
  userMood: string,
  filterType?: ContentType,
  count: number = 12
): Promise<MoodResponse> {
  // Step 1: GPT interprets the mood and generates an optimized search query
  const interpretation = await interpretMood(userMood);

  // Step 2: Generate embedding from the enhanced query
  const embedding = await generateEmbedding(interpretation.searchQuery);

  // Step 3: Search pgvector for matching titles
  const supabase = await createClient();
  const { data: matches } = await supabase.rpc("find_similar_titles", {
    query_embedding: embedding,
    match_count: count + 5, // Fetch extra for filtering
    filter_type: filterType || null,
  });

  if (!matches || matches.length === 0) {
    return {
      interpretation: interpretation.humanReadable,
      recommendations: [],
      suggestions: interpretation.followUpMoods,
    };
  }

  // Step 4: Get full title data
  const titleIds = matches.map((m: { title_id: string }) => m.title_id);
  const { data: titles } = await supabase
    .from("titles")
    .select("id, title, type, year, overview, poster_path, genres")
    .in("id", titleIds);

  if (!titles || titles.length === 0) {
    return {
      interpretation: interpretation.humanReadable,
      recommendations: [],
      suggestions: interpretation.followUpMoods,
    };
  }

  // Step 5: GPT generates mood-specific explanations for top matches
  const topTitles = titles.slice(0, Math.min(count, 8));
  const moodExplanations = await generateMoodExplanations(
    userMood,
    interpretation.emotionalProfile,
    topTitles
  );

  // Step 6: Assemble final results
  const recommendations: MoodSearchResult[] = topTitles.map((t) => {
    const matchData = matches.find(
      (m: { title_id: string }) => m.title_id === t.id
    );
    const genreNames = (t.genres as { name: string }[] || []).map(
      (g) => g.name
    );

    return {
      titleId: t.id,
      title: t.title,
      type: t.type,
      year: t.year,
      overview: t.overview || "",
      posterPath: t.poster_path,
      similarity: matchData?.similarity || 0,
      moodMatch:
        moodExplanations[t.title] ||
        `Matches your "${interpretation.emotionalProfile}" vibe`,
      genres: genreNames,
    };
  });

  return {
    interpretation: interpretation.humanReadable,
    recommendations,
    suggestions: interpretation.followUpMoods,
  };
}

/**
 * GPT interprets the user's mood and generates:
 * - A semantically rich search query for our embedding space
 * - A human-readable interpretation of their mood
 * - An emotional profile label
 * - Follow-up mood suggestions
 */
async function interpretMood(userMood: string): Promise<{
  searchQuery: string;
  humanReadable: string;
  emotionalProfile: string;
  followUpMoods: string[];
}> {
  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",  // Latest model - superior emotional intelligence
    messages: [
      {
        role: "system",
        content: `You're someone who really understands what people need when they're searching for something to watch. Not just surface-level — you get the emotional subtext.

When someone says "I'm bored," you know they might want adrenaline OR comfort food content. "Want to cry" could mean cathartic grief drama OR bittersweet romance that breaks you gently. You read between the lines.

Respond ONLY with valid JSON:
{
  "searchQuery": "A rich, detailed description for semantic search. Talk about emotional tones, themes, pacing, visual feel, character dynamics, narrative arcs. Be specific about the FEELING, not just genre. 2-3 sentences. No specific titles.",
  "humanReadable": "Warm, 1-sentence interpretation of their mood. Talk like a friend who genuinely understands what they need right now.",
  "emotionalProfile": "2-3 word mood label (e.g., 'melancholic catharsis', 'chaotic joy', 'quiet reflection')",
  "followUpMoods": ["3 alt mood directions they might vibe with", "based on what they're feeling", "natural phrasing"]
}`,
      },
      {
        role: "user",
        content: userMood,
      },
    ],
    max_completion_tokens: 800,
    temperature: 0.85,
    top_p: 0.95,
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content || "{}";

  try {
    const parsed = JSON.parse(raw);
    return {
      searchQuery:
        parsed.searchQuery ||
        `Content matching the mood: ${userMood}. Emotional, thematic, and tonal alignment with the feeling of ${userMood}.`,
      humanReadable:
        parsed.humanReadable || `Looking for something that feels like: ${userMood}`,
      emotionalProfile: parsed.emotionalProfile || "custom mood",
      followUpMoods: parsed.followUpMoods || [],
    };
  } catch {
    return {
      searchQuery: `Content matching the mood: ${userMood}. Emotional and thematic alignment with: ${userMood}. Looking for movies, TV shows, and anime that capture this feeling.`,
      humanReadable: `Looking for something that matches: ${userMood}`,
      emotionalProfile: "custom mood",
      followUpMoods: [],
    };
  }
}

/**
 * Generate mood-specific explanations for why each title matches.
 * This is what makes the recommendations feel personal.
 */
async function generateMoodExplanations(
  originalMood: string,
  emotionalProfile: string,
  titles: { title: string; type: string; year: number; overview: string }[]
): Promise<Record<string, string>> {
  if (titles.length === 0) return {};

  const titlesList = titles
    .map(
      (t) =>
        `- "${t.title}" (${t.type}, ${t.year}): ${(t.overview || "").slice(0, 120)}`
    )
    .join("\n");

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",  // Latest model - most empathetic explanations
      messages: [
        {
          role: "system",
          content: `You're explaining to someone why each title is perfect for their current mood. Talk like a friend making a rec — be specific about the emotional EXPERIENCE of watching, not just plot points. Make it personal.

One conversational sentence per title. Natural language — "honestly," "you'll feel," "it hits," etc.

Respond ONLY with valid JSON: { "Title Name": "why it matches their mood", ... }`,
        },
        {
          role: "user",
          content: `Mood: "${originalMood}" (emotional profile: ${emotionalProfile})\n\nTitles:\n${titlesList}`,
        },
      ],
      max_completion_tokens: 1024,
      temperature: 0.85,
      top_p: 0.95,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
