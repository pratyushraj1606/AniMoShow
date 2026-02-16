import { TitleCard, Title, RatingSource, ContentType, Genre } from "@/types";

const TMDB_API_KEY = process.env.TMDB_API_KEY || "";
const TMDB_BASE = process.env.TMDB_BASE_URL || "https://api.themoviedb.org/3";

interface TMDBGenre {
  id: number;
  name: string;
}

interface TMDBResult {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  genres?: TMDBGenre[];
  vote_average: number;
  vote_count: number;
  popularity: number;
  media_type?: string;
  runtime?: number;
  number_of_episodes?: number;
  number_of_seasons?: number;
  status?: string;
  tagline?: string;
  imdb_id?: string;
  production_companies?: { id: number; name: string }[];
  credits?: {
    cast: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
  };
  videos?: {
    results: {
      key: string;
      site: string;
      type: string;
    }[];
  };
  similar?: {
    results: TMDBResult[];
  };
}

function slugify(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function mapGenre(g: { id: number; name: string }): Genre {
  return { id: g.id, name: g.name, slug: slugify(g.name) };
}

function getYear(dateStr?: string): number | undefined {
  if (!dateStr) return undefined;
  const year = parseInt(dateStr.split("-")[0]);
  return isNaN(year) ? undefined : year;
}

// Simple in-memory cache
const tmdbCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 3600 * 1000; // 1 hour

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function tmdbFetch<T>(
  endpoint: string,
  params: Record<string, string> = {},
  retries = 3
): Promise<T> {
  const url = new URL(`${TMDB_BASE}${endpoint}`);
  url.searchParams.set("api_key", TMDB_API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  
  const cacheKey = url.toString();

  // Check cache
  const cached = tmdbCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(cacheKey, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(15000), // 15s timeout
      });

      if (res.ok) {
        const data = await res.json();
        tmdbCache.set(cacheKey, { data, timestamp: Date.now() });
        return data;
      }

      // Rate limit or server error - retry with backoff
      if (res.status === 429 || res.status >= 500) {
        lastError = new Error(`TMDB API error: ${res.status} ${res.statusText}`);
        if (attempt < retries) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 8000); // Exponential backoff, max 8s
          console.warn(`TMDB API ${res.status}, retrying in ${delay}ms (attempt ${attempt + 1}/${retries})`);
          await sleep(delay);
          continue;
        }
      }

      // Client error (4xx) - don't retry
      throw new Error(`TMDB API error: ${res.status} ${res.statusText}`);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        lastError = new Error("TMDB API timeout");
        if (attempt < retries) {
          console.warn(`TMDB API timeout, retrying (attempt ${attempt + 1}/${retries})`);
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

  throw lastError || new Error("TMDB API request failed");
}

function mapToTitleCard(item: TMDBResult, type: ContentType): TitleCard {
  const title = item.title || item.name || "Unknown";
  const date = item.release_date || item.first_air_date;
  const ratings: RatingSource[] = [];

  if (item.vote_average > 0) {
    ratings.push({
      source: "tmdb",
      score: Math.round(item.vote_average * 10) / 10,
      maxScore: 10,
      voteCount: item.vote_count,
      label: "TMDB",
    });
  }

  return {
    id: `tmdb-${type}-${item.id}`,
    type,
    title,
    posterPath: item.poster_path,
    backdropPath: item.backdrop_path,
    year: getYear(date),
    genres: (item.genre_ids || []).map((gid) => {
      const found = GENRE_MAP[gid];
      return found || { id: gid, name: "Unknown", slug: "unknown" };
    }),
    ratings,
    averageRating: item.vote_average,
    overview: item.overview || "",
    popularity: item.popularity,
  };
}

const GENRE_MAP: Record<number, Genre> = {
  28: { id: 28, name: "Action", slug: "action" },
  12: { id: 12, name: "Adventure", slug: "adventure" },
  16: { id: 16, name: "Animation", slug: "animation" },
  35: { id: 35, name: "Comedy", slug: "comedy" },
  80: { id: 80, name: "Crime", slug: "crime" },
  99: { id: 99, name: "Documentary", slug: "documentary" },
  18: { id: 18, name: "Drama", slug: "drama" },
  10751: { id: 10751, name: "Family", slug: "family" },
  14: { id: 14, name: "Fantasy", slug: "fantasy" },
  36: { id: 36, name: "History", slug: "history" },
  27: { id: 27, name: "Horror", slug: "horror" },
  10402: { id: 10402, name: "Music", slug: "music" },
  9648: { id: 9648, name: "Mystery", slug: "mystery" },
  10749: { id: 10749, name: "Romance", slug: "romance" },
  878: { id: 878, name: "Sci-Fi", slug: "sci-fi" },
  53: { id: 53, name: "Thriller", slug: "thriller" },
  10752: { id: 10752, name: "War", slug: "war" },
  37: { id: 37, name: "Western", slug: "western" },
  10759: { id: 10759, name: "Action & Adventure", slug: "action-adventure" },
  10762: { id: 10762, name: "Kids", slug: "kids" },
  10763: { id: 10763, name: "News", slug: "news" },
  10764: { id: 10764, name: "Reality", slug: "reality" },
  10765: { id: 10765, name: "Sci-Fi & Fantasy", slug: "sci-fi-fantasy" },
  10766: { id: 10766, name: "Soap", slug: "soap" },
  10767: { id: 10767, name: "Talk", slug: "talk" },
  10768: { id: 10768, name: "War & Politics", slug: "war-politics" },
};

