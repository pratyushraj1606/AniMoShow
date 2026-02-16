import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRating(score: number, maxScore: number): string {
  if (maxScore === 100) return `${Math.round(score)}%`;
  if (maxScore === 10) return score.toFixed(1);
  if (maxScore === 5) return score.toFixed(1);
  return score.toString();
}

export function getRatingColor(score: number, maxScore: number): string {
  const normalized = score / maxScore;
  if (normalized >= 0.8) return "text-[#4ade80]"; // green
  if (normalized >= 0.6) return "text-[#fbbf24]"; // yellow
  if (normalized >= 0.4) return "text-[#fb923c]"; // orange
  return "text-[#ef4444]"; // red
}

export function getTypeLabel(type: string): string {
  switch (type) {
    case "movie": return "Movie";
    case "tv": return "TV Show";
    case "anime": return "Anime";
    default: return type;
  }
}

export function getTypeColor(type: string): string {
  switch (type) {
    case "movie": return "bg-[#4a9eff]/10 text-[#4a9eff] border-[#4a9eff]/20"; // blue
    case "tv": return "bg-[#4ade80]/10 text-[#4ade80] border-[#4ade80]/20"; // green
    case "anime": return "bg-[#f472b6]/10 text-[#f472b6] border-[#f472b6]/20"; // pink
    default: return "bg-[#a0a0a0]/10 text-[#a0a0a0] border-[#a0a0a0]/20";
  }
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length).trimEnd() + "...";
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function tmdbImage(path: string | null, size: string = "w500"): string {
  if (!path) return "/placeholder-poster.svg";
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
