import { WifiOff } from "lucide-react";
import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#111111] border border-[#222222] mx-auto mb-8">
          <WifiOff className="h-7 w-7 text-[#666666]" />
        </div>
        <h1 className="text-[28px] font-bold text-white mb-4" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
          You&apos;re offline
        </h1>
        <p className="text-[15px] text-[#888888] leading-relaxed mb-8">
          AniMoShow needs an internet connection to fetch the latest movies, shows, and anime data. Check your connection and try again.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-2xl bg-white hover:bg-[#e8e8e8] px-8 py-4 text-[15px] font-semibold text-black transition-colors"
        >
          Try Again
        </Link>
      </div>
    </div>
  );
}