export async function getTrending(
  mediaType: "movie" | "tv" | "all" = "all",
  timeWindow: "day" | "week" = "week"
): Promise<TitleCard[]> {
  const data = await tmdbFetch<{ results: TMDBResult[] }>(
    `/trending/${mediaType}/${timeWindow}`
  );

  return data.results.map((item) => {
    const type: ContentType =
      item.media_type === "tv" || (!item.title && item.name) ? "tv" : "movie";
    return mapToTitleCard(item, type);
  });
}

export async function searchMulti(query: string, page = 1): Promise<{
  results: TitleCard[];
  totalResults: number;
  totalPages: number;
}> {
  const data = await tmdbFetch<{
    results: TMDBResult[];
    total_results: number;
    total_pages: number;
  }>("/search/multi", { query, page: page.toString() });

  const results = data.results
    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
    .map((item) => {
      const type: ContentType = item.media_type === "tv" ? "tv" : "movie";
      return mapToTitleCard(item, type);
    });

  return {
    results,
    totalResults: data.total_results,
    totalPages: data.total_pages,
  };
}

export async function getMovieDetails(id: number): Promise<Title> {
  const data = await tmdbFetch<TMDBResult>(`/movie/${id}`, {
    append_to_response: "credits,videos,similar",
  });

  const ratings: RatingSource[] = [];
  if (data.vote_average > 0) {
    ratings.push({
      source: "tmdb",
      score: Math.round(data.vote_average * 10) / 10,
      maxScore: 10,
      voteCount: data.vote_count,
      label: "TMDB",
    });
  }

  const trailer = data.videos?.results.find(
    (v) => v.site === "YouTube" && v.type === "Trailer"
  );

  return {
    id: `tmdb-movie-${data.id}`,
    tmdbId: data.id,
    imdbId: data.imdb_id,
    type: "movie",
    title: data.title || "Unknown",
    originalTitle: data.original_title,
    tagline: data.tagline,
    overview: data.overview,
    posterPath: data.poster_path,
    backdropPath: data.backdrop_path,
    releaseDate: data.release_date,
    year: getYear(data.release_date),
    genres: (data.genres || []).map(mapGenre),
    runtime: data.runtime,
    status: data.status,
    ratings,
    averageRating: data.vote_average,
    popularity: data.popularity,
    voteCount: data.vote_count,
    studio: data.production_companies?.[0]?.name,
    cast: data.credits?.cast.slice(0, 10).map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character,
      profilePath: c.profile_path,
    })),
    trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : undefined,
    similar: data.similar?.results.slice(0, 8).map((s) => mapToTitleCard(s, "movie")),
  };
}

export async function getTVDetails(id: number): Promise<Title> {
  const data = await tmdbFetch<TMDBResult>(`/tv/${id}`, {
    append_to_response: "credits,videos,similar",
  });

  const ratings: RatingSource[] = [];
  if (data.vote_average > 0) {
    ratings.push({
      source: "tmdb",
      score: Math.round(data.vote_average * 10) / 10,
      maxScore: 10,
      voteCount: data.vote_count,
      label: "TMDB",
    });
  }

  const trailer = data.videos?.results.find(
    (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
  );

  return {
    id: `tmdb-tv-${data.id}`,
    tmdbId: data.id,
    type: "tv",
    title: data.name || "Unknown",
    originalTitle: data.original_name,
    tagline: data.tagline,
    overview: data.overview,
    posterPath: data.poster_path,
    backdropPath: data.backdrop_path,
    releaseDate: data.first_air_date,
    year: getYear(data.first_air_date),
    genres: (data.genres || []).map(mapGenre),
    episodeCount: data.number_of_episodes,
    seasonCount: data.number_of_seasons,
    status: data.status,
    ratings,
    averageRating: data.vote_average,
    popularity: data.popularity,
    voteCount: data.vote_count,
    studio: data.production_companies?.[0]?.name,
    cast: data.credits?.cast.slice(0, 10).map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character,
      profilePath: c.profile_path,
    })),
    trailer: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : undefined,
    similar: data.similar?.results.slice(0, 8).map((s) => mapToTitleCard(s, "tv")),
  };
}

export async function discoverByGenre(
  genreId: number,
  type: "movie" | "tv" = "movie",
  page = 1
): Promise<TitleCard[]> {
  const data = await tmdbFetch<{ results: TMDBResult[] }>(`/discover/${type}`, {
    with_genres: genreId.toString(),
    sort_by: "popularity.desc",
    page: page.toString(),
  });

  return data.results.map((item) => mapToTitleCard(item, type as ContentType));
}

export async function getTopRated(type: "movie" | "tv" = "movie"): Promise<TitleCard[]> {
  const data = await tmdbFetch<{ results: TMDBResult[] }>(`/${type}/top_rated`);
  return data.results.map((item) => mapToTitleCard(item, type as ContentType));
}

export async function discoverWithFilters(
  type: "movie" | "tv",
  options: {
    genreId?: number;
    year?: string;
    minRating?: string;
    sortBy?: string;
    page?: number;
  } = {}
): Promise<{ results: TitleCard[]; totalPages: number }> {
  const params: Record<string, string> = {
    sort_by: options.sortBy || "popularity.desc",
    page: (options.page || 1).toString(),
  };

  if (options.genreId) params.with_genres = options.genreId.toString();
  if (options.minRating) params["vote_average.gte"] = options.minRating;
  if (options.year) {
    if (type === "movie") {
      params.primary_release_year = options.year;
    } else {
      params.first_air_date_year = options.year;
    }
  }

  params["vote_count.gte"] = "50";

  const data = await tmdbFetch<{ results: TMDBResult[]; total_pages: number }>(`/discover/${type}`, params);
  return {
    results: data.results.map((item) => mapToTitleCard(item, type as ContentType)),
    totalPages: data.total_pages,
  };
}

export { GENRE_MAP };
