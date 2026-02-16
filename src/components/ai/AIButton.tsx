"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import TitleAIPanel from "./TitleAIPanel";
import { cn } from "@/lib/utils";
import type { TitleCard } from "@/types";

interface AIButtonProps {
  item: TitleCard;
  variant?: "icon" | "full";
  className?: string;
}

export default function AIButton({ item, variant = "full", className }: AIButtonProps) {
  const [open, setOpen] = useState(false);

  if (variant === "icon") {
    return (
      <>
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
          className={cn(
            "relative flex h-10 w-10 items-center justify-center rounded-full",
            "bg-black/80 backdrop-blur-md border border-white/20",
            "hover:border-white/50 hover:bg-black/90",
            "shadow-[0_0_20px_rgba(255,255,255,0.08)]",
            "hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]",
            "transition-all duration-500",
            className
          )}
          title="Ask AI"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" fill="currentColor" opacity="0.9" />
            <path d="M19 2L20 5L23 6L20 7L19 10L18 7L15 6L18 5L19 2Z" fill="currentColor" opacity="0.5" />
          </svg>
        </motion.button>

        <TitleAIPanel open={open} onClose={() => setOpen(false)} item={item} />
      </>
    );
  }

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className={cn(
          "group relative inline-flex items-center gap-2.5 overflow-hidden",
          "rounded-full px-5 py-2.5",
          "bg-black border border-white/15",
          "hover:border-white/40",
          "shadow-[0_0_20px_rgba(255,255,255,0.04)]",
          "hover:shadow-[0_0_40px_rgba(255,255,255,0.1)]",
          "transition-all duration-500",
          className
        )}
      >
        {/* Subtle shimmer */}
        <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />

        {/* AI star icon */}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="relative text-white">
          <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" fill="currentColor" />
        </svg>
        <span className="relative text-[13px] font-medium text-white tracking-wide">Ask AI</span>
      </motion.button>

      <TitleAIPanel open={open} onClose={() => setOpen(false)} item={item} />
    </>
  );
}
