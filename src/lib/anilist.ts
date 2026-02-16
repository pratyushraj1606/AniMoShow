import { TitleCard, Title, RatingSource, Genre } from "@/types";

const ANILIST_URL = process.env.ANILIST_API_URL || "https://graphql.anilist.co";

interface AniListMedia {
  id: number;
  idMal: number | null;
  title: {
    romaji: string;
    english: string | null;
    native: string | null;
  };
  description: string | null;
  coverImage: {
    extraLarge: string | null;
    large: string | null;
  };
  bannerImage: string | null;
  format: string;
  episodes: number | null;
  duration: number | null;
  status: string;
  season: string | null;
  seasonYear: number | null;
  startDate: { year: number | null };
  averageScore: number | null;
  meanScore: number | null;
  popularity: number;
  genres: string[];
  tags: { name: string; rank: number }[];
  studios: { nodes: { name: string; isAnimationStudio: boolean }[] };
  trailer: { id: string; site: string } | null;
  recommendations: {
    nodes: { mediaRecommendation: AniListMedia | null }[];
  } | null;
}

function slugify(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const ANIME_GENRE_MAP: Record<string, number> = {
  Action: 1001,
  Adventure: 1002,
  Comedy: 1003,
  Drama: 1004,
  Fantasy: 1005,
  Horror: 1006,
  Mystery: 1007,
  Romance: 1008,
  "Sci-Fi": 1009,
  "Slice of Life": 1010,
  Thriller: 1011,
  Supernatural: 1012,
  Sports: 1013,
  Mecha: 1014,
  Music: 1015,
  Psychological: 1016,
  Ecchi: 1017,
};

function mapGenres(genres: string[]): Genre[] {
  return genres.map((g) => ({
    id: ANIME_GENRE_MAP[g] || Math.abs(g.split("").reduce((a, c) => a + c.charCodeAt(0), 0)),
    name: g,
    slug: slugify(g),
  }));
}

function mapToTitleCard(media: AniListMedia): TitleCard {
  const ratings: RatingSource[] = [];

  if (media.averageScore) {
    ratings.push({
      source: "anilist",
      score: media.averageScore,
      maxScore: 100,
      label: "AniList",
    });
  }

  return {
    id: `anilist-${media.id}`,
    type: "anime",
    title: media.title.english || media.title.romaji,
    posterPath: media.coverImage.extraLarge || media.coverImage.large,
    backdropPath: media.bannerImage,
    year: media.startDate?.year || media.seasonYear || undefined,
    genres: mapGenres(media.genres),
    ratings,
    averageRating: media.averageScore ? media.averageScore / 10 : undefined,
    overview: media.description
      ? media.description.replace(/<[^>]*>/g, "").slice(0, 300)
      : "",
    popularity: media.popularity,
  };
}

// Simple in-memory cache
const anilistCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 3600 * 1000; // 1 hour

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function anilistQuery<T>(
  query: string,
  variables: Record<string, unknown> = {},
  retries = 3
): Promise<T> {
  const cacheKey = JSON.stringify({ query, variables });

  // Check cache
  const cached = anilistCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(ANILIST_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables }),
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(15000), // 15s timeout
      });

      if (res.ok) {
        const json = await res.json();
        
        if (json.errors) {
          throw new Error(`AniList GraphQL error: ${json.errors[0]?.message || "Unknown error"}`);
        }
        
        anilistCache.set(cacheKey, { data: json.data, timestamp: Date.now() });
        return json.data;
      }

      // Rate limit or server error - retry with backoff
      if (res.status === 429 || res.status >= 500) {
        lastError = new Error(`AniList API error: ${res.status}`);
        if (attempt < retries) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 8000);
          console.warn(`AniList API ${res.status}, retrying in ${delay}ms (attempt ${attempt + 1}/${retries})`);
          await sleep(delay);
          continue;
        }
      }

      throw new Error(`AniList API error: ${res.status}`);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        lastError = new Error("AniList API timeout");
        if (attempt < retries) {
          console.warn(`AniList API timeout, retrying (attempt ${attempt + 1}/${retries})`);
          await sleep(1000 * (attempt + 1));
          continue;
        }
      }
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < retries) {
        await sleep(1000 * (attempt + 1));
        continue;
      }
    }
  }

  throw lastError || new Error("AniList API request failed");
}

