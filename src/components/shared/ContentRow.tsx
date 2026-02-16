"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TitleCard from "./TitleCard";
import type { TitleCard as TitleCardType } from "@/types";
import Link from "next/link";

interface ContentRowProps {
  title: string;
  subtitle?: string;
  items: TitleCardType[];
  viewAllHref?: string;
}

export default function ContentRow({
  title,
  subtitle,
  items,
  viewAllHref,
}: ContentRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (!items.length) return null;

  return (
    <section className="relative group/section">
      {/* Header */}
      {title && (
        <div className="flex items-center justify-between mb-6 px-4">
          <div>
            <h2 className="text-[13px] font-extralight text-white tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[10px] text-[#505050] mt-1 font-extralight">{subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {viewAllHref && (
              <Link href={viewAllHref} className="text-[10px] font-extralight text-[#505050] hover:text-white transition-colors uppercase tracking-[0.2em]">
                View All
              </Link>
            )}
            <div className="hidden sm:flex items-center gap-1 opacity-0 group-hover/section:opacity-100 transition-opacity">
              <button
                onClick={() => scroll("left")}
                className="flex h-6 w-6 items-center justify-center rounded bg-[#0a0a0a] text-[#505050] hover:text-white transition-all"
              >
                <ChevronLeft className="h-3 w-3" />
              </button>
              <button
                onClick={() => scroll("right")}
                className="flex h-6 w-6 items-center justify-center rounded bg-[#0a0a0a] text-[#505050] hover:text-white transition-all"
              >
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scrollable Row */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide px-4 pb-4"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {items.map((item) => (
          <div key={item.id} className="shrink-0 w-[140px] sm:w-[155px] lg:w-[170px]">
            <TitleCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
