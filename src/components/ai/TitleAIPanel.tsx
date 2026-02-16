"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Loader2, Send, Brain, Heart, Users, Lightbulb,
  AlertTriangle, Star, ChevronRight, MessageCircle, Zap, Eye, EyeOff
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { cn, tmdbImage } from "@/lib/utils";
import type { TitleCard } from "@/types";

interface AIAnalysis {
  essence: string;
  whyItWorks: string;
  whoItsFor: string;
  moodDna: string[];
  watchIf: string[];
  skipIf: string[];
  similarTitles: { id: string; title: string; type: string; reason: string }[];
  funFact: string;
  contentWarnings: string[];
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface TitleAIPanelProps {
  open: boolean;
  onClose: () => void;
  item: TitleCard;
}

const QUICK_QUESTIONS = [
  "Should I watch this?",
  "Is this good for a date night?",
  "How does it compare to similar titles?",
  "What's the pacing like?",
  "Is this appropriate for kids?",
  "Does it have a satisfying ending?",
];

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.25, ease: "easeIn" } },
};

const panelVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 40, filter: "blur(8px)" },
  visible: {
    opacity: 1, scale: 1, y: 0, filter: "blur(0px)",
    transition: { type: "spring", stiffness: 300, damping: 28, mass: 0.8, staggerChildren: 0.05, delayChildren: 0.1 },
  },
  exit: { opacity: 0, scale: 0.95, y: 20, filter: "blur(4px)", transition: { duration: 0.2, ease: "easeIn" } },
};

const childVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

const sectionVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: i * 0.06, duration: 0.35, ease: "easeOut" },
  }),
};

