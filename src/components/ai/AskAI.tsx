"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Loader2, Film, Tv, Clapperboard } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Recommendation {
  titleId: string;
  title: string;
  type: string;
  year: number | null;
  reason: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommendations?: Recommendation[];
}

const SUGGESTIONS = [
  "I'm feeling sad, suggest something that'll make me ugly cry",
  "Something mind-bending like Inception or Steins;Gate",
  "A cozy anime to watch on a rainy night",
  "Best thriller TV shows I probably haven't seen",
  "Something fun like Spy x Family for the whole family",
];

const typeIcons: Record<string, typeof Film> = {
  movie: Film,
  tv: Tv,
  anime: Clapperboard,
};

export default function AskAI() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        role: "assistant",
        content: data.message || "Here are my recommendations:",
        recommendations: data.recommendations || [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Something went wrong. Make sure your OpenAI API key is set in .env.local and the database is seeded.",
        },
      ]);
    }

    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow-lg hover:bg-[#e0e0e0] transition-colors"
      >
        <MessageCircle className="h-5 w-5" />
      </button>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-h-[560px] flex flex-col rounded-xl bg-[#0a0a0a] border border-[#2a2a2a] shadow-2xl shadow-black/40 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#2a2a2a]">
              <div>
                <h3 className="text-sm font-semibold text-white">AniMoShow AI</h3>
                <p className="text-[10px] text-[#707070]">Tell me what you&apos;re in the mood for</p>
              </div>
              <button onClick={() => setOpen(false)} className="text-[#707070] hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px]">
              {messages.length === 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-[#707070]">Try asking:</p>
                  {SUGGESTIONS.slice(0, 3).map((s) => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      className="block w-full text-left rounded-lg bg-[#141414] border border-[#2a2a2a] p-2.5 text-[11px] text-[#a0a0a0] hover:text-white hover:border-[#404040] transition-colors"
                    >
                      &ldquo;{s}&rdquo;
                    </button>
                  ))}
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-lg px-3 py-2",
                      msg.role === "user"
                        ? "bg-white text-black"
                        : "bg-[#141414] border border-[#2a2a2a] text-[#e0e0e0]"
                    )}
                  >
                    <p className="text-xs leading-relaxed">{msg.content}</p>

                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="mt-2.5 space-y-1.5">
                        {msg.recommendations.map((rec) => {
                          const TypeIcon = typeIcons[rec.type] || Film;
                          return (
                            <Link
                              key={rec.titleId}
                              href={`/title/${rec.titleId}`}
                              onClick={() => setOpen(false)}
                              className="block rounded-lg bg-[#0a0a0a] border border-[#2a2a2a] p-2 hover:border-[#404040] transition-colors"
                            >
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <TypeIcon className="h-3 w-3 text-[#707070]" />
                                <span className="text-[11px] font-medium text-white">{rec.title}</span>
                                {rec.year && <span className="text-[9px] text-[#707070]">({rec.year})</span>}
                              </div>
                              <p className="text-[10px] text-[#a0a0a0] leading-relaxed">{rec.reason}</p>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-lg bg-[#141414] border border-[#2a2a2a] px-3 py-2">
                    <Loader2 className="h-3 w-3 animate-spin text-white" />
                    <span className="text-[11px] text-[#707070]">Thinking...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="border-t border-[#2a2a2a] p-3">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe what you want to watch..."
                  disabled={loading}
                  className="flex-1 bg-[#141414] rounded-lg border border-[#2a2a2a] px-3 py-2 text-xs text-white placeholder:text-[#707070] outline-none focus:border-[#404040] transition-colors disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-black disabled:opacity-30 hover:bg-[#e0e0e0] transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
