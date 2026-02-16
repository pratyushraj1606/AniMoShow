"use client";

import { useState, useEffect } from "react";
import { ListPlus, Check, Loader2, Plus, X } from "lucide-react";
import type { TitleCard } from "@/types";

interface AddToPlaylistButtonProps {
  item: TitleCard;
}

interface Playlist {
  id: string;
  name: string;
  itemCount: number;
}

export default function AddToPlaylistButton({ item }: AddToPlaylistButtonProps) {
  const [open, setOpen] = useState(false);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [quickName, setQuickName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (open) {
      setLoading(true);
      fetch("/api/playlists")
        .then((r) => r.json())
        .then((data) => setPlaylists(data.playlists || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [open]);

  const addToPlaylist = async (playlistId: string) => {
    setAddingTo(playlistId);
    try {
      const res = await fetch(`/api/playlists/${playlistId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title_id: item.id,
          title_name: item.title,
          title_type: item.type,
          poster_path: item.posterPath,
        }),
      });
      if (res.ok) {
        setAdded((prev) => new Set(prev).add(playlistId));
      }
    } catch { /* ignore */ }
    setAddingTo(null);
  };

  const quickCreate = async () => {
    if (!quickName.trim() || creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: quickName.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setPlaylists((prev) => [{ id: data.playlist.id, name: data.playlist.name, itemCount: 0 }, ...prev]);
        setQuickName("");
      }
    } catch { /* ignore */ }
    setCreating(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-full bg-[#0a0a0a] border border-[#1a1a1a] px-5 py-2.5 text-[12px] text-[#808080] font-light hover:border-[#303030] hover:text-white transition-all"
      >
        <ListPlus className="h-4 w-4" />
        Add to Playlist
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-[#0c0c0c] border border-[#1a1a1a] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#111111]">
              <h3 className="text-[14px] font-medium text-white">Add to Playlist</h3>
              <button onClick={() => setOpen(false)} className="text-[#505050] hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick create */}
            <div className="flex gap-2 px-4 pt-4 pb-2">
              <input
                type="text"
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && quickCreate()}
                placeholder="New playlist name..."
                className="flex-1 rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-3 py-2 text-[12px] text-white placeholder:text-[#303030] outline-none focus:border-[#333333]"
              />
              <button
                onClick={quickCreate}
                disabled={!quickName.trim() || creating}
                className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-white hover:bg-white/10 transition-colors disabled:opacity-30"
              >
                {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              </button>
            </div>

            <div className="max-h-[300px] overflow-y-auto p-3 space-y-1">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-4 w-4 animate-spin text-[#303030]" />
                </div>
              ) : playlists.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[12px] text-[#404040]">No playlists yet</p>
                </div>
              ) : (
                playlists.map((pl) => (
                  <button
                    key={pl.id}
                    onClick={() => !added.has(pl.id) && addToPlaylist(pl.id)}
                    disabled={added.has(pl.id) || addingTo === pl.id}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/[0.03] transition-colors text-left disabled:opacity-60"
                  >
                    <div>
                      <p className="text-[13px] text-white">{pl.name}</p>
                      <p className="text-[10px] text-[#404040]">{pl.itemCount} titles</p>
                    </div>
                    {addingTo === pl.id ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#505050]" />
                    ) : added.has(pl.id) ? (
                      <Check className="h-4 w-4 text-[#4ade80]" />
                    ) : (
                      <Plus className="h-4 w-4 text-[#505050]" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
