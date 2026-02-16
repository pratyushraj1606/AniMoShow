import Link from "next/link";

const BROWSE_LINKS = [
  { href: "/genres", label: "All Genres" },
  { href: "/movies", label: "Movies" },
  { href: "/tv-shows", label: "TV Shows" },
  { href: "/anime", label: "Anime" },
  { href: "/schedule", label: "Schedule" },
];

const COMMUNITY_LINKS = [
  { href: "/community", label: "Chat" },
  { href: "/search", label: "Discover" },
  { href: "/playlists", label: "Playlists" },
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Settings" },
];

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative mt-auto">
      {/* Top fade */}
      <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

      <div className="bg-[#030303] pt-20 pb-12">
        <div className="container mx-auto max-w-[1200px] px-6">

          {/* Main grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                  <span className="text-black font-bold text-[9px]">AM</span>
                </div>
                <span className="text-white font-medium text-[14px] tracking-wide">AniMoShow</span>
              </div>
              <p className="text-[12px] text-[#404040] leading-[1.8] max-w-[200px]">
                AI-powered recommendations for movies, TV shows, and anime.
              </p>
            </div>

            {/* Browse */}
            <div>
              <h3 className="text-[10px] font-semibold text-[#505050] uppercase tracking-[0.2em] mb-5">Browse</h3>
              <ul className="space-y-3">
                {BROWSE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[13px] text-[#383838] hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Community */}
            <div>
              <h3 className="text-[10px] font-semibold text-[#505050] uppercase tracking-[0.2em] mb-5">Community</h3>
              <ul className="space-y-3">
                {COMMUNITY_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[13px] text-[#383838] hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="text-[10px] font-semibold text-[#505050] uppercase tracking-[0.2em] mb-5">Legal</h3>
              <ul className="space-y-3">
                {LEGAL_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[13px] text-[#383838] hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-8 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-[11px] text-[#252525]">
              © {currentYear} AniMoShow. All rights reserved.
            </p>
            <p className="text-[10px] text-[#1a1a1a]">
              Content belongs to their respective owners. Data from TMDB & AniList.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
