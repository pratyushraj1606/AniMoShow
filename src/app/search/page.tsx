"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Film, Tv, Clapperboard, Flame, Loader2, Clock, TrendingUp, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import TitleCard from "@/components/shared/TitleCard";
import { cn, tmdbImage } from "@/lib/utils";
import { getSearchHistory, addToSearchHistory, removeFromSearchHistory, clearSearchHistory } from "@/lib/search-history";
import type { TitleCard as TitleCardType } from "@/types";

const TYPE_FILTERS = [
  { value: "all" as const, label: "All", icon: Flame },
  { value: "movie" as const, label: "Movies", icon: Film },
  { value: "tv" as const, label: "TV Shows", icon: Tv },
  { value: "anime" as const, label: "Anime", icon: Clapperboard },
];

interface Suggestion {
  id: string;
  title: string;
  type: string;
  year?: number;
  posterPath: string | null;
}

const TRENDING_SEARCHES = [
  "Attack on Titan", "Dune", "Breaking Bad", "One Piece",
  "The Last of Us", "Oppenheimer", "Demon Slayer", "Succession",
];

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";
  const initialType = searchParams.get("type") || "all";

  const [query, setQuery] = useState(initialQuery);
  const [activeType, setActiveType] = useState(initialType);
  const [results, setResults] = useState<TitleCardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searched, setSearched] = useState(false);

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const suggestionsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const [history, setHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    setHistory(getSearchHistory());
  }, []);

  const performSearch = useCallback(async (q: string, type: string) => {
    setLoading(true);
    setSearched(true);

    if (q.trim()) {
      addToSearchHistory(q.trim());
      setHistory(getSearchHistory());
    }

    try {
      if (q.trim()) {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&type=${type}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
          setLoading(false);
          return;
        }
      }

      const res = await fetch(`/api/trending?type=${type === "all" ? "all" : type}`);
      if (res.ok) {
        const data = await res.json();
        let items = data.results || [];
        if (type !== "all") {
          items = items.filter((r: TitleCardType) => r.type === type);
        }
        setResults(items);
      }
    } catch {
      setResults([]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    const q = searchParams.get("q") || "";
    const t = searchParams.get("type") || "all";
    setQuery(q);
    setActiveType(t);
    performSearch(q, t);
  }, [searchParams, performSearch]);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setSuggestionsLoading(true);
    try {
      const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data.suggestions || []);
        setShowSuggestions(data.suggestions.length > 0);
      }
    } catch {
      setSuggestions([]);
    }
    setSuggestionsLoading(false);
  }, []);

  const handleInputChange = (value: string) => {
    setQuery(value);
    setShowHistory(false);

    if (suggestionsTimer.current) clearTimeout(suggestionsTimer.current);

    suggestionsTimer.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
        setShowHistory(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    setShowHistory(false);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (activeType !== "all") params.set("type", activeType);
    router.push(`/search?${params.toString()}`);
  };

  const handleTypeChange = (type: string) => {
    setActiveType(type);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (type !== "all") params.set("type", type);
    router.push(`/search?${params.toString()}`);
  };

  const handleSuggestionClick = (suggestion: Suggestion) => {
    setShowSuggestions(false);
    router.push(`/title/${suggestion.id}`);
  };

  const handleHistoryClick = (q: string) => {
    setShowHistory(false);
    setQuery(q);
    const params = new URLSearchParams();
    params.set("q", q);
    if (activeType !== "all") params.set("type", activeType);
    router.push(`/search?${params.toString()}`);
  };

  const handleRemoveHistory = (e: React.MouseEvent, q: string) => {
    e.stopPropagation();
    removeFromSearchHistory(q);
    setHistory(getSearchHistory());
  };

  const handleClearHistory = () => {
    clearSearchHistory();
    setHistory([]);
  };

  const handleQuickSearch = (q: string) => {
    setQuery(q);
    const params = new URLSearchParams();
    params.set("q", q);
    router.push(`/search?${params.toString()}`);
  };

  const pageTitle = query
    ? `Results for "${query}"`
    : activeType === "movie"
    ? "Movies"
    : activeType === "tv"
    ? "TV Shows"
    : activeType === "anime"
    ? "Anime"
    : "Discover";

  return (
    <div className="pt-20 pb-16 px-6">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-light text-white mb-5 tracking-tight">
            {pageTitle}
          </h1>

          {/* Search Bar with Autocomplete */}
          <div className="relative mb-4">
            <form onSubmit={handleSearch}>
              <div className="flex items-center gap-3 rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-5 py-3 focus-within:border-[#333333] transition-colors">
                <Search className="h-4 w-4 text-[#505050] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onFocus={() => {
                    if (suggestions.length > 0) setShowSuggestions(true);
                    else if (!query && history.length > 0) setShowHistory(true);
                  }}
                  placeholder="Search for movies, TV shows, anime..."
                  className="flex-1 bg-transparent text-[14px] text-white placeholder:text-[#404040] outline-none"
                />
                {suggestionsLoading && <Loader2 className="h-3.5 w-3.5 text-[#505050] animate-spin shrink-0" />}
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSuggestions([]);
                      setShowSuggestions(false);
                      const params = new URLSearchParams();
                      if (activeType !== "all") params.set("type", activeType);
                      router.push(`/search?${params.toString()}`);
                    }}
                    className="text-[#505050] hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>

            {/* Suggestions Dropdown */}
            <AnimatePresence>
              {showSuggestions && suggestions.length > 0 && (
                <motion.div
                  ref={suggestionsRef}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] overflow-hidden shadow-2xl"
                >
                  {suggestions.map((s, i) => {
                    const isExternal = s.posterPath?.startsWith("http");
                    const posterSrc = isExternal ? s.posterPath! : s.posterPath ? tmdbImage(s.posterPath, "w92") : null;

                    return (
                      <button
                        key={`${s.id}-${i}`}
                        onClick={() => handleSuggestionClick(s)}
                        className="w-full flex items-center gap-3.5 px-4 py-3 hover:bg-white/[0.04] transition-colors text-left border-b border-[#111111] last:border-0"
                      >
                        {posterSrc ? (
                          <div className="relative w-8 h-11 rounded-md overflow-hidden shrink-0 bg-[#111111]">
                            <Image src={posterSrc} alt={s.title} fill className="object-cover" sizes="32px" />
                          </div>
                        ) : (
                          <div className="w-8 h-11 rounded-md bg-[#111111] shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] text-white truncate">{s.title}</p>
                          <p className="text-[11px] text-[#505050]">
                            {s.type}{s.year ? ` · ${s.year}` : ""}
                          </p>
                        </div>
                      </button>
                    );
                  })}

                  <Link
                    href={`/search?q=${encodeURIComponent(query)}`}
                    onClick={() => setShowSuggestions(false)}
                    className="block w-full text-center py-3 text-[12px] text-[#606060] hover:text-white hover:bg-white/[0.03] transition-colors border-t border-[#151515]"
                  >
                    See all results for &quot;{query}&quot;
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>

            {/* History Dropdown */}
            <AnimatePresence>
              {showHistory && !showSuggestions && history.length > 0 && (
                <motion.div
                  ref={suggestionsRef}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] overflow-hidden shadow-2xl"
                >
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#111111]">
                    <span className="text-[11px] text-[#505050] font-medium">Recent Searches</span>
                    <button
                      onClick={handleClearHistory}
                      className="text-[10px] text-[#404040] hover:text-white transition-colors"
                    >
                      Clear all
                    </button>
                  </div>
                  {history.map((q, i) => (
                    <button
                      key={`${q}-${i}`}
                      onClick={() => handleHistoryClick(q)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.04] transition-colors text-left border-b border-[#0e0e0e] last:border-0 group"
                    >
                      <Clock className="h-3.5 w-3.5 text-[#303030] shrink-0" />
                      <span className="flex-1 text-[13px] text-[#808080]">{q}</span>
                      <button
                        onClick={(e) => handleRemoveHistory(e, q)}
                        className="opacity-0 group-hover:opacity-100 text-[#404040] hover:text-red-400 transition-all shrink-0"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Type Filters */}
          <div className="flex items-center gap-1.5">
            {TYPE_FILTERS.map((filter) => (
              <button
                key={filter.value}
                onClick={() => handleTypeChange(filter.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all",
                  activeType === filter.value
                    ? "bg-white/10 text-white border border-white/20"
                    : "text-[#606060] hover:text-white border border-transparent hover:bg-white/[0.03]"
                )}
              >
                <filter.icon className="h-3.5 w-3.5" />
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trending Searches (shown when no query) */}
        {!query && !loading && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-3.5 w-3.5 text-[#404040]" />
              <span className="text-[11px] text-[#404040] font-medium uppercase tracking-[0.1em]">Trending Searches</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TRENDING_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => handleQuickSearch(term)}
                  className="rounded-lg bg-[#060606] border border-[#111111] px-3.5 py-2 text-[12px] text-[#606060] hover:text-white hover:border-[#222222] transition-all"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Recent History (shown when no query, has history) */}
        {!query && !loading && history.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[#404040]" />
                <span className="text-[11px] text-[#404040] font-medium uppercase tracking-[0.1em]">Recent Searches</span>
              </div>
              <button onClick={handleClearHistory} className="text-[10px] text-[#303030] hover:text-white transition-colors flex items-center gap-1">
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {history.map((q, i) => (
                <button
                  key={`${q}-${i}`}
                  onClick={() => handleQuickSearch(q)}
                  className="flex items-center gap-1.5 rounded-lg bg-white/[0.03] border border-[#1a1a1a] px-3.5 py-2 text-[12px] text-[#707070] hover:text-white hover:border-[#2a2a2a] transition-all"
                >
                  <Clock className="h-3 w-3 text-[#303030]" />
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-5 w-5 text-white animate-spin" />
            <span className="text-[13px] text-[#505050]">Loading content...</span>
          </div>
        ) : results.length > 0 ? (
          <>
            <p className="text-[12px] text-[#404040] mb-5">
              {results.length} {results.length === 1 ? "result" : "results"}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {results.map((item) => (
                <TitleCard key={item.id} item={item} />
              ))}
            </div>
          </>
        ) : searched ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="h-8 w-8 text-[#303030] mb-4" />
            <h3 className="text-[15px] font-medium text-white mb-2">
              No results found
            </h3>
            <p className="text-[13px] text-[#505050] max-w-xs">
              Try a different search term or browse by category
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
