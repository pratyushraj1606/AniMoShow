export type ContentType = "movie" | "tv" | "anime";

export interface Title {
  id: string;
  tmdbId?: number;
  anilistId?: number;
  malId?: number;
  imdbId?: string;
  type: ContentType;
  title: string;
  originalTitle?: string;
  tagline?: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate?: string;
  year?: number;
  genres: Genre[];
  runtime?: number;
  episodeCount?: number;
  seasonCount?: number;
  status?: string;
  ratings: RatingSource[];
  averageRating?: number;
  popularity?: number;
  voteCount?: number;
  studio?: string;
  cast?: CastMember[];
  trailer?: string;
  similar?: TitleCard[];
  tags?: string[];
}

export interface TitleCard {
  id: string;
  type: ContentType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  year?: number;
  genres: Genre[];
  ratings: RatingSource[];
  averageRating?: number;
  overview: string;
  popularity?: number;
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
}

export interface RatingSource {
  source: "imdb" | "rottentomatoes" | "metacritic" | "tmdb" | "mal" | "anilist";
  score: number;
  maxScore: number;
  voteCount?: number;
  label: string;
  icon?: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface SearchResult {
  results: TitleCard[];
  totalResults: number;
  page: number;
  totalPages: number;
}

export interface Mood {
  slug: string;
  name: string;
  description: string;
  gradient: string;
  emoji: string;
  keywords: string[];
}

export interface TrendingSection {
  title: string;
  subtitle?: string;
  items: TitleCard[];
  type?: ContentType | "all";
}

export interface ApiResponse<T> {
  data: T;
  error?: string;
  cached?: boolean;
}
