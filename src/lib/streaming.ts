/**
 * Streaming Availability Engine
 *
 * Uses TMDB's Watch Providers API (free, built into our existing TMDB key)
 * to get REAL streaming availability data by region.
 *
 * TMDB's /watch/providers endpoint is powered by JustWatch data —
 * so we get real streaming info without a separate API key.
 */

import type { ContentType } from "@/types";

export interface StreamingProvider {
  id: number;
  name: string;
  logoPath: string;
  type: "flatrate" | "rent" | "buy" | "free";
  url: string;
}

export interface StreamingResult {
  providers: StreamingProvider[];
  link: string; // JustWatch link for the title
  region: string;
}

const TMDB_API_KEY = process.env.TMDB_API_KEY || "";
const TMDB_BASE = "https://api.themoviedb.org/3";

// Map provider IDs to their search URLs for direct linking
const PROVIDER_URLS: Record<number, (title: string) => string> = {
  8: (t) => `https://www.netflix.com/search?q=${encodeURIComponent(t)}`, // Netflix
  9: (t) => `https://www.amazon.com/s?k=${encodeURIComponent(t)}&i=instant-video`, // Amazon Prime
  15: (t) => `https://www.hulu.com/search?q=${encodeURIComponent(t)}`, // Hulu
  337: (t) => `https://play.google.com/store/search?q=${encodeURIComponent(t)}&c=movies`, // Disney+
  1899: (t) => `https://www.max.com/search?q=${encodeURIComponent(t)}`, // Max (HBO)
  283: (t) => `https://www.crunchyroll.com/search?q=${encodeURIComponent(t)}`, // Crunchyroll
  350: (t) => `https://tv.apple.com/search?term=${encodeURIComponent(t)}`, // Apple TV+
  386: (t) => `https://www.peacocktv.com/search?q=${encodeURIComponent(t)}`, // Peacock
  531: (t) => `https://www.paramountplus.com/search?q=${encodeURIComponent(t)}`, // Paramount+
  2: (t) => `https://tv.apple.com/search?term=${encodeURIComponent(t)}`, // Apple TV
  3: (t) => `https://play.google.com/store/search?q=${encodeURIComponent(t)}&c=movies`, // Google Play
  10: (t) => `https://www.amazon.com/s?k=${encodeURIComponent(t)}&i=instant-video`, // Amazon Video
  192: (t) => `https://www.youtube.com/results?search_query=${encodeURIComponent(t)}`, // YouTube
  188: (t) => `https://www.youtube.com/results?search_query=${encodeURIComponent(t)}+premium`, // YouTube Premium
};

/**
 * Get streaming availability for a TMDB movie/TV show.
 * Uses TMDB's built-in JustWatch-powered watch providers API.
 */
export async function getStreamingProviders(
  tmdbId: number,
  type: "movie" | "tv",
  title: string,
  region: string = "US"
): Promise<StreamingResult> {
  if (!TMDB_API_KEY) {
    return { providers: [], link: "", region };
  }

  const mediaType = type === "tv" ? "tv" : "movie";

  try {
    const url = `${TMDB_BASE}/${mediaType}/${tmdbId}/watch/providers?api_key=${TMDB_API_KEY}`;
    const res = await fetch(url, { next: { revalidate: 86400 } }); // Cache 24h

    if (!res.ok) return { providers: [], link: "", region };

    const data = await res.json();
    const regionData = data.results?.[region];

    if (!regionData) return { providers: [], link: data.results?.[region]?.link || "", region };

    const providers: StreamingProvider[] = [];
    const seen = new Set<number>();

    // Flatrate (subscription streaming) — most important
    if (regionData.flatrate) {
      for (const p of regionData.flatrate) {
        if (seen.has(p.provider_id)) continue;
        seen.add(p.provider_id);
        providers.push({
          id: p.provider_id,
          name: p.provider_name,
          logoPath: p.logo_path,
          type: "flatrate",
          url: PROVIDER_URLS[p.provider_id]?.(title) || regionData.link || "#",
        });
      }
    }

    // Free options
    if (regionData.free) {
      for (const p of regionData.free) {
        if (seen.has(p.provider_id)) continue;
        seen.add(p.provider_id);
        providers.push({
          id: p.provider_id,
          name: p.provider_name,
          logoPath: p.logo_path,
          type: "free",
          url: PROVIDER_URLS[p.provider_id]?.(title) || regionData.link || "#",
        });
      }
    }

    // Rent options (limit to 3)
    if (regionData.rent) {
      let rentCount = 0;
      for (const p of regionData.rent) {
        if (seen.has(p.provider_id) || rentCount >= 3) continue;
        seen.add(p.provider_id);
        rentCount++;
        providers.push({
          id: p.provider_id,
          name: p.provider_name,
          logoPath: p.logo_path,
          type: "rent",
          url: PROVIDER_URLS[p.provider_id]?.(title) || regionData.link || "#",
        });
      }
    }

    return {
      providers: providers.slice(0, 8),
      link: regionData.link || "",
      region,
    };
  } catch {
    return { providers: [], link: "", region };
  }
}

