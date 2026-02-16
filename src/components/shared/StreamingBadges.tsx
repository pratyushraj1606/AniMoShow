"use client";

import { useState, useEffect } from "react";
import { ExternalLink, Loader2, Tv } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ContentType } from "@/types";

interface StreamingProvider {
  id: number;
  name: string;
  logoPath: string;
  type: "flatrate" | "rent" | "buy" | "free";
  url: string;
}

interface StreamingBadgesProps {
  titleId: string;
  type: ContentType;
  title: string;
  year?: number;
}

// Brand colors for known providers
const PROVIDER_COLORS: Record<number, { bg: string; text: string }> = {
  8: { bg: "bg-[#E50914]", text: "text-white" },       // Netflix
  9: { bg: "bg-[#00A8E1]", text: "text-white" },       // Prime Video
  15: { bg: "bg-[#1CE783]", text: "text-black" },      // Hulu
  337: { bg: "bg-[#113CCF]", text: "text-white" },     // Disney+
  1899: { bg: "bg-[#741DDA]", text: "text-white" },    // Max (HBO)
  283: { bg: "bg-[#F47521]", text: "text-white" },     // Crunchyroll
  350: { bg: "bg-[#000000]", text: "text-white" },     // Apple TV+
  386: { bg: "bg-[#000000]", text: "text-white" },     // Peacock
  531: { bg: "bg-[#0064FF]", text: "text-white" },     // Paramount+
  21: { bg: "bg-[#5B0BB5]", text: "text-white" },      // Funimation
  11: { bg: "bg-[#00BAFF]", text: "text-white" },      // HIDIVE
};

// Short labels
const PROVIDER_INITIALS: Record<number, string> = {
  8: "N", 9: "P", 15: "h", 337: "D+", 1899: "M",
  283: "CR", 350: "TV+", 386: "P", 531: "P+", 21: "F", 11: "H",
};

export default function StreamingBadges({ titleId, type, title }: StreamingBadgesProps) {
  const [providers, setProviders] = useState<StreamingProvider[]>([]);
  const [justWatchLink, setJustWatchLink] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStreaming() {
      try {
        const params = new URLSearchParams({ titleId, type, title });
        const res = await fetch(`/api/streaming?${params}`);
        if (res.ok) {
          const data = await res.json();
          setProviders(data.providers || []);
          setJustWatchLink(data.link || "");
        }
      } catch {
        // Silent fail
      }
      setLoading(false);
    }
    fetchStreaming();
  }, [titleId, type, title]);

  if (loading) {
    return (
      <div className="flex items-center gap-2.5">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2a2a2a]" />
        <span className="text-[11px] text-[#404040]">Checking availability...</span>
      </div>
    );
  }

  if (providers.length === 0) {
    return (
      <a
        href={`https://www.justwatch.com/us/search?q=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-[11px] text-[#505050] hover:text-white transition-colors"
      >
        <Tv className="h-3.5 w-3.5" />
        Check on JustWatch
        <ExternalLink className="h-2.5 w-2.5" />
      </a>
    );
  }

  const flatrate = providers.filter((p) => p.type === "flatrate" || p.type === "free");
  const rent = providers.filter((p) => p.type === "rent" || p.type === "buy");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {flatrate.map((provider, index) => (
          <ProviderPill key={provider.id} provider={provider} index={index} />
        ))}
        {rent.map((provider, index) => (
          <ProviderPill key={provider.id} provider={provider} index={index + flatrate.length} isRent />
        ))}
      </div>

      {justWatchLink && (
        <a
          href={justWatchLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[9px] text-[#303030] hover:text-[#606060] transition-colors"
        >
          Powered by JustWatch <ExternalLink className="h-2 w-2" />
        </a>
      )}
    </div>
  );
}

function ProviderPill({
  provider,
  index,
  isRent,
}: {
  provider: StreamingProvider;
  index: number;
  isRent?: boolean;
}) {
  const colors = PROVIDER_COLORS[provider.id] || { bg: "bg-[#2a2a2a]", text: "text-white" };
  const initial = PROVIDER_INITIALS[provider.id] || provider.name.charAt(0);

  return (
    <motion.a
      href={provider.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full pl-1 pr-4 py-1 transition-all",
        isRent
          ? "bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#2a2a2a]"
          : "bg-[#0a0a0a] border border-[#1a1a1a] hover:border-[#2a2a2a]"
      )}
    >
      <div
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold shrink-0",
          colors.bg,
          colors.text
        )}
      >
        {initial}
      </div>
      <span className="text-[11px] text-[#a0a0a0] group-hover:text-white transition-colors">
        {provider.name}
      </span>
      <ExternalLink className="h-2.5 w-2.5 text-[#303030] group-hover:text-[#606060] transition-colors" />
    </motion.a>
  );
}
