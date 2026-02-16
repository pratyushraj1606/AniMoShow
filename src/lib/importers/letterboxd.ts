/**
 * Letterboxd CSV Import Parser
 *
 * Letterboxd exports ratings as CSV with columns:
 * Date, Name, Year, Letterboxd URI, Rating
 *
 * Ratings are on a 0.5-5.0 scale (we convert to 1-10).
 * We search TMDB to match each title and build the user's taste profile.
 */

export interface LetterboxdEntry {
  date: string;
  name: string;
  year: number | null;
  letterboxdUri: string;
  rating: number; // 0.5 - 5.0 scale
  ratingConverted: number; // 1-10 scale
}

export interface ImportResult {
  total: number;
  matched: number;
  failed: number;
  entries: {
    name: string;
    year: number | null;
    rating: number;
    titleId: string | null;
    status: "matched" | "not_found" | "error";
  }[];
}

/**
 * Parse Letterboxd CSV text into structured entries.
 * Handles the standard Letterboxd ratings export format.
 */
export function parseLetterboxdCSV(csvText: string): LetterboxdEntry[] {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];

  // Parse header to find column indices
  const header = parseCSVLine(lines[0]);
  const nameIdx = header.findIndex((h) => h.toLowerCase() === "name");
  const yearIdx = header.findIndex((h) => h.toLowerCase() === "year");
  const ratingIdx = header.findIndex((h) => h.toLowerCase() === "rating");
  const dateIdx = header.findIndex((h) => h.toLowerCase() === "date");
  const uriIdx = header.findIndex(
    (h) => h.toLowerCase() === "letterboxd uri"
  );

  if (nameIdx === -1 || ratingIdx === -1) {
    throw new Error(
      "Invalid Letterboxd CSV: missing Name or Rating columns"
    );
  }

  const entries: LetterboxdEntry[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const cols = parseCSVLine(line);
    const name = cols[nameIdx]?.trim();
    const yearStr = yearIdx >= 0 ? cols[yearIdx]?.trim() : "";
    const ratingStr = cols[ratingIdx]?.trim();
    const date = dateIdx >= 0 ? cols[dateIdx]?.trim() || "" : "";
    const uri = uriIdx >= 0 ? cols[uriIdx]?.trim() || "" : "";

    if (!name || !ratingStr) continue;

    const rating = parseFloat(ratingStr);
    if (isNaN(rating) || rating <= 0) continue;

    const year = yearStr ? parseInt(yearStr) : null;

    entries.push({
      date,
      name,
      year: year && !isNaN(year) ? year : null,
      letterboxdUri: uri,
      rating,
      ratingConverted: Math.round(rating * 2), // 0.5-5.0 → 1-10
    });
  }

  return entries;
}

/**
 * Parse a single CSV line handling quoted fields with commas.
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

/**
 * Search TMDB for a movie by title and year.
 * Returns the TMDB movie ID or null if not found.
 */
export async function matchToTMDB(
  name: string,
  year: number | null
): Promise<{ tmdbId: number; titleId: string } | null> {
  const TMDB_API_KEY = process.env.TMDB_API_KEY;
  if (!TMDB_API_KEY) return null;

  const query = encodeURIComponent(name);
  const yearParam = year ? `&year=${year}` : "";
  const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${query}${yearParam}&page=1`;

  try {
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return null;

    const data = await res.json();
    const results = data.results;

    if (!results || results.length === 0) return null;

    // Best match: exact year match or first result
    const exactMatch = year
      ? results.find(
          (r: { release_date?: string }) =>
            r.release_date?.startsWith(String(year))
        )
      : null;

    const match = exactMatch || results[0];
    return {
      tmdbId: match.id,
      titleId: `tmdb-movie-${match.id}`,
    };
  } catch {
    return null;
  }
}