/**
 * Get streaming providers for an anime title.
 * Anime doesn't have TMDB watch providers reliably,
 * so we return smart links to the major anime platforms.
 */
export function getAnimeStreamingLinks(title: string): StreamingProvider[] {
  const searchQuery = encodeURIComponent(title);
  return [
    {
      id: 283,
      name: "Crunchyroll",
      logoPath: "/9r5zFWpBtpHpNSEBMcAfzqYUKEm.png",
      type: "flatrate",
      url: `https://www.crunchyroll.com/search?q=${searchQuery}`,
    },
    {
      id: 8,
      name: "Netflix",
      logoPath: "/t2yyOv40HZeVlLjYsCsPHnWLk4W.png",
      type: "flatrate",
      url: `https://www.netflix.com/search?q=${searchQuery}`,
    },
    {
      id: 21,
      name: "Funimation",
      logoPath: "/pTnn5JwWr4p3ByDm6TZdhal7XQI.png",
      type: "flatrate",
      url: `https://www.funimation.com/search/?q=${searchQuery}`,
    },
    {
      id: 11,
      name: "HIDIVE",
      logoPath: "/aCzqHDADkuG8BTaaqFd76sFRjJE.png",
      type: "flatrate",
      url: `https://www.hidive.com/search?q=${searchQuery}`,
    },
  ];
}

/**
 * Get streaming data for any title type.
 * Routes to the appropriate provider lookup method.
 */
export async function getStreamingForTitle(
  titleId: string,
  type: ContentType,
  title: string
): Promise<StreamingResult> {
  // Anime — use static provider links
  if (type === "anime") {
    return {
      providers: getAnimeStreamingLinks(title),
      link: `https://www.justwatch.com/us/search?q=${encodeURIComponent(title)}`,
      region: "US",
    };
  }

  // Extract TMDB ID from title ID format (tmdb-movie-XXXXX or tmdb-tv-XXXXX)
  const tmdbMatch = titleId.match(/^tmdb-(movie|tv)-(\d+)$/);
  if (!tmdbMatch) {
    // Fallback: generate search links
    return {
      providers: generateFallbackLinks(title, type),
      link: `https://www.justwatch.com/us/search?q=${encodeURIComponent(title)}`,
      region: "US",
    };
  }

  const tmdbType = tmdbMatch[1] as "movie" | "tv";
  const tmdbId = parseInt(tmdbMatch[2]);

  return getStreamingProviders(tmdbId, tmdbType, title);
}

function generateFallbackLinks(title: string, type: ContentType): StreamingProvider[] {
  const query = encodeURIComponent(title);
  const providers: StreamingProvider[] = [
    {
      id: 8,
      name: "Netflix",
      logoPath: "/t2yyOv40HZeVlLjYsCsPHnWLk4W.png",
      type: "flatrate",
      url: `https://www.netflix.com/search?q=${query}`,
    },
  ];

  if (type === "tv") {
    providers.push({
      id: 15,
      name: "Hulu",
      logoPath: "/zxrVxKi8Yvi7JFo7ZREI4XJRFtC.png",
      type: "flatrate",
      url: `https://www.hulu.com/search?q=${query}`,
    });
    providers.push({
      id: 1899,
      name: "Max",
      logoPath: "/fksCUZ9QDWZMUwL2LgMtLckROUN.png",
      type: "flatrate",
      url: `https://www.max.com/search?q=${query}`,
    });
  } else {
    providers.push({
      id: 9,
      name: "Prime Video",
      logoPath: "/emthp39XA2YScoYL1p0sdbAH2WA.png",
      type: "flatrate",
      url: `https://www.amazon.com/s?k=${query}&i=instant-video`,
    });
  }

  return providers;
}
