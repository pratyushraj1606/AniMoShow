"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, Play } from "lucide-react";
import { cn, tmdbImage, formatRating } from "@/lib/utils";
import type { TitleCard } from "@/types";

interface InfiniteScrollerProps {
  items: TitleCard[];
  speed?: "slow" | "normal" | "fast";
  direction?: "left" | "right";
  pauseOnHover?: boolean;
}

export default function InfiniteScroller({
  items,
  speed = "normal",
  direction = "left",
  pauseOnHover = true,
}: InfiniteScrollerProps) {
  const duplicatedItems = [...items, ...items];

  const speedMap = { slow: 80, normal: 50, fast: 30 };
  const animationDuration = `${speedMap[speed]}s`;

  return (
    <div className="relative overflow-hidden">
      {/* Fade gradients */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />

      <div
        className={cn("flex gap-4", pauseOnHover && "hover:[animation-play-state:paused]")}
        style={{ animation: `scroll-${direction} ${animationDuration} linear infinite` }}
      >
        {duplicatedItems.map((item, index) => (
          <ScrollerCard key={`${item.id}-${index}`} item={item} />
        ))}
      </div>
    </div>
  );
}

function ScrollerCard({ item }: { item: TitleCard }) {
  const isExternal = item.posterPath?.startsWith("http");
  const posterSrc = isExternal ? item.posterPath! : tmdbImage(item.posterPath, "w342");
  const topRating = item.ratings[0];
  const typeLabel = item.type === "anime" ? "TV" : item.type === "tv" ? "TV" : "Movie";

  return (
    <Link
      href={`/title/${item.id}`}
      className="group flex-shrink-0 w-[140px] sm:w-[155px] md:w-[170px]"
    >
      {/* Poster - clean, no overlays */}
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#141414] group-hover:ring-1 group-hover:ring-white/20 transition-all">
        {item.posterPath ? (
          <Image
            src={posterSrc}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="170px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0a0a0a]">
            <Play className="h-8 w-8 text-[#2a2a2a]" />
          </div>
        )}

        {/* Rating badge */}
        {topRating && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5">
            <Star className="h-2.5 w-2.5 fill-[#fbbf24] text-[#fbbf24]" />
            <span className="text-[10px] font-bold text-white">
              {formatRating(topRating.score, topRating.maxScore)}
            </span>
          </div>
        )}
      </div>

      {/* Text below image - Luna style */}
      <div className="mt-2.5 px-0.5">
        <h3 className="text-[11px] font-extralight text-[#c0c0c0] leading-tight line-clamp-1 group-hover:text-white transition-colors">
          {item.title}
        </h3>
        <p className="text-[9px] text-[#505050] mt-1.5 font-extralight">
          {typeLabel} · {item.year || "TBA"}{item.type === "anime" ? " · Airing" : ""}
        </p>
      </div>
    </Link>
  );
}
