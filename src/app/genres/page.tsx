import { Metadata } from "next";
import { Grid3x3 } from "lucide-react";
import Link from "next/link";
import { GENRES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Browse by Genre — AniMoShow",
  description: "Explore movies, TV shows, and anime by genre. Action, Drama, Comedy, Horror, Romance, Sci-Fi and more.",
  openGraph: {
    title: "Browse by Genre — AniMoShow",
    description: "Discover content across every genre.",
  },
};

const GENRE_COLORS = [
  "bg-[#f472b6]",
  "bg-[#4a9eff]",
  "bg-[#4ade80]",
  "bg-[#fb923c]",
  "bg-[#fbbf24]",
  "bg-[#a78bfa]",
  "bg-[#22d3ee]",
  "bg-[#ef4444]",
];

export default function GenresPage() {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto max-w-[1200px]">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white">
              <Grid3x3 className="h-5 w-5 text-black" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Browse Genres</h1>
              <p className="text-sm text-[#a0a0a0]">Explore by mood and genre</p>
            </div>
          </div>
        </div>

        {/* Genre Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {GENRES.map((genre, index) => {
            const colorClass = GENRE_COLORS[index % GENRE_COLORS.length];

            return (
              <Link
                key={genre.id}
                href={`/genre/${genre.slug}`}
                className="group bg-[#141414] border border-[#2a2a2a] rounded-xl p-6 hover:border-[#404040] transition-all text-center"
              >
                <div className={cn(
                  "flex h-16 w-16 items-center justify-center rounded-full mx-auto mb-3 group-hover:scale-110 transition-transform",
                  colorClass
                )}>
                  <span className="text-lg font-bold text-white">{genre.name.charAt(0)}</span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-[#4a9eff] transition-colors">
                  {genre.name}
                </h3>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
