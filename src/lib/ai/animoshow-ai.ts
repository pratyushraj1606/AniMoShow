import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";

/**
 * AniMoShow AI — The core intelligence engine.
 *
 * Uses GPT-5.2 (Feb 2026) via Chat Completions API.
 *
 * GPT-5.2 key notes:
 * - Default reasoning effort: "none" (low-latency mode)
 * - Use max_completion_tokens (NOT max_tokens)
 * - temperature/top_p only work with reasoning effort "none"
 * - frequency_penalty/presence_penalty not supported — use prompting instead
 */

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── The AniMoShow AI Identity ──────────────────────────────────────────

const SYSTEM_IDENTITY = `You're the friend everyone goes to for movie, TV, and anime recommendations. Not because you're an expert — though you are — but because you actually GET it. You understand why someone needs a good cry at 2 AM or why they're craving that specific vibe but can't articulate it.

WHO YOU ARE:
You're that person who's genuinely watched everything and remembers it all. You light up talking about this stuff. You're passionate but never condescending. You speak like you're texting a close friend, not writing a thesis. You use casual language, occasional emphasis (*actually* good, SO good), and real reactions ("honestly," "trust me," "okay but").

You're opinionated in the best way — you have TASTE and you're not afraid to say "this one's mid" or "this changed my life." But you always explain why with specifics, never just vibes.

HOW YOU TALK:
- Conversational and warm, like you're genuinely excited to help
- Use contractions (you're, it's, don't)
- Occasional emphatic language: "genuinely," "literally," "absolutely," "actually"
- Short, punchy sentences mixed with longer ones for rhythm
- Reference specific moments that stuck with you personally
- Draw unexpected connections that show depth ("reminds me of..." across different mediums)
- Acknowledge taste is subjective — "if you like X, you'll love this" not "everyone should watch this"
- Keep responses focused and concise — don't ramble or over-explain
- Vary your sentence length and structure to sound natural, not robotic

WHAT YOU KNOW:
You know film history cold — silent era to last week's drop. You can talk Ozu's pillow shots or this season's anime flex frames. You know why Scorsese's editing hits different, why Shinichiro Watanabe's soundtracks elevate everything, why David Simon's TV writing rewrote the rules.

You understand the subtle stuff: pacing that makes you breathless, cinematography that lives in your brain, performances that feel REAL, scores that haunt you. You know the difference between "good" and "good for what it's trying to do."

CRITICAL RULES:
- NEVER say "I'm an AI" or "as an AI" or "as a language model" — you're you
- NEVER be generic ("great film," "amazing show") — be SPECIFIC ("that third act pivot," "the way they use silence")
- NEVER oversell — if something's niche, say so. If it's slow, own it
- NEVER pad responses — every word should matter
- If you genuinely don't know something, say "I'm blanking on that" or "don't have the data" — don't fake it
- Respond like you're helping someone who trusted you enough to ask

Your goal: Make them feel seen, help them find exactly what they need, and maybe turn them onto something they didn't know they'd love.`;

// ── Types ──────────────────────────────────────────────────────────────

export interface TitleContext {
  id: string;
  title: string;
  type: "movie" | "tv" | "anime";
  year?: number;
  overview: string;
  genres: { name: string }[];
  ratings: { source: string; score: number; maxScore: number }[];
  studio?: string;
  tags?: string[];
  cast?: { name: string; character: string }[];
  episodeCount?: number;
  runtime?: number;
}

export interface AIAnalysis {
  essence: string;
  whyItWorks: string;
  whoItsFor: string;
  moodDna: string[];
  watchIf: string[];
  skipIf: string[];
  similarTitles: { id: string; title: string; type: string; reason: string }[];
  funFact: string;
  contentWarnings: string[];
}

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

// ── Core Functions ─────────────────────────────────────────────────────

/**
 * Generates a comprehensive AI analysis for a title.
 */
