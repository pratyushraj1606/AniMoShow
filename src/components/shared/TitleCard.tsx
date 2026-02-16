"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, Play } from "lucide-react";
import { cn, tmdbImage, formatRating } from "@/lib/utils";
import type { TitleCard as TitleCardType } from "@/types";
import AIButton from "@/components/ai/AIButton";

interface TitleCardProps {
  item: TitleCardType;
  showRank?: number;
  variant?: "default" | "compact" | "list";
}

export default function TitleCard({ item, showRank, variant = "default" }: TitleCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  const isExternal = item.posterPath?.startsWith("http");
  const posterSrc = isExternal ? item.posterPath! : tmdbImage(item.posterPath, "w342");
  const topRating = item.ratings[0];
  const href = `/title/${item.id}`;

  const typeLabel = item.type === "anime" ? "TV" : item.type === "tv" ? "TV" : "Movie";
  const statusLabel = item.type === "anime" ? "Airing" : "";

  // Luna-style list variant (for Top 10 sections)
  if (variant === "list") {
    return (
      <Link href={href} className="group flex items-center gap-3 py-2.5 px-2 rounded hover:bg-[#0a0a0a] transition-colors">
        {/* Rank */}
        {showRank !== undefined && (
          <span className="text-base font-extralight text-[#505050] w-6 text-center shrink-0">
            {String(showRank).padStart(2, "0")}
          </span>
        )}
        {/* Poster */}
        <div className="relative h-12 w-9 rounded overflow-hidden shrink-0 bg-[#0a0a0a]">
          {item.posterPath && (
            <Image src={posterSrc} alt={item.title} fill className="object-cover" sizes="36px" />
          )}
        </div>
        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-[12px] font-extralight text-[#d0d0d0] truncate group-hover:text-white transition-colors">
            {item.title}
          </h3>
          <p className="text-[10px] text-[#404040] mt-1 font-extralight">
            {typeLabel} · {item.year || "TBA"}
            {statusLabel ? ` · ${statusLabel}` : ""}
          </p>
        </div>
        {/* Rating */}
        {topRating && (
          <div className="flex items-center gap-1 shrink-0">
            <Star className="h-2.5 w-2.5 fill-[#fbbf24] text-[#fbbf24]" />
            <span className="text-[10px] font-extralight text-[#fbbf24]">
              {formatRating(topRating.score, topRating.maxScore)}
            </span>
          </div>
        )}
        {/* Play */}
        <Play className="h-3.5 w-3.5 text-[#2a2a2a] group-hover:text-white transition-colors shrink-0" />
      </Link>
    );
  }

  // Compact variant
  if (variant === "compact") {
    return (
      <Link href={href} className="group flex items-center gap-3 rounded p-2 hover:bg-[#0a0a0a] transition-colors">
        <div className="relative h-12 w-9 rounded overflow-hidden shrink-0 bg-[#0a0a0a]">
          {item.posterPath && (
            <Image src={posterSrc} alt={item.title} fill className="object-cover" sizes="36px" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-extralight text-[#d0d0d0] truncate group-hover:text-white transition-colors">
            {item.title}
          </p>
          <p className="text-[10px] text-[#404040] mt-1 font-extralight">
            {typeLabel} · {item.year || "TBA"}
          </p>
        </div>
        {topRating && (
          <div className="flex items-center gap-1 text-xs text-[#fbbf24] shrink-0">
            <Star className="h-2.5 w-2.5 fill-current" />
            <span className="text-[10px] font-extralight">{formatRating(topRating.score, topRating.maxScore)}</span>
          </div>
        )}
      </Link>
    );
  }

  // Default card - Luna style: image on top, text below
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#141414]">
        {item.posterPath ? (
          <Image
            src={posterSrc}
            alt={item.title}
            fill
            className={cn(
              "object-cover transition-transform duration-500 group-hover:scale-105",
              imageLoaded ? "opacity-100" : "opacity-0"
            )}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 180px"
            onLoad={() => setImageLoaded(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]">
            <Play className="h-8 w-8 text-[#2a2a2a]" />
          </div>
        )}

        {!imageLoaded && item.posterPath && (
          <div className="absolute inset-0 bg-[#141414] animate-pulse" />
        )}

        {/* Rating badge - top left like Luna */}
        {topRating && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5">
            <Star className="h-2.5 w-2.5 fill-[#fbbf24] text-[#fbbf24]" />
            <span className="text-[10px] font-bold text-white">
              {formatRating(topRating.score, topRating.maxScore)}
            </span>
          </div>
        )}

        {/* Rank number if provided */}
        {showRank !== undefined && (
          <div className="absolute bottom-2 right-2">
            <span className="text-[10px] font-bold text-white bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5">
              #{showRank}
            </span>
          </div>
        )}

        {/* AI Button on hover */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <AIButton item={item} variant="icon" />
        </div>
      </div>

      {/* Title and metadata BELOW the image - Luna style */}
      <div className="mt-2.5 px-0.5">
        <h3 className="text-[12px] font-extralight text-[#d0d0d0] leading-tight line-clamp-2 group-hover:text-white transition-colors">
          {item.title}
        </h3>
        <p className="text-[10px] text-[#505050] mt-1.5 font-extralight">
          {typeLabel} · {item.year || "TBA"}
          {statusLabel ? ` · ${statusLabel}` : ""}
        </p>
      </div>
    </Link>
  );
}
