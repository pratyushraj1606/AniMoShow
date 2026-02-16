"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Menu, X, Loader2 } from "lucide-react";
import { cn, tmdbImage } from "@/lib/utils";
import AuthButton from "@/components/auth/AuthButton";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/tv-shows", label: "TV Shows" },
  { href: "/anime", label: "Anime" },
  { href: "/schedule", label: "Schedule" },
  { href: "/community", label: "Community" },
];

interface Suggestion {
  id: string;
  title: string;
  type: string;
  year?: number;
  posterPath: string | null;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const suggestionsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setShowSuggestions(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    setSuggestionsLoading(true);
    try {
      const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data.suggestions || []);
        setShowSuggestions(data.suggestions.length > 0);
      }
    } catch {
      setSuggestions([]);
    }
    setSuggestionsLoading(false);
  }, []);

  const handleSearchInput = (value: string) => {
    setSearchQuery(value);
    if (suggestionsTimer.current) clearTimeout(suggestionsTimer.current);
    suggestionsTimer.current = setTimeout(() => fetchSuggestions(value), 300);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleSuggestionClick = (s: Suggestion) => {
    setShowSuggestions(false);
    setSearchOpen(false);
    setSearchQuery("");
    router.push(`/title/${s.id}`);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-b border-[#0a0a0a]">
        <div className="container mx-auto max-w-[1400px]">
          <div className="flex items-center justify-between h-16 px-6">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
                <span className="text-black font-semibold text-[10px] tracking-tight">AM</span>
              </div>
              <span className="text-white/80 font-light text-[15px] tracking-[0.08em]">AniMoShow</span>
            </Link>

            {/* Centered Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "text-[13px] font-extralight tracking-wide transition-colors relative py-2",
                      isActive
                        ? "text-white"
                        : "text-[#707070] hover:text-white"
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute -bottom-[17px] left-0 right-0 h-[1px] bg-white" />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {/* Search with Autocomplete */}
              <div ref={searchRef} className="relative">
                <AnimatePresence>
                  {searchOpen ? (
                    <motion.form
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 240, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      onSubmit={handleSearch}
                      className="hidden md:flex items-center overflow-hidden"
                    >
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => handleSearchInput(e.target.value)}
                        placeholder="Search..."
                        autoFocus
                        className="w-full bg-transparent border-b border-[#2a2a2a] px-2 py-1 text-[12px] font-light text-white placeholder:text-[#404040] outline-none focus:border-white/50 transition-colors"
                      />
                      {suggestionsLoading && <Loader2 className="h-3 w-3 text-[#505050] animate-spin shrink-0 mr-2" />}
                      <button
                        type="button"
                        onClick={() => { setSearchOpen(false); setShowSuggestions(false); setSearchQuery(""); }}
                        className="ml-1 text-[#505050] hover:text-white transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </motion.form>
                  ) : (
                    <button
                      onClick={() => setSearchOpen(true)}
                      className="hidden md:flex h-8 w-8 items-center justify-center text-[#707070] hover:text-white transition-colors"
                    >
                      <Search className="h-3.5 w-3.5" />
                    </button>
                  )}
                </AnimatePresence>

                {/* Navbar Search Suggestions */}
                <AnimatePresence>
                  {showSuggestions && suggestions.length > 0 && searchOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full right-0 mt-2 w-72 z-50 rounded-xl bg-[#0c0c0c] border border-[#1a1a1a] overflow-hidden shadow-2xl"
                    >
                      {suggestions.map((s, i) => {
                        const isExternal = s.posterPath?.startsWith("http");
                        const posterSrc = isExternal ? s.posterPath! : s.posterPath ? tmdbImage(s.posterPath, "w92") : null;

                        return (
                          <button
                            key={`${s.id}-${i}`}
                            onClick={() => handleSuggestionClick(s)}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-white/[0.04] transition-colors text-left border-b border-[#111111] last:border-0"
                          >
                            {posterSrc ? (
                              <div className="relative w-7 h-10 rounded-md overflow-hidden shrink-0 bg-[#111111]">
                                <Image src={posterSrc} alt={s.title} fill className="object-cover" sizes="28px" />
                              </div>
                            ) : (
                              <div className="w-7 h-10 rounded-md bg-[#111111] shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-[12px] text-white truncate">{s.title}</p>
                              <p className="text-[10px] text-[#505050]">
                                {s.type}{s.year ? ` · ${s.year}` : ""}
                              </p>
                            </div>
                          </button>
                        );
                      })}

                      <Link
                        href={`/search?q=${encodeURIComponent(searchQuery)}`}
                        onClick={() => { setShowSuggestions(false); setSearchOpen(false); }}
                        className="block w-full text-center py-2.5 text-[11px] text-[#505050] hover:text-white hover:bg-white/[0.03] transition-colors border-t border-[#151515]"
                      >
                        See all results
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Auth */}
              <div className="hidden md:block">
                <AuthButton />
              </div>

              {/* Mobile Menu */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden flex h-8 w-8 items-center justify-center text-[#707070] hover:text-white transition-colors"
              >
                {mobileMenuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/80 z-40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed top-16 right-0 bottom-0 w-full max-w-xs bg-black border-l border-[#0a0a0a] z-40 lg:hidden overflow-y-auto"
            >
              <div className="p-6 space-y-6">
                <form onSubmit={handleSearch} className="md:hidden">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="w-full bg-transparent border-b border-[#1a1a1a] px-2 py-2 text-[12px] font-light text-white placeholder:text-[#404040] outline-none focus:border-white/50 transition-colors"
                    />
                  </div>
                </form>

                <nav className="space-y-2">
                  {NAV_LINKS.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          "block px-3 py-2.5 text-[13px] font-extralight transition-colors",
                          isActive
                            ? "text-white"
                            : "text-[#707070] hover:text-white"
                        )}
                      >
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="md:hidden pt-4 border-t border-[#0a0a0a]">
                  <AuthButton />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="h-16" />
    </>
  );
}
