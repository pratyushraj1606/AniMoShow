"use client";

import { useState } from "react";
import { Search, Loader2, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn, tmdbImage } from "@/lib/utils";

interface MoodResult {
  titleId: string;
  title: string;
  type: string;
  year: number | null;
  overview: string;
  posterPath: string | null;
  similarity: number;
  moodMatch: string;
  genres: string[];
}

interface MoodResponse {
  interpretation: string;
  recommendations: MoodResult[];
  suggestions: string[];
}

interface MoodSearchBarProps {
  initialMood?: string;
  moodName?: string;
}

export default function MoodSearchBar({ initialMood, moodName }: MoodSearchBarProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MoodResponse | null>(null);

  const handleSearch = async (searchMood?: string) => {
    const mood = searchMood || query;
    if (!mood.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood: mood.trim(), count: 8 }),
      });

      if (res.ok) {
        const data = await res.json();
        setResult(data);
      }
    } catch {
      // Silent fail
    }

    setLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Search Input */}
      <div className="max-w-2xl">
        <div className="relative">
          <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#404040]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder={`Describe how you feel... (e.g. "nostalgic and need something beautiful")`}
            className="w-full rounded-xl bg-black border border-[#1a1a1a] pl-11 pr-24 py-3.5 text-[12px] font-extralight text-white placeholder:text-[#404040] outline-none focus:border-[#2a2a2a] transition-colors"
            disabled={loading}
          />
          <button
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-white hover:bg-[#f5f5f5] px-4 py-1.5 text-[11px] font-extralight text-black transition-colors disabled:opacity-30"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Quick mood buttons */}
        {!result && (
          <div className="flex flex-wrap gap-2 mt-4">
            {initialMood && (
              <button
                onClick={() => { setQuery(initialMood); handleSearch(initialMood); }}
                className="rounded-lg bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] px-3 py-1.5 text-[10px] font-extralight text-[#707070] hover:text-white transition-colors"
              >
                Search &quot;{moodName}&quot; vibe
              </button>
            )}
            <button
              onClick={() => { setQuery("I want to ugly cry"); handleSearch("I want to ugly cry"); }}
              className="rounded-lg bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] px-3 py-1.5 text-[10px] font-extralight text-[#707070] hover:text-white transition-colors"
            >
              I want to ugly cry
            </button>
            <button
              onClick={() => { setQuery("something mind-bending that'll mess me up"); handleSearch("something mind-bending that'll mess me up"); }}
              className="rounded-lg bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] px-3 py-1.5 text-[10px] font-extralight text-[#707070] hover:text-white transition-colors"
            >
              Mind-bending
            </button>
            <button
              onClick={() => { setQuery("cozy rainy night comfort watch"); handleSearch("cozy rainy night comfort watch"); }}
              className="rounded-lg bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] px-3 py-1.5 text-[10px] font-extralight text-[#707070] hover:text-white transition-colors"
            >
              Cozy night
            </button>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center gap-3 text-[#505050]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-[11px] font-extralight">Understanding your mood...</span>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-8">
          {/* AI Interpretation */}
          {result.interpretation && (
            <div className="rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] p-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-gradient-to-br from-[#8b5cf6] to-[#ec4899]">
                  <Sparkles className="h-2.5 w-2.5 text-white" />
                </div>
                <span className="text-[10px] text-[#505050] font-extralight uppercase tracking-wider">AMS Mood Engine</span>
              </div>
              <p className="text-[13px] text-[#c0c0c0] font-extralight leading-relaxed">
                {result.interpretation}
              </p>
            </div>
          )}

          {/* Recommendation Cards */}
          {result.recommendations.length > 0 && (
            <div className="space-y-4">
              {result.recommendations.map((rec) => {
                const href = rec.titleId.startsWith("anilist-")
                  ? `/title/${rec.titleId}`
                  : `/title/${rec.titleId}`;

                const isExternal = rec.posterPath?.startsWith("http");
                const posterSrc = isExternal
                  ? rec.posterPath!
                  : tmdbImage(rec.posterPath, "w185");

                return (
                  <Link
                    key={rec.titleId}
                    href={href}
                    className="flex gap-4 rounded-xl bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] p-4 transition-colors group"
                  >
                    {/* Poster */}
                    <div className="relative w-16 h-24 rounded-lg overflow-hidden bg-[#0a0a0a] shrink-0">
                      {rec.posterPath ? (
                        <Image
                          src={posterSrc}
                          alt={rec.title}
                          fill
                          className="object-cover"
                          sizes="64px"
                          unoptimized={isExternal}
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-[#2a2a2a] text-xs">?</span>
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <h3 className="text-[13px] font-extralight text-white group-hover:text-[#c0c0c0] transition-colors truncate">
                          {rec.title}
                        </h3>
                        <span className={cn(
                          "shrink-0 text-[8px] font-extralight uppercase tracking-wider px-1.5 py-0.5 rounded",
                          rec.type === "anime" && "bg-[#f472b6]/10 text-[#f472b6]",
                          rec.type === "movie" && "bg-[#4a9eff]/10 text-[#4a9eff]",
                          rec.type === "tv" && "bg-[#4ade80]/10 text-[#4ade80]"
                        )}>
                          {rec.type === "tv" ? "TV" : rec.type}
                        </span>
                      </div>

                      {rec.year && (
                        <p className="text-[10px] text-[#404040] font-extralight mb-2">
                          {rec.year} · {rec.genres.slice(0, 3).join(", ")}
                        </p>
                      )}

                      {/* Mood Match Explanation */}
                      <p className="text-[11px] text-[#707070] font-extralight leading-relaxed line-clamp-2">
                        {rec.moodMatch}
                      </p>
                    </div>

                    {/* Similarity Score */}
                    <div className="shrink-0 flex flex-col items-end justify-center">
                      <span className="text-[18px] font-extralight text-[#404040]">
                        {Math.round(rec.similarity * 100)}%
                      </span>
                      <span className="text-[8px] text-[#303030] font-extralight uppercase tracking-wider">
                        match
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Follow-up Suggestions */}
          {result.suggestions.length > 0 && (
            <div>
              <p className="text-[10px] text-[#404040] font-extralight uppercase tracking-wider mb-3">
                You might also like
              </p>
              <div className="flex flex-wrap gap-2">
                {result.suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => { setQuery(suggestion); handleSearch(suggestion); }}
                    className="rounded-lg bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] px-3.5 py-2 text-[10px] font-extralight text-[#707070] hover:text-white transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
