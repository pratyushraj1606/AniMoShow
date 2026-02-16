"use client";

import { useState, useMemo } from "react";
import { Calendar, Star, Film, Tv, Clapperboard } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ScheduleItem } from "./page";

interface ScheduleContentProps {
  movies: ScheduleItem[];
  tvShows: ScheduleItem[];
  anime: ScheduleItem[];
}

const FILTERS = [
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
] as const;

type FilterValue = (typeof FILTERS)[number]["value"];

function getDateRange(filter: FilterValue): { from: string; to: string } {
  const now = new Date();
  const from = now.toISOString().split("T")[0];

  if (filter === "today") {
    return { from, to: from };
  }

  if (filter === "week") {
    const weekLater = new Date(now.getTime() + 7 * 86400000);
    return { from, to: weekLater.toISOString().split("T")[0] };
  }

  const monthLater = new Date(now.getTime() + 30 * 86400000);
  return { from, to: monthLater.toISOString().split("T")[0] };
}

function filterItems(items: ScheduleItem[], filter: FilterValue): ScheduleItem[] {
  const { from, to } = getDateRange(filter);
  return items.filter((item) => item.date >= from && item.date <= to);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const tomorrow = new Date(today.getTime() + 86400000).toISOString().split("T")[0];

  if (dateStr === todayStr) return "Today";
  if (dateStr === tomorrow) return "Tomorrow";

  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function groupByDate(items: ScheduleItem[]): { date: string; label: string; items: ScheduleItem[] }[] {
  const map = new Map<string, ScheduleItem[]>();
  for (const item of items) {
    const existing = map.get(item.date) || [];
    existing.push(item);
    map.set(item.date, existing);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({
      date,
      label: formatDate(date),
      items,
    }));
}

function ScheduleColumn({
  title,
  icon: Icon,
  accentColor,
  items,
  emptyText,
}: {
  title: string;
  icon: typeof Film;
  accentColor: string;
  items: ScheduleItem[];
  emptyText: string;
}) {
  const groups = groupByDate(items);

  return (
    <div className="min-w-0">
      {/* Column container */}
      <div className="rounded-2xl bg-[#060606] border border-[#111111] overflow-hidden">
        {/* Column Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#0e0e0e]">
          <div className="flex items-center gap-3">
            <Icon className={cn("h-4 w-4", accentColor)} />
            <h2 className="text-[14px] font-medium text-white">{title}</h2>
          </div>
          <span className={cn("text-[11px] font-medium tabular-nums px-2.5 py-1 rounded-full bg-white/[0.04]", accentColor)}>
            {items.length}
          </span>
        </div>

        {/* Content */}
        <div className="max-h-[65vh] overflow-y-auto scrollbar-thin">
          {groups.length > 0 ? (
            <div className="divide-y divide-[#0a0a0a]">
              {groups.map((group) => (
                <div key={group.date} className="px-4 py-3">
                  {/* Date label */}
                  <div className="flex items-center gap-2 mb-2.5 px-1">
                    <div className={cn(
                      "h-px flex-1",
                      group.label === "Today" ? "bg-white/10" : "bg-[#0e0e0e]"
                    )} />
                    <span className={cn(
                      "text-[10px] font-semibold uppercase tracking-[0.1em] shrink-0",
                      group.label === "Today" ? "text-white" : "text-[#404040]"
                    )}>
                      {group.label}
                    </span>
                    <div className={cn(
                      "h-px flex-1",
                      group.label === "Today" ? "bg-white/10" : "bg-[#0e0e0e]"
                    )} />
                  </div>

                  {/* Items */}
                  <div className="space-y-0.5">
                    {group.items.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        className="group flex items-center gap-3 py-2 px-2 rounded-xl hover:bg-white/[0.03] transition-all"
                      >
                        {item.posterPath ? (
                          <div className="relative w-8 h-12 rounded-lg overflow-hidden shrink-0 bg-[#0a0a0a] ring-1 ring-white/[0.04]">
                            <Image src={item.posterPath} alt={item.title} fill className="object-cover" sizes="32px" />
                          </div>
                        ) : (
                          <div className="w-8 h-12 rounded-lg bg-[#0a0a0a] shrink-0 ring-1 ring-white/[0.04]" />
                        )}

                        <div className="flex-1 min-w-0">
                          <h3 className="text-[12px] text-[#b0b0b0] group-hover:text-white transition-colors truncate font-medium">
                            {item.title}
                          </h3>
                          <div className="flex items-center gap-2 mt-0.5">
                            {item.extra && (
                              <span className="text-[10px] text-[#404040]">{item.extra}</span>
                            )}
                            {item.voteAverage > 0 && (
                              <span className="flex items-center gap-0.5">
                                <Star className="h-2 w-2 fill-[#fbbf24] text-[#fbbf24]" />
                                <span className="text-[9px] text-[#fbbf24] font-medium">{item.voteAverage.toFixed(1)}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <Icon className="h-6 w-6 text-[#1a1a1a] mx-auto mb-3" />
              <p className="text-[12px] text-[#303030]">{emptyText}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ScheduleContent({ movies, tvShows, anime }: ScheduleContentProps) {
  const [filter, setFilter] = useState<FilterValue>("week");

  const filteredMovies = useMemo(() => filterItems(movies, filter), [movies, filter]);
  const filteredTV = useMemo(() => filterItems(tvShows, filter), [tvShows, filter]);
  const filteredAnime = useMemo(() => filterItems(anime, filter), [anime, filter]);

  const totalCount = filteredMovies.length + filteredTV.length + filteredAnime.length;

  return (
    <div className="min-h-screen pt-20 pb-16 px-6">
      <div className="container mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="h-5 w-5 text-white" />
              <h1 className="text-2xl font-light text-white tracking-tight">Release Schedule</h1>
            </div>
            <p className="text-[13px] text-[#404040]">
              {totalCount} upcoming across movies, TV shows & anime
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-0.5 bg-[#080808] rounded-xl border border-[#141414] p-1">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "px-5 py-2 rounded-lg text-[12px] font-medium transition-all duration-200",
                  filter === f.value
                    ? "bg-white text-black shadow-sm"
                    : "text-[#505050] hover:text-white"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Three-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <ScheduleColumn
            title="Movies"
            icon={Film}
            accentColor="text-[#4a9eff]"
            items={filteredMovies}
            emptyText="No movie releases for this period"
          />
          <ScheduleColumn
            title="TV Shows"
            icon={Tv}
            accentColor="text-[#4ade80]"
            items={filteredTV}
            emptyText="No TV show releases for this period"
          />
          <ScheduleColumn
            title="Anime"
            icon={Clapperboard}
            accentColor="text-[#f472b6]"
            items={filteredAnime}
            emptyText="No anime episodes for this period"
          />
        </div>

        {/* Footer */}
        <div className="mt-14 pt-6 border-t border-[#0e0e0e] text-center">
          <p className="text-[10px] text-[#252525]">
            Anime from AniList · Movies & TV from TMDB · Times in your local timezone
          </p>
        </div>
      </div>
    </div>
  );
}