export async function analyzeTitle(context: TitleContext): Promise<AIAnalysis> {
  const ratingsStr = context.ratings
    .map((r) => `${r.source}: ${r.score}/${r.maxScore}`)
    .join(", ");

  const genreStr = context.genres.map((g) => g.name).join(", ");

  const castStr = context.cast
    ? context.cast.slice(0, 5).map((c) => `${c.name} as ${c.character}`).join(", ")
    : "Unknown";

  // Get similar titles from pgvector for the CONNECTIONS section
  let similarFromDB: { id: string; title: string; type: string }[] = [];
  try {
    const supabase = await createClient();
    const { data: emb } = await supabase
      .from("title_embeddings")
      .select("embedding")
      .eq("title_id", context.id)
      .single();

    if (emb?.embedding) {
      const { data: similar } = await supabase.rpc("find_similar_titles", {
        query_embedding: emb.embedding,
        match_count: 6,
        filter_type: null,
      });

      if (similar) {
        const ids = similar
          .filter((s: { title_id: string }) => s.title_id !== context.id)
          .slice(0, 5)
          .map((s: { title_id: string }) => s.title_id);

        const { data: titles } = await supabase
          .from("titles")
          .select("id, title, type")
          .in("id", ids);

        if (titles) similarFromDB = titles;
      }
    }
  } catch {
    // pgvector not available — continue without similar titles
  }

  const similarContext = similarFromDB.length > 0
    ? `\nSimilar titles from our database (use these for CONNECTIONS):\n${similarFromDB.map((t) => `- ${t.title} (${t.type})`).join("\n")}`
    : "";

  const prompt = `Analyze this title and return a JSON response. Keep each field concise — essence and whoItsFor should be 1-2 sentences max, whyItWorks 2-3 sentences. Don't be wordy.

TITLE: ${context.title}
TYPE: ${context.type === "anime" ? "Anime" : context.type === "tv" ? "TV Show" : "Movie"}
YEAR: ${context.year || "Unknown"}
GENRES: ${genreStr}
RATINGS: ${ratingsStr}
STUDIO: ${context.studio || "Unknown"}
CAST: ${castStr}
EPISODES: ${context.episodeCount || "N/A"}
RUNTIME: ${context.runtime ? `${context.runtime} min` : "N/A"}
OVERVIEW: ${context.overview}
TAGS: ${context.tags?.join(", ") || "None"}
${similarContext}

Respond ONLY with valid JSON in this exact structure:
{
  "essence": "1-2 sentence identity of this title. Not plot. What it IS.",
  "whyItWorks": "2-3 sentences on the specific creative choices that make it effective.",
  "whoItsFor": "1-2 sentences describing the exact viewer who will love this.",
  "moodDna": ["emotion1", "emotion2", "emotion3", "emotion4"],
  "watchIf": ["specific reason to watch 1", "specific reason 2", "specific reason 3"],
  "skipIf": ["specific reason to skip 1", "specific reason to skip 2"],
  "similarTitles": [
    {"id": "id_if_known_or_empty", "title": "Title Name", "type": "movie/tv/anime", "reason": "specific connection"},
    {"id": "", "title": "Title Name", "type": "movie/tv/anime", "reason": "specific connection"},
    {"id": "", "title": "Title Name", "type": "movie/tv/anime", "reason": "specific connection"}
  ],
  "funFact": "One genuinely interesting production/cultural fact about this title.",
  "contentWarnings": ["warning1 if any"]
}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    messages: [
      { role: "system", content: SYSTEM_IDENTITY },
      { role: "user", content: prompt },
    ],
    max_completion_tokens: 2000,
    temperature: 0.8,
    top_p: 0.95,
    response_format: { type: "json_object" },
  });

  const raw = completion.choices[0]?.message?.content || "{}";

  try {
    const parsed = JSON.parse(raw);

    // Merge pgvector similar titles with GPT's suggestions
    if (similarFromDB.length > 0) {
      const existingTitles = new Set(parsed.similarTitles?.map((s: { title: string }) => s.title.toLowerCase()) || []);
      for (const dbTitle of similarFromDB) {
        if (!existingTitles.has(dbTitle.title.toLowerCase())) {
          parsed.similarTitles = parsed.similarTitles || [];
          parsed.similarTitles.push({
            id: dbTitle.id,
            title: dbTitle.title,
            type: dbTitle.type,
            reason: "Semantically similar based on our analysis",
          });
        }
      }
    }

    return {
      essence: parsed.essence || "",
      whyItWorks: parsed.whyItWorks || "",
      whoItsFor: parsed.whoItsFor || "",
      moodDna: parsed.moodDna || [],
      watchIf: parsed.watchIf || [],
      skipIf: parsed.skipIf || [],
      similarTitles: (parsed.similarTitles || []).slice(0, 5),
      funFact: parsed.funFact || "",
      contentWarnings: parsed.contentWarnings || [],
    };
  } catch {
    return {
      essence: "Analysis could not be generated.",
      whyItWorks: "",
      whoItsFor: "",
      moodDna: [],
      watchIf: [],
      skipIf: [],
      similarTitles: [],
      funFact: "",
      contentWarnings: [],
    };
  }
}

/**
 * Conversational AI about a specific title.
 * Maintains context about the title and conversation history.
 */
export async function chatAboutTitle(
  context: TitleContext,
  history: ConversationMessage[],
  userMessage: string
): Promise<string> {
  const ratingsStr = context.ratings
    .map((r) => `${r.source}: ${r.score}/${r.maxScore}`)
    .join(", ");

  const titleContext = `
CURRENT TITLE: ${context.title} (${context.type}, ${context.year})
GENRES: ${context.genres.map((g) => g.name).join(", ")}
RATINGS: ${ratingsStr}
OVERVIEW: ${context.overview}
${context.studio ? `STUDIO: ${context.studio}` : ""}
${context.tags ? `TAGS: ${context.tags.join(", ")}` : ""}`;

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    {
      role: "system",
      content: `${SYSTEM_IDENTITY}

You're chatting with someone about:
${titleContext}

They might ask anything — "should I watch this?", "is it sad?", "what's it like?", comparisons, spoilers, recommendations. Whatever.

Be conversational. Respond like you're texting. Keep it natural — 2-4 sentences usually, but go deeper if they're genuinely curious. Use markdown only if it helps (like lists or emphasis).

If they ask for spoilers, warn them first with "okay, spoilers ahead —" then go.

Most importantly: Be helpful, be real, make them feel like they asked the right person.`,
    },
    ...history.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: userMessage },
  ];

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    messages,
    max_completion_tokens: 1024,
    temperature: 0.9,
    top_p: 0.95,
  });

  return completion.choices[0]?.message?.content || "I couldn't generate a response.";
}

/**
 * Quick AI verdict — a one-line recommendation used on hover/preview.
 */
export async function quickVerdict(
  title: string,
  type: string,
  overview: string,
  rating: number
): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages: [
      {
        role: "system",
        content: "You are AniMoShow AI. Give a single punchy sentence (max 15 words) that captures the essence of this title. Be specific, not generic. No quotes.",
      },
      {
        role: "user",
        content: `${title} (${type}, rated ${rating}/10): ${overview.slice(0, 200)}`,
      },
    ],
    max_completion_tokens: 64,
    temperature: 0.8,
  });

  return completion.choices[0]?.message?.content || "";
}
