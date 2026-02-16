"use client";

import { useState } from "react";
import { Bookmark, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUSES = [
  { value: "want", label: "Want to Watch" },
  { value: "watching", label: "Watching" },
  { value: "completed", label: "Completed" },
  { value: "dropped", label: "Dropped" },
] as const;

interface WatchlistButtonProps {
  titleId: string;
  titleData?: Record<string, unknown>;
  initialStatus?: string | null;
}

export default function WatchlistButton({ titleId, titleData, initialStatus }: WatchlistButtonProps) {
  const [status, setStatus] = useState(initialStatus || null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSetStatus = async (newStatus: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/user/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titleId, titleData, status: newStatus }),
      });

      if (res.ok) {
        setStatus(newStatus);
        setOpen(false);
      } else {
        const data = await res.json();
        if (data.error === "Login required") {
          window.location.href = "/auth/login";
        }
      }
    } catch (e) {
      console.error("Watchlist error:", e);
    }
    setSaving(false);
  };

  const handleRemove = async () => {
    setSaving(true);
    try {
      await fetch(`/api/user/watchlist?titleId=${titleId}`, { method: "DELETE" });
      setStatus(null);
      setOpen(false);
    } catch (e) {
      console.error("Remove error:", e);
    }
    setSaving(false);
  };

  const currentLabel = STATUSES.find((s) => s.value === status)?.label;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[12px] font-medium transition-all duration-200",
          status
            ? "bg-[#22c55e] text-black shadow-lg shadow-green-500/20 hover:shadow-green-500/40"
            : "bg-[#141414] border border-[#2a2a2a] text-[#c0c0c0] hover:bg-[#1a1a1a] hover:text-white hover:border-[#404040]"
        )}
      >
        {status ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
        {status ? currentLabel : "Watchlist"}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-2 left-0 z-50 w-52 rounded-xl bg-[#111111] border border-[#222222] shadow-2xl overflow-hidden">
            {STATUSES.map((s) => (
              <button
                key={s.value}
                disabled={saving}
                onClick={() => handleSetStatus(s.value)}
                className={cn(
                  "flex w-full items-center justify-between px-4 py-3 text-[12px] hover:bg-[#1a1a1a] transition-colors",
                  status === s.value ? "text-white font-medium" : "text-[#808080]"
                )}
              >
                {s.label}
                {status === s.value && <Check className="h-3.5 w-3.5 text-[#22c55e]" />}
              </button>
            ))}
            {status && (
              <>
                <div className="border-t border-[#1a1a1a]" />
                <button
                  onClick={handleRemove}
                  disabled={saving}
                  className="flex w-full items-center px-4 py-3 text-[12px] text-[#ef4444] hover:bg-[#1a1a1a] transition-colors"
                >
                  Remove from list
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
