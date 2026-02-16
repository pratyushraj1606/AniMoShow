/**
 * MyAnimeList Import
 *
 * Two import methods:
 * 1. MAL XML export parser (from MAL's export feature)
 * 2. Jikan API fetch by username (public lists only)
 *
 * MAL scores are 1-10 (same as our scale).
 */

export interface MALEntry {
  malId: number;
  title: string;
  score: number; // 1-10
  status: "completed" | "watching" | "dropped" | "plan_to_watch" | "on_hold";
  type: "anime";
  episodes?: number;
}

export interface MALImportResult {
  total: number;
  matched: number;
  failed: number;
  entries: {
    title: string;
    malId: number;
    score: number;
    titleId: string | null;
    status: "matched" | "not_found" | "error";
  }[];
}

const MAL_STATUS_MAP: Record<number, MALEntry["status"]> = {
  1: "watching",
  2: "completed",
  3: "on_hold",
  4: "dropped",
  6: "plan_to_watch",
};

/**
 * Parse MAL XML export into structured entries.
 * MAL XML has <anime> elements with <series_title>, <my_score>, etc.
 */
export function parseMALXml(xmlText: string): MALEntry[] {
  const entries: MALEntry[] = [];

  // Simple XML parsing without a library
  const animeBlocks = xmlText.match(/<anime>([\s\S]*?)<\/anime>/g);
  if (!animeBlocks) return entries;

  for (const block of animeBlocks) {
    const malId = extractXmlValue(block, "series_animedb_id");
    const title = extractXmlValue(block, "series_title");
    const score = extractXmlValue(block, "my_score");
    const status = extractXmlValue(block, "my_status");
    const episodes = extractXmlValue(block, "series_episodes");

    if (!malId || !title) continue;

    const scoreNum = parseInt(score || "0");
    const statusNum = parseInt(status || "0");

    entries.push({
      malId: parseInt(malId),
      title: decodeHTMLEntities(title),
      score: scoreNum > 0 ? scoreNum : 0,
      status: MAL_STATUS_MAP[statusNum] || "completed",
      type: "anime",
      episodes: episodes ? parseInt(episodes) : undefined,
    });
  }

  return entries;
}

function extractXmlValue(xml: string, tag: string): string | null {
  const match = xml.match(
    new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)
  );
  if (!match) return null;

  // Handle CDATA sections
  const value = match[1];
  const cdataMatch = value.match(/<!\[CDATA\[([\s\S]*?)\]\]>/);
  return cdataMatch ? cdataMatch[1] : value.trim();
}

function decodeHTMLEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'");
}

/**
 * Fetch a user's anime list from Jikan API (MAL public API).
 * No API key needed. Rate limited to ~3 req/sec.
 */
export async function fetchMALUserList(
  username: string
): Promise<MALEntry[]> {
  const entries: MALEntry[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore && page <= 10) {
    const url = `https://api.jikan.moe/v4/users/${encodeURIComponent(username)}/animelist?page=${page}&limit=100`;

    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error(`MAL user "${username}" not found`);
      }
      throw new Error(`Jikan API error: ${res.status}`);
    }

    const data = await res.json();
    const items = data.data || [];

    for (const item of items) {
      entries.push({
        malId: item.entry?.mal_id || 0,
        title: item.entry?.title || "Unknown",
        score: item.score || 0,
        status: mapJikanStatus(item.status),
        type: "anime",
        episodes: item.episodes_watched,
      });
    }

    hasMore = data.pagination?.has_next_page ?? false;
    page++;

    // Respect Jikan rate limits
    if (hasMore) {
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  return entries;
}

function mapJikanStatus(status: string): MALEntry["status"] {
  switch (status?.toLowerCase()) {
    case "watching":
      return "watching";
    case "completed":
      return "completed";
    case "on_hold":
      return "on_hold";
    case "dropped":
      return "dropped";
    case "plan_to_watch":
      return "plan_to_watch";
    default:
      return "completed";
  }
}

/**
 * Search AniList by MAL ID to get the AniList ID.
 * This gives us our internal title ID format (anilist-XXXXX).
 */
export async function matchMALToAniList(
  malId: number
): Promise<{ anilistId: number; titleId: string } | null> {
  const query = `
    query ($malId: Int) {
      Media(idMal: $malId, type: ANIME) {
        id
        title { romaji english }
      }
    }
  `;

  try {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { malId } }),
    });

    if (!res.ok) return null;

    const data = await res.json();
    const media = data?.data?.Media;
    if (!media) return null;

    return {
      anilistId: media.id,
      titleId: `anilist-${media.id}`,
    };
  } catch {
    return null;
  }
}
