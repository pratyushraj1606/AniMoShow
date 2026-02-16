"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { User, LogOut, Settings, ListMusic } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export default function AuthButton() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [open, setOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setOpen(false);
    window.location.href = "/";
  };

  if (!user) {
    return (
      <Link
        href="/auth/login"
        className="flex h-10 items-center rounded-xl border border-[#333333] hover:border-[#555555] bg-transparent px-5 text-[13px] font-medium text-white tracking-wide transition-colors"
      >
        Login
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#141414] border border-[#2a2a2a] hover:border-[#404040] transition-colors"
      >
        <User className="h-3.5 w-3.5 text-[#e0e0e0]" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-1 right-0 z-50 w-40 rounded-lg bg-[#141414] border border-[#2a2a2a] shadow-xl shadow-black/30 overflow-hidden">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs text-[#a0a0a0] hover:text-white hover:bg-[#1a1a1a] transition-colors"
            >
              <User className="h-3 w-3" />
              Profile
            </Link>
            <Link
              href="/playlists"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs text-[#a0a0a0] hover:text-white hover:bg-[#1a1a1a] transition-colors"
            >
              <ListMusic className="h-3 w-3" />
              Playlists
            </Link>
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-xs text-[#a0a0a0] hover:text-white hover:bg-[#1a1a1a] transition-colors"
            >
              <Settings className="h-3 w-3" />
              Settings
            </Link>
            <div className="border-t border-[#2a2a2a]" />
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[#707070] hover:text-[#ef4444] hover:bg-[#1a1a1a] transition-colors"
            >
              <LogOut className="h-3 w-3" />
              Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
}
