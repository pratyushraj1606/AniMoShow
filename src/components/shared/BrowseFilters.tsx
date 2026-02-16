"use client";

import { useState, useEffect, useCallback } from "react";
import { SlidersHorizontal, ChevronDown, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import TitleCard from "@/components/shared/TitleCard";
import { cn } from "@/lib/utils";
import type { TitleCard as TitleCardType } from "@/types";

const GENRES: { id: number; name: string }[] = [
  { id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" }, { id: 80, name: "Crime" }, { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" }, { id: 10751, name: "Family" }, { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" }, { id: 9648, name: "Mystery" }, { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" }, { id: 53, name: "Thriller" }, { id: 10752, name: "War" },
];

const TV_GENRES: { id: number; name: string }[] = [
  { id: 10759, name: "Action & Adventure" }, { id: 16, name: "Animation" }, { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" }, { id: 99, name: "Documentary" }, { id: 18, name: "Drama" },
  { id: 10751, name: "Family" }, { id: 10762, name: "Kids" }, { id: 9648, name: "Mystery" },
  { id: 10765, name: "Sci-Fi & Fantasy" }, { id: 10768, name: "War & Politics" },
];

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most Popular" },
  { value: "vote_average.desc", label: "Highest Rated" },
  { value: "primary_release_date.desc", label: "Newest First" },
  { value: "primary_release_date.asc", label: "Oldest First" },
  { value: "revenue.desc", label: "Highest Revenue" },
];

const YEARS = Array.from({ length: 30 }, (_, i) => (new Date().getFullYear() - i).toString());

const RATINGS = [
  { value: "", label: "Any" },
  { value: "5", label: "5+" },
  { value: "6", label: "6+" },
  { value: "7", label: "7+" },
  { value: "8", label: "8+" },
  { value: "9", label: "9+" },
];

interface BrowseFiltersProps {
  type: "movie" | "tv";
  initialItems: TitleCardType[];
}

export default function BrowseFilters({ type, initialItems }: BrowseFiltersProps) {
  const [genre, setGenre] = useState("");
  const [year, setYear] = useState("");
  const [rating, setRating] = useState("");
  const [sort, setSort] = useState("popularity.desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [items, setItems] = useState<TitleCardType[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const hasFilters = genre !== "" || year !== "" || rating !== "" || sort !== "popularity.desc";
  const genres = type === "tv" ? TV_GENRES : GENRES;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ type, sort, page: page.toString() });
      if (genre) params.set("genre", genre);
      if (year) params.set("year", year);
      if (rating) params.set("rating", rating);

      const res = await fetch(`/api/browse?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.results || []);
        setTotalPages(Math.min(data.totalPages || 1, 500));
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, [type, genre, year, rating, sort, page]);

  useEffect(() => {
    if (hasFilters || page > 1) {
      fetchData();
    } else {
      setItems(initialItems);
    }
  }, [genre, year, rating, sort, page, hasFilters, fetchData, initialItems]);

  const resetFilters = () => {
    setGenre("");
    setYear("");
    setRating("");
    setSort("popularity.desc");
    setPage(1);
    setItems(initialItems);
  };

  return (
    <div>
      {/* Filter Toggle */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            "flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[12px] font-medium transition-all border",
            showFilters || hasFilters
              ? "bg-white/[0.06] border-white/10 text-white"
              : "bg-transparent border-[#1a1a1a] text-[#606060] hover:text-white hover:border-[#333333]"
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
          {hasFilters && (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] text-black font-bold">
              {[genre, year, rating, sort !== "popularity.desc" ? "1" : ""].filter(Boolean).length}
            </span>
          )}
        </button>

        {hasFilters && (
          <button onClick={resetFilters} className="text-[11px] text-[#505050] hover:text-white transition-colors">
            Clear all
          </button>
        )}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="rounded-2xl bg-[#060606] border border-[#111111] p-5 mb-8 space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Genre */}
            <div>
              <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Genre</label>
              <div className="relative">
                <select
                  value={genre}
                  onChange={(e) => { setGenre(e.target.value); setPage(1); }}
                  className="w-full appearance-none rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-3.5 py-2.5 text-[12px] text-white outline-none focus:border-[#333333] transition-all pr-8"
                >
                  <option value="">All Genres</option>
                  {genres.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-[#404040] pointer-events-none" />
              </div>
            </div>

            {/* Year */}
            <div>
              <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Year</label>
              <div className="relative">
                <select
                  value={year}
                  onChange={(e) => { setYear(e.target.value); setPage(1); }}
                  className="w-full appearance-none rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-3.5 py-2.5 text-[12px] text-white outline-none focus:border-[#333333] transition-all pr-8"
                >
                  <option value="">All Years</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-[#404040] pointer-events-none" />
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Min Rating</label>
              <div className="relative">
                <select
                  value={rating}
                  onChange={(e) => { setRating(e.target.value); setPage(1); }}
                  className="w-full appearance-none rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-3.5 py-2.5 text-[12px] text-white outline-none focus:border-[#333333] transition-all pr-8"
                >
                  {RATINGS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-[#404040] pointer-events-none" />
              </div>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Sort By</label>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }}
                  className="w-full appearance-none rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-3.5 py-2.5 text-[12px] text-white outline-none focus:border-[#333333] transition-all pr-8"
                >
                  {SORT_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-[#404040] pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-5 w-5 animate-spin text-[#303030]" />
        </div>
      ) : items.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {items.map((item) => (
              <TitleCard key={item.id} item={item} />
            ))}
          </div>

          {/* Pagination */}
          {(hasFilters || page > 1) && totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-10">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#060606] border border-[#111111] text-[12px] text-[#606060] hover:text-white hover:border-[#222222] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="text-[12px] text-[#404040]">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#060606] border border-[#111111] text-[12px] text-[#606060] hover:text-white hover:border-[#222222] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <SlidersHorizontal className="h-8 w-8 text-[#1a1a1a] mb-4" />
          <p className="text-[14px] text-[#404040] mb-1">No results found</p>
          <p className="text-[12px] text-[#303030]">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}