export async function getTrendingAnime(page = 1, perPage = 20): Promise<TitleCard[]> {
  const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(sort: TRENDING_DESC, type: ANIME, isAdult: false) {
          id
          idMal
          title { romaji english native }
          description
          coverImage { extraLarge large }
          bannerImage
          format
          episodes
          status
          season
          seasonYear
          startDate { year }
          averageScore
          meanScore
          popularity
          genres
          tags { name rank }
          studios { nodes { name isAnimationStudio } }
        }
      }
    }
  `;

  const data = await anilistQuery<{ Page: { media: AniListMedia[] } }>(query, { page, perPage });
  return data.Page.media.map(mapToTitleCard);
}

export async function searchAnime(search: string, page = 1): Promise<{
  results: TitleCard[];
  totalResults: number;
}> {
  const query = `
    query ($search: String, $page: Int) {
      Page(page: $page, perPage: 20) {
        pageInfo { total }
        media(search: $search, type: ANIME, isAdult: false, sort: SEARCH_MATCH) {
          id
          idMal
          title { romaji english native }
          description
          coverImage { extraLarge large }
          bannerImage
          format
          episodes
          status
          season
          seasonYear
          startDate { year }
          averageScore
          meanScore
          popularity
          genres
          tags { name rank }
          studios { nodes { name isAnimationStudio } }
        }
      }
    }
  `;

  const data = await anilistQuery<{
    Page: { pageInfo: { total: number }; media: AniListMedia[] };
  }>(query, { search, page });

  return {
    results: data.Page.media.map(mapToTitleCard),
    totalResults: data.Page.pageInfo.total,
  };
}

export async function getAnimeDetails(id: number): Promise<Title> {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        idMal
        title { romaji english native }
        description
        coverImage { extraLarge large }
        bannerImage
        format
        episodes
        duration
        status
        season
        seasonYear
        startDate { year }
        averageScore
        meanScore
        popularity
        genres
        tags { name rank }
        studios { nodes { name isAnimationStudio } }
        trailer { id site }
        recommendations(sort: RATING_DESC, perPage: 8) {
          nodes {
            mediaRecommendation {
              id
              idMal
              title { romaji english native }
              description
              coverImage { extraLarge large }
              bannerImage
              format
              episodes
              status
              seasonYear
              startDate { year }
              averageScore
              popularity
              genres
              tags { name rank }
              studios { nodes { name isAnimationStudio } }
            }
          }
        }
      }
    }
  `;

  const data = await anilistQuery<{ Media: AniListMedia }>(query, { id });
  const media = data.Media;

  const ratings: RatingSource[] = [];
  if (media.averageScore) {
    ratings.push({
      source: "anilist",
      score: media.averageScore,
      maxScore: 100,
      label: "AniList",
    });
  }

  const studio = media.studios.nodes.find((s) => s.isAnimationStudio);

  const similar = media.recommendations?.nodes
    .filter((n) => n.mediaRecommendation)
    .map((n) => mapToTitleCard(n.mediaRecommendation!)) || [];

  return {
    id: `anilist-${media.id}`,
    anilistId: media.id,
    malId: media.idMal || undefined,
    type: "anime",
    title: media.title.english || media.title.romaji,
    originalTitle: media.title.native || undefined,
    overview: media.description
      ? media.description.replace(/<[^>]*>/g, "")
      : "",
    posterPath: media.coverImage.extraLarge || media.coverImage.large,
    backdropPath: media.bannerImage,
    year: media.startDate?.year || media.seasonYear || undefined,
    genres: mapGenres(media.genres),
    episodeCount: media.episodes || undefined,
    runtime: media.duration || undefined,
    status: media.status,
    ratings,
    averageRating: media.averageScore ? media.averageScore / 10 : undefined,
    popularity: media.popularity,
    studio: studio?.name,
    trailer: media.trailer?.site === "youtube"
      ? `https://www.youtube.com/watch?v=${media.trailer.id}`
      : undefined,
    similar,
    tags: media.tags.slice(0, 10).map((t) => t.name),
  };
}

export interface AiringScheduleItem {
  id: number;
  airingAt: number;
  episode: number;
  media: {
    id: number;
    title: { romaji: string; english: string | null };
    coverImage: { large: string | null };
    format: string;
    episodes: number | null;
    averageScore: number | null;
    status: string;
  };
}

export async function getAiringSchedule(startTime: number, endTime: number): Promise<AiringScheduleItem[]> {
  const query = `
    query ($airingAtGreater: Int, $airingAtLesser: Int) {
      Page(page: 1, perPage: 50) {
        airingSchedules(airingAt_greater: $airingAtGreater, airingAt_lesser: $airingAtLesser, sort: TIME) {
          id
          airingAt
          episode
          media {
            id
            title { romaji english }
            coverImage { large }
            format
            episodes
            averageScore
            status
          }
        }
      }
    }
  `;

  const data = await anilistQuery<{ Page: { airingSchedules: AiringScheduleItem[] } }>(query, {
    airingAtGreater: startTime,
    airingAtLesser: endTime,
  });
  return data.Page.airingSchedules;
}

export async function getPopularAnimeByGenre(genre: string, page = 1): Promise<TitleCard[]> {
  const query = `
    query ($genre: String, $page: Int) {
      Page(page: $page, perPage: 20) {
        media(genre: $genre, type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
          id
          idMal
          title { romaji english native }
          description
          coverImage { extraLarge large }
          bannerImage
          format
          episodes
          status
          seasonYear
          startDate { year }
          averageScore
          popularity
          genres
          tags { name rank }
          studios { nodes { name isAnimationStudio } }
        }
      }
    }
  `;

  const data = await anilistQuery<{ Page: { media: AniListMedia[] } }>(query, { genre, page });
  return data.Page.media.map(mapToTitleCard);
}
