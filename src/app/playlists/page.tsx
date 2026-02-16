"use client";

import { useState, useEffect, useCallback } from "react";
import { List, Plus, Lock, Globe, Trash2, Loader2, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface Playlist {
  id: string;
  name: string;
  description: string;
  is_public: boolean;
  itemCount: number;
  created_at: string;
  updated_at: string;
}

interface PlaylistDetail {
  id: string;
  name: string;
  description: string;
  is_public: boolean;
  playlist_items: {
    id: string;
    title_id: string;
    title_name: string;
    title_type: string;
    poster_path: string | null;
    position: number;
  }[];
}

const COLORS = ["bg-[#4a9eff]", "bg-[#f472b6]", "bg-[#4ade80]", "bg-[#fbbf24]", "bg-[#a78bfa]", "bg-[#f87171]"];

function getColor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createDesc, setCreateDesc] = useState("");
  const [createPublic, setCreatePublic] = useState(false);
  const [creating, setCreating] = useState(false);
  const [selectedPlaylist, setSelectedPlaylist] = useState<PlaylistDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchPlaylists = useCallback(async () => {
    try {
      const res = await fetch("/api/playlists");
      if (res.ok) {
        const data = await res.json();
        setPlaylists(data.playlists || []);
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchPlaylists(); }, [fetchPlaylists]);

  const handleCreate = async () => {
    if (!createName.trim() || creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: createName, description: createDesc, is_public: createPublic }),
      });
      if (res.ok) {
        setShowCreate(false);
        setCreateName("");
        setCreateDesc("");
        setCreatePublic(false);
        fetchPlaylists();
      }
    } catch { /* ignore */ }
    setCreating(false);
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/playlists/${id}`, { method: "DELETE" });
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
      if (selectedPlaylist?.id === id) setSelectedPlaylist(null);
    } catch { /* ignore */ }
  };

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/playlists/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedPlaylist(data.playlist);
      }
    } catch { /* ignore */ }
    setDetailLoading(false);
  };

  const removeItem = async (playlistId: string, itemId: string) => {
    try {
      await fetch(`/api/playlists/${playlistId}/items?itemId=${itemId}`, { method: "DELETE" });
      if (selectedPlaylist) {
        setSelectedPlaylist({
          ...selectedPlaylist,
          playlist_items: selectedPlaylist.playlist_items.filter((i) => i.id !== itemId),
        });
      }
    } catch { /* ignore */ }
  };

  return (
    <div className="min-h-screen pt-20 pb-16 px-6">
      <div className="container mx-auto max-w-[1000px]">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-2xl font-light text-white mb-1 tracking-tight">Playlists</h1>
            <p className="text-[13px] text-[#505050]">Organize your favorites into collections</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black text-[13px] font-medium hover:bg-gray-100 transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Playlist
          </button>
        </div>

        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowCreate(false)} />
            <div className="relative w-full max-w-md rounded-2xl bg-[#0c0c0c] border border-[#1a1a1a] p-6">
              <h2 className="text-lg font-medium text-white mb-5">Create Playlist</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-[12px] text-[#606060] mb-1.5 font-medium">Name</label>
                  <input
                    type="text"
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    placeholder="My Playlist"
                    className="w-full rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-4 py-3 text-[14px] text-white placeholder:text-[#303030] outline-none focus:border-[#333333] transition-all"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#606060] mb-1.5 font-medium">Description</label>
                  <textarea
                    value={createDesc}
                    onChange={(e) => setCreateDesc(e.target.value)}
                    placeholder="What's this playlist about?"
                    rows={2}
                    className="w-full rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-4 py-3 text-[14px] text-white placeholder:text-[#303030] outline-none focus:border-[#333333] transition-all resize-none"
                  />
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div
                    onClick={() => setCreatePublic(!createPublic)}
                    className={cn(
                      "flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer",
                      createPublic ? "bg-white" : "bg-[#1a1a1a]"
                    )}
                  >
                    <div className={cn(
                      "h-3.5 w-3.5 rounded-full transition-all",
                      createPublic ? "translate-x-[18px] bg-black" : "translate-x-1 bg-[#404040]"
                    )} />
                  </div>
                  <span className="text-[13px] text-[#808080]">Make public</span>
                </label>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowCreate(false)}
                  className="flex-1 rounded-xl bg-white/5 border border-white/10 py-3 text-[13px] font-medium text-white hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!createName.trim() || creating}
                  className="flex-1 rounded-xl bg-white py-3 text-[13px] font-medium text-black hover:bg-gray-100 transition-colors disabled:opacity-40"
                >
                  {creating ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Create"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Playlist Detail Side Panel */}
        {selectedPlaylist && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-black/70" onClick={() => setSelectedPlaylist(null)} />
            <div className="relative w-full max-w-md bg-[#0a0a0a] border-l border-[#1a1a1a] overflow-y-auto">
              <div className="sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md px-6 py-5 border-b border-[#111111] z-10">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-medium text-white">{selectedPlaylist.name}</h2>
                  <button onClick={() => setSelectedPlaylist(null)} className="text-[#505050] hover:text-white transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {selectedPlaylist.description && (
                  <p className="text-[12px] text-[#505050] mt-1">{selectedPlaylist.description}</p>
                )}
                <p className="text-[11px] text-[#303030] mt-2">{selectedPlaylist.playlist_items.length} titles</p>
              </div>

              <div className="p-4 space-y-1">
                {selectedPlaylist.playlist_items.length === 0 ? (
                  <div className="py-16 text-center">
                    <List className="h-8 w-8 text-[#1a1a1a] mx-auto mb-3" />
                    <p className="text-[13px] text-[#404040]">No items yet</p>
                    <p className="text-[11px] text-[#303030] mt-1">Add titles from any title page</p>
                  </div>
                ) : (
                  selectedPlaylist.playlist_items
                    .sort((a, b) => a.position - b.position)
                    .map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.03] transition-colors group">
                        {item.poster_path ? (
                          <div className="relative w-9 h-[52px] rounded-lg overflow-hidden shrink-0 bg-[#111111]">
                            <Image
                              src={item.poster_path.startsWith("http") ? item.poster_path : `https://image.tmdb.org/t/p/w92${item.poster_path}`}
                              alt={item.title_name} fill className="object-cover" sizes="36px"
                            />
                          </div>
                        ) : (
                          <div className="w-9 h-[52px] rounded-lg bg-[#111111] shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <Link href={`/title/${item.title_id}`} className="text-[13px] text-white hover:text-[#4a9eff] transition-colors truncate block">
                            {item.title_name}
                          </Link>
                          <span className="text-[10px] text-[#404040] uppercase">{item.title_type}</span>
                        </div>
                        <button
                          onClick={() => removeItem(selectedPlaylist.id, item.id)}
                          className="opacity-0 group-hover:opacity-100 text-[#404040] hover:text-red-400 transition-all shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-5 w-5 animate-spin text-[#303030]" />
          </div>
        ) : playlists.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl bg-[#060606] border border-[#111111] p-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.06] mx-auto mb-5">
              <List className="h-6 w-6 text-[#404040]" />
            </div>
            <h2 className="text-[16px] font-medium text-white mb-2">No playlists yet</h2>
            <p className="text-[13px] text-[#404040] max-w-xs mx-auto mb-6">
              Create your first playlist to organize movies, TV shows, and anime into collections.
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[13px] font-medium text-black hover:bg-gray-100 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Playlist
            </button>
          </div>
        ) : (
          /* Playlists Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {playlists.map((playlist) => (
              <button
                key={playlist.id}
                onClick={() => openDetail(playlist.id)}
                className="group text-left rounded-2xl bg-[#060606] border border-[#111111] hover:border-[#222222] p-5 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", getColor(playlist.id))}>
                    <List className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {playlist.is_public ? (
                      <Globe className="h-3.5 w-3.5 text-[#404040]" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#303030]" />
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(playlist.id); }}
                      className="opacity-0 group-hover:opacity-100 text-[#303030] hover:text-red-400 transition-all p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="text-[14px] font-medium text-white group-hover:text-[#4a9eff] transition-colors mb-1 truncate">
                  {playlist.name}
                </h3>
                {playlist.description && (
                  <p className="text-[12px] text-[#404040] line-clamp-2 mb-3">{playlist.description}</p>
                )}
                <div className="flex items-center justify-between text-[11px] text-[#303030]">
                  <span>{playlist.itemCount} titles</span>
                  <span>{new Date(playlist.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {detailLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <Loader2 className="h-6 w-6 animate-spin text-white" />
          </div>
        )}
      </div>
    </div>
  );
}