export default function TitleAIPanel({ open, onClose, item }: TitleAIPanelProps) {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"analysis" | "chat">("analysis");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const fetchAnalysis = useCallback(async () => {
    if (analysis || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "analyze",
          context: {
            id: item.id, title: item.title, type: item.type, year: item.year,
            overview: item.overview, genres: item.genres,
            ratings: item.ratings.map((r) => ({ source: r.source, score: r.score, maxScore: r.maxScore })),
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.analysis) setAnalysis(data.analysis);
        else if (data.error) setError(data.message || data.error);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.message || data.error || "Failed to load analysis");
      }
    } catch (e) {
      console.error("Analysis error:", e);
      setError("Network error. Check your connection.");
    }

    setLoading(false);
  }, [item, analysis, loading]);

  useEffect(() => {
    if (open && !analysis && !error) fetchAnalysis();
  }, [open, analysis, error, fetchAnalysis]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = ""; };
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const sendChat = async (text: string) => {
    if (!text.trim() || chatLoading) return;
    const userMsg: ChatMessage = { role: "user", content: text };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          context: {
            id: item.id, title: item.title, type: item.type, year: item.year,
            overview: item.overview, genres: item.genres,
            ratings: item.ratings.map((r) => ({ source: r.source, score: r.score, maxScore: r.maxScore })),
          },
          history: [...chatMessages, userMsg],
          message: text,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setChatMessages((prev) => [...prev, { role: "assistant", content: data.response || "Could not generate response." }]);
      }
    } catch {
      setChatMessages((prev) => [...prev, { role: "assistant", content: "Something went wrong. Check your API key." }]);
    }

    setChatLoading(false);
  };

  const topRating = item.ratings[0];
  const isExternal = item.posterPath?.startsWith("http");
  const posterSrc = isExternal ? item.posterPath! : tmdbImage(item.posterPath, "w300");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="ai-panel-overlay"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <motion.div className="absolute inset-0 bg-black/85 backdrop-blur-2xl" onClick={onClose} />

          <motion.div
            ref={panelRef}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-[780px] max-h-[88vh] flex flex-col rounded-2xl overflow-hidden bg-[#0c0c0c] border border-[#1a1a1a]"
            style={{ boxShadow: "0 0 80px -20px rgba(255,255,255,0.06), 0 25px 60px -12px rgba(0,0,0,0.8)" }}
          >
            {/* Top glow line */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

            {/* ============ HEADER ============ */}
            <motion.div variants={childVariants} className="relative shrink-0">
              {item.posterPath && (
                <div className="absolute inset-0 overflow-hidden rounded-t-2xl">
                  <Image src={posterSrc} alt="" fill className="object-cover opacity-[0.04] blur-2xl scale-125" sizes="780px" />
                </div>
              )}

              <div className="relative flex items-start gap-5 px-7 pt-7 pb-5">
                {item.posterPath && (
                  <div className="relative w-16 h-[92px] rounded-xl overflow-hidden shrink-0 border border-white/10 shadow-xl">
                    <Image src={posterSrc} alt={item.title} fill className="object-cover" sizes="64px" />
                  </div>
                )}

                <div className="flex-1 min-w-0 pt-1">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white">
                      <span className="text-black font-bold text-[9px]">AM</span>
                    </div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#606060]">
                      AMS Intelligence
                    </span>
                  </div>

                  <h2 className="text-lg font-medium text-white leading-tight truncate pr-10 mb-3">
                    {item.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 text-[12px]">
                    <span className="text-[#505050] uppercase tracking-wider text-[10px]">
                      {item.type === "anime" ? "Anime" : item.type === "tv" ? "TV Show" : "Movie"}
                    </span>
                    {item.year && (
                      <>
                        <span className="text-[#1a1a1a]">·</span>
                        <span className="text-[#505050]">{item.year}</span>
                      </>
                    )}
                    {topRating && (
                      <>
                        <span className="text-[#1a1a1a]">·</span>
                        <span className="flex items-center gap-1 text-[#fbbf24]">
                          <Star className="h-3 w-3 fill-current" />
                          {topRating.score}/{topRating.maxScore}
                        </span>
                      </>
                    )}
                    {item.genres.length > 0 && (
                      <>
                        <span className="text-[#1a1a1a]">·</span>
                        <span className="text-[#606060]">
                          {item.genres.slice(0, 3).map((g) => g.name).join(", ")}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  onClick={onClose}
                  className="absolute top-6 right-6 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-[#606060] hover:text-white border border-white/10 transition-all"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              <div className="h-px bg-[#151515]" />
            </motion.div>

            {/* ============ TABS ============ */}
            <motion.div variants={childVariants} className="flex shrink-0 relative px-4">
              <button
                onClick={() => setActiveTab("analysis")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2.5 py-4 text-[13px] font-medium transition-all duration-300 relative",
                  activeTab === "analysis" ? "text-white" : "text-[#505050] hover:text-[#909090]"
                )}
              >
                <Brain className="h-4 w-4" />
                AI Analysis
                {activeTab === "analysis" && (
                  <motion.div
                    layoutId="ai-tab-indicator"
                    className="absolute bottom-0 left-[15%] right-[15%] h-[2px] rounded-full bg-white"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
              <button
                onClick={() => {
                  setActiveTab("chat");
                  setTimeout(() => chatInputRef.current?.focus(), 150);
                }}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2.5 py-4 text-[13px] font-medium transition-all duration-300 relative",
                  activeTab === "chat" ? "text-white" : "text-[#505050] hover:text-[#909090]"
                )}
              >
                <MessageCircle className="h-4 w-4" />
                Ask About This
                {activeTab === "chat" && (
                  <motion.div
                    layoutId="ai-tab-indicator"
                    className="absolute bottom-0 left-[15%] right-[15%] h-[2px] rounded-full bg-white"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
              <div className="absolute bottom-0 left-0 right-0 h-px bg-[#151515]" />
            </motion.div>

            {/* ============ CONTENT ============ */}
            <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin">
              <AnimatePresence mode="wait">
                {activeTab === "analysis" ? (
                  <motion.div
                    key="analysis-tab"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.25 }}
                    className="px-7 py-6"
                  >
                    {loading ? (
                      <div className="flex flex-col items-center justify-center py-20 gap-5">
                        <div className="relative">
                          <div className="absolute inset-0 rounded-full bg-white/5 animate-ping" style={{ animationDuration: "1.8s" }} />
                          <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] border border-[#222222]">
                            <Loader2 className="h-5 w-5 text-white animate-spin" />
                          </div>
                        </div>
                        <div className="text-center">
                          <p className="text-[15px] text-white font-light">Analyzing {item.title}</p>
                          <p className="text-[12px] text-[#505050] mt-2">AMS Intelligence is processing...</p>
                        </div>
                      </div>
                    ) : error ? (
                      <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ef4444]/10 border border-[#ef4444]/20">
                          <AlertTriangle className="h-5 w-5 text-[#ef4444]" />
                        </div>
                        <p className="text-[14px] text-[#c0c0c0] text-center max-w-sm">{error}</p>
                        <button
                          onClick={() => { setError(null); setAnalysis(null); }}
                          className="text-[13px] text-white underline underline-offset-4 hover:no-underline mt-2"
                        >
                          Try again
                        </button>
                      </div>
                    ) : analysis ? (
                      <div className="space-y-10">
                        {/* Essence */}
                        <motion.div custom={0} variants={sectionVariants} initial="hidden" animate="visible">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4a9eff]/10">
                              <Zap className="h-4 w-4 text-[#4a9eff]" />
                            </div>
                            <h3 className="text-[11px] font-medium text-[#606060] uppercase tracking-[0.2em]">Essence</h3>
                          </div>
                          <p className="text-[14px] text-[#b0b0b0] leading-[2] pl-12">{analysis.essence}</p>
                        </motion.div>

                        {/* Why It Works */}
                        <motion.div custom={1} variants={sectionVariants} initial="hidden" animate="visible">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fbbf24]/10">
                              <Lightbulb className="h-4 w-4 text-[#fbbf24]" />
                            </div>
                            <h3 className="text-[11px] font-medium text-[#606060] uppercase tracking-[0.2em]">Why It Works</h3>
                          </div>
                          <p className="text-[14px] text-[#b0b0b0] leading-[2] pl-12">{analysis.whyItWorks}</p>
                        </motion.div>

                        {/* Who It's For */}
                        <motion.div custom={2} variants={sectionVariants} initial="hidden" animate="visible">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4ade80]/10">
                              <Users className="h-4 w-4 text-[#4ade80]" />
                            </div>
                            <h3 className="text-[11px] font-medium text-[#606060] uppercase tracking-[0.2em]">Who It&apos;s For</h3>
                          </div>
                          <p className="text-[14px] text-[#b0b0b0] leading-[2] pl-12">{analysis.whoItsFor}</p>
                        </motion.div>

                        {/* Mood DNA */}
                        {analysis.moodDna.length > 0 && (
                          <motion.div custom={3} variants={sectionVariants} initial="hidden" animate="visible">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f472b6]/10">
                                <Heart className="h-4 w-4 text-[#f472b6]" />
                              </div>
                              <h3 className="text-[11px] font-medium text-[#606060] uppercase tracking-[0.2em]">Mood DNA</h3>
                            </div>
                            <div className="flex flex-wrap gap-2.5 pl-12">
                              {analysis.moodDna.map((mood, i) => (
                                <motion.span
                                  key={mood}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: 0.3 + i * 0.05 }}
                                  className="rounded-full bg-white/[0.04] border border-white/10 px-4 py-2 text-[12px] text-[#b0b0b0]"
                                >
                                  {mood}
                                </motion.span>
                              ))}
                            </div>
                          </motion.div>
                        )}

                        {/* Watch If / Skip If */}
                        <motion.div custom={4} variants={sectionVariants} initial="hidden" animate="visible" className="grid grid-cols-2 gap-5">
                          <div className="rounded-xl bg-[#4ade80]/[0.04] border border-[#4ade80]/10 p-5">
                            <div className="flex items-center gap-2 mb-4">
                              <Eye className="h-4 w-4 text-[#4ade80]" />
                              <h3 className="text-[11px] font-semibold text-[#4ade80] uppercase tracking-widest">Watch If</h3>
                            </div>
                            <ul className="space-y-3">
                              {analysis.watchIf.map((reason, i) => (
                                <li key={i} className="flex items-start gap-2.5 text-[13px] text-[#c0c0c0] leading-relaxed">
                                  <span className="text-[#4ade80] mt-px shrink-0 font-bold text-sm">+</span>
                                  {reason}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="rounded-xl bg-[#ef4444]/[0.04] border border-[#ef4444]/10 p-5">
                            <div className="flex items-center gap-2 mb-4">
                              <EyeOff className="h-4 w-4 text-[#ef4444]" />
                              <h3 className="text-[11px] font-semibold text-[#ef4444] uppercase tracking-widest">Skip If</h3>
                            </div>
                            <ul className="space-y-3">
                              {analysis.skipIf.map((reason, i) => (
                                <li key={i} className="flex items-start gap-2.5 text-[13px] text-[#c0c0c0] leading-relaxed">
                                  <span className="text-[#ef4444] mt-px shrink-0 font-bold text-sm">−</span>
                                  {reason}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>

                        {/* Similar Titles */}
                        {analysis.similarTitles.length > 0 && (
                          <motion.div custom={5} variants={sectionVariants} initial="hidden" animate="visible">
                            <h3 className="text-[11px] font-semibold text-[#606060] uppercase tracking-widest mb-4">Same Energy</h3>
                            <div className="space-y-2.5">
                              {analysis.similarTitles.map((sim, i) => (
                                <motion.div
                                  key={i}
                                  initial={{ opacity: 0, y: 4 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.4 + i * 0.06 }}
                                  className="group/sim flex items-center justify-between rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/15 p-4 transition-all"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2.5">
                                      <span className="text-[14px] font-medium text-white group-hover/sim:text-[#4a9eff] transition-colors">{sim.title}</span>
                                      <span className="text-[10px] font-medium text-[#505050] uppercase bg-white/5 rounded-md px-2 py-0.5">{sim.type}</span>
                                    </div>
                                    <p className="text-[12px] text-[#505050] mt-1 truncate">{sim.reason}</p>
                                  </div>
                                  {sim.id && (
                                    <Link href={`/title/${sim.id}`} onClick={onClose} className="shrink-0 ml-4">
                                      <ChevronRight className="h-4 w-4 text-[#303030] group-hover/sim:text-[#4a9eff] transition-colors" />
                                    </Link>
                                  )}
                                </motion.div>
                              ))}
                            </div>
                          </motion.div>
                        )}

                        {/* Fun Fact */}
                        {analysis.funFact && (
                          <motion.div
                            custom={6}
                            variants={sectionVariants}
                            initial="hidden"
                            animate="visible"
                            className="rounded-xl bg-[#fbbf24]/[0.04] border border-[#fbbf24]/10 p-5"
                          >
                            <div className="flex items-center gap-2.5 mb-3">
                              <Lightbulb className="h-4 w-4 text-[#fbbf24]" />
                              <span className="text-[11px] font-semibold text-[#fbbf24] uppercase tracking-widest">Did You Know</span>
                            </div>
                            <p className="text-[14px] text-[#c0c0c0] leading-relaxed">{analysis.funFact}</p>
                          </motion.div>
                        )}

                        {/* Content Warnings */}
                        {analysis.contentWarnings.length > 0 && (
                          <motion.div custom={7} variants={sectionVariants} initial="hidden" animate="visible">
                            <div className="flex items-start gap-2.5 text-[12px] text-[#505050]">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                              <span>{analysis.contentWarnings.join(", ")}</span>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-20">
                        <p className="text-[14px] text-[#606060]">
                          Add your OpenAI API key in <code className="text-white bg-white/5 px-2 py-0.5 rounded">.env.local</code> to enable AI.
                        </p>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  /* ============ CHAT TAB ============ */
                  <motion.div
                    key="chat-tab"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-col h-[460px]"
                  >
                    <div className="flex-1 overflow-y-auto px-7 py-6 space-y-4">
                      {chatMessages.length === 0 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-6 pt-4">
                          <div className="text-center mb-6">
                            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04] border border-white/10 mb-4">
                              <MessageCircle className="h-5 w-5 text-white" />
                            </div>
                            <p className="text-[15px] text-[#909090]">
                              Ask anything about <span className="text-white font-medium">{item.title}</span>
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {QUICK_QUESTIONS.map((q, i) => (
                              <motion.button
                                key={q}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 + i * 0.04 }}
                                onClick={() => sendChat(q)}
                                className="text-left rounded-xl bg-white/[0.03] border border-white/8 hover:border-white/20 hover:bg-white/[0.05] p-4 text-[13px] text-[#808080] hover:text-white transition-all duration-300"
                              >
                                {q}
                              </motion.button>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {chatMessages.map((msg, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.25 }}
                          className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
                        >
                          <div
                            className={cn(
                              "max-w-[80%] rounded-2xl px-5 py-4",
                              msg.role === "user"
                                ? "bg-white text-black rounded-br-md"
                                : "bg-white/[0.04] border border-white/8 text-[#c0c0c0] rounded-bl-md"
                            )}
                          >
                            <p className="text-[14px] leading-[1.8] whitespace-pre-wrap">{msg.content}</p>
                          </div>
                        </motion.div>
                      ))}

                      {chatLoading && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                          <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] border border-white/8 px-5 py-3 rounded-bl-md">
                            <div className="flex gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-white/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                              <span className="w-2 h-2 rounded-full bg-white/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                              <span className="w-2 h-2 rounded-full bg-white/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                            </div>
                            <span className="text-[12px] text-[#505050]">Thinking...</span>
                          </div>
                        </motion.div>
                      )}

                      <div ref={chatEndRef} />
                    </div>

                    {/* Chat Input */}
                    <div className="border-t border-[#151515] px-7 py-5">
                      <form onSubmit={(e) => { e.preventDefault(); sendChat(chatInput); }} className="flex items-center gap-3">
                        <input
                          ref={chatInputRef}
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder={`Ask about ${item.title}...`}
                          disabled={chatLoading}
                          className="flex-1 bg-white/[0.04] rounded-xl border border-white/10 px-5 py-3.5 text-[14px] text-white placeholder:text-[#505050] outline-none focus:border-white/25 focus:bg-white/[0.06] transition-all disabled:opacity-40"
                        />
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          type="submit"
                          disabled={chatLoading || !chatInput.trim()}
                          className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-black disabled:opacity-20 hover:bg-[#e0e0e0] transition-colors shrink-0"
                        >
                          <Send className="h-4 w-4" />
                        </motion.button>
                      </form>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ============ FOOTER ============ */}
            <div className="border-t border-[#111111] px-7 py-3 shrink-0">
              <div className="flex items-center justify-center gap-2">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" className="text-[#303030]">
                  <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" fill="currentColor" />
                </svg>
                <p className="text-[10px] text-[#404040] tracking-wider">
                  Powered by AMS Intelligence · May not be 100% accurate
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
