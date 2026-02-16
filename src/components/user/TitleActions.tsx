"use client";

import RateButton from "./RateButton";
import WatchlistButton from "./WatchlistButton";
import AddToPlaylistButton from "./AddToPlaylistButton";
import AIButton from "@/components/ai/AIButton";
import ShareButton from "@/components/shared/ShareButton";
import type { TitleCard } from "@/types";

interface TitleActionsProps {
  item: TitleCard;
}

export default function TitleActions({ item }: TitleActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3.5">
      <AIButton item={item} />
      <RateButton titleId={item.id} />
      <WatchlistButton
        titleId={item.id}
        titleData={{
          title: item.title,
          type: item.type,
          year: item.year,
          posterPath: item.posterPath,
          genres: item.genres,
        }}
      />
      <AddToPlaylistButton item={item} />
      <ShareButton title={item.title} />
    </div>
  );
}
