"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RateButtonProps {
  titleId: string;
  initialScore?: number;
  onRate?: (score: number) => void;
}

export default function RateButton({ titleId, initialScore, onRate }: RateButtonProps) {
  const [score, setScore] = useState(initialScore || 0);
  const [hovered, setHovered] = useState(0);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleRate = async (newScore: number) => {
    setSaving(true);
    try {
      const res = await fetch("/api/user/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titleId, score: newScore }),
      });

      if (res.ok) {
        setScore(newScore);
        onRate?.(newScore);
        setOpen(false);
      } else {
        const data = await res.json();
        if (data.error === "Login required") {
          window.location.href = "/auth/login";
        }
      }
    } catch (e) {
      console.error("Rate error:", e);
    }
    setSaving(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[12px] font-medium transition-all duration-200",
          score > 0
            ? "bg-[#fbbf24] text-black shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40"
            : "bg-[#141414] border border-[#2a2a2a] text-[#c0c0c0] hover:bg-[#1a1a1a] hover:text-white hover:border-[#404040]"
        )}
      >
        <Star className={cn("h-3.5 w-3.5", score > 0 ? "fill-current" : "")} />
        {score > 0 ? `${score}/10` : "Rate"}
      </button>
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-3 rounded-2xl bg-[#111111] border border-[#222222] p-5 shadow-2xl">
      <p className="text-[11px] text-[#808080]">
        {hovered > 0 ? `${hovered}/10` : score > 0 ? `Your rating: ${score}/10` : "Select rating"}
      </p>
      <div className="flex gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            disabled={saving}
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => handleRate(n)}
            className="p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                "h-5 w-5 transition-colors duration-150",
                n <= (hovered || score)
                  ? "fill-[#fbbf24] text-[#fbbf24]"
                  : "text-[#2a2a2a] hover:text-[#404040]"
              )}
            />
          </button>
        ))}
      </div>
      <button
        onClick={() => setOpen(false)}
        className="text-[10px] text-[#505050] hover:text-white transition-colors"
      >
        Cancel
      </button>
    </div>
  );
}
