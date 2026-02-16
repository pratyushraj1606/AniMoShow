"use client";

import { useState, useRef } from "react";
import { Upload, CheckCircle, AlertCircle, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ImportSource = "letterboxd" | "mal_xml" | "mal_username";

interface ImportEntry {
  name?: string;
  title?: string;
  status: "matched" | "not_found" | "error";
}

interface ImportResponse {
  success: boolean;
  total: number;
  matched: number;
  failed: number;
  entries: ImportEntry[];
  error?: string;
}

export default function ImportRatings() {
  const [source, setSource] = useState<ImportSource | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [malUsername, setMalUsername] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileImport = async (file: File) => {
    if (!source) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("source", source);
    formData.append("file", file);

    try {
      const res = await fetch("/api/user/import", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Import failed");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error. Please try again.");
    }

    setLoading(false);
  };

  const handleMALUsername = async () => {
    if (!malUsername.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("source", "mal_username");
    formData.append("username", malUsername.trim());

    try {
      const res = await fetch("/api/user/import", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Import failed");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error. Please try again.");
    }

    setLoading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileImport(file);
  };

  const reset = () => {
    setSource(null);
    setResult(null);
    setError(null);
    setMalUsername("");
    setLoading(false);
  };

  if (result) {
    return (
      <div className="rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4ade80]/10">
              <CheckCircle className="h-5 w-5 text-[#4ade80]" />
            </div>
            <div>
              <h3 className="text-sm font-extralight text-white">Import Complete</h3>
              <p className="text-[11px] text-[#505050] font-extralight">
                Your taste profile has been updated
              </p>
            </div>
          </div>
          <button onClick={reset} className="text-[#505050] hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="rounded-lg bg-black border border-[#1a1a1a] p-4 text-center">
            <p className="text-2xl font-extralight text-white">{result.total}</p>
            <p className="text-[10px] text-[#505050] font-extralight uppercase tracking-wider mt-1">Total</p>
          </div>
          <div className="rounded-lg bg-black border border-[#1a1a1a] p-4 text-center">
            <p className="text-2xl font-extralight text-[#4ade80]">{result.matched}</p>
            <p className="text-[10px] text-[#505050] font-extralight uppercase tracking-wider mt-1">Matched</p>
          </div>
          <div className="rounded-lg bg-black border border-[#1a1a1a] p-4 text-center">
            <p className="text-2xl font-extralight text-[#707070]">{result.failed}</p>
            <p className="text-[10px] text-[#505050] font-extralight uppercase tracking-wider mt-1">Unmatched</p>
          </div>
        </div>

        {result.matched > 0 && (
          <p className="text-[11px] text-[#707070] font-extralight">
            {result.matched} ratings imported. Our AI will now use these to personalize your recommendations.
          </p>
        )}
      </div>
    );
  }

  if (!source) {
    return (
      <div className="rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] p-8">
        <h3 className="text-sm font-extralight text-white mb-2">Import Your Ratings</h3>
        <p className="text-[11px] text-[#505050] font-extralight mb-6">
          Import from your existing accounts to instantly build your taste profile
        </p>

        <div className="space-y-3">
          <button
            onClick={() => setSource("letterboxd")}
            className="flex w-full items-center gap-4 rounded-lg bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] p-4 transition-colors group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#00E054]/10">
              <span className="text-lg">🎬</span>
            </div>
            <div className="text-left">
              <p className="text-[12px] font-extralight text-white group-hover:text-[#00E054] transition-colors">
                Letterboxd
              </p>
              <p className="text-[10px] text-[#505050] font-extralight">
                Upload your ratings CSV export
              </p>
            </div>
          </button>

          <button
            onClick={() => setSource("mal_username")}
            className="flex w-full items-center gap-4 rounded-lg bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] p-4 transition-colors group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2E51A2]/10">
              <span className="text-lg">📊</span>
            </div>
            <div className="text-left">
              <p className="text-[12px] font-extralight text-white group-hover:text-[#4a9eff] transition-colors">
                MyAnimeList — Username
              </p>
              <p className="text-[10px] text-[#505050] font-extralight">
                Enter your MAL username (public lists)
              </p>
            </div>
          </button>

          <button
            onClick={() => setSource("mal_xml")}
            className="flex w-full items-center gap-4 rounded-lg bg-black border border-[#1a1a1a] hover:border-[#2a2a2a] p-4 transition-colors group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#2E51A2]/10">
              <span className="text-lg">📄</span>
            </div>
            <div className="text-left">
              <p className="text-[12px] font-extralight text-white group-hover:text-[#4a9eff] transition-colors">
                MyAnimeList — XML Export
              </p>
              <p className="text-[10px] text-[#505050] font-extralight">
                Upload your MAL anime list export
              </p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (source === "mal_username") {
    return (
      <div className="rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-extralight text-white">Import from MyAnimeList</h3>
          <button onClick={reset} className="text-[#505050] hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-[11px] text-[#505050] font-extralight mb-4">
          Enter your MAL username. Your anime list must be public.
        </p>

        <div className="flex gap-3">
          <input
            type="text"
            value={malUsername}
            onChange={(e) => setMalUsername(e.target.value)}
            placeholder="your_mal_username"
            className="flex-1 rounded-lg bg-black border border-[#1a1a1a] px-4 py-2.5 text-[12px] font-extralight text-white placeholder:text-[#404040] outline-none focus:border-[#2a2a2a] transition-colors"
            onKeyDown={(e) => e.key === "Enter" && handleMALUsername()}
            disabled={loading}
          />
          <button
            onClick={handleMALUsername}
            disabled={loading || !malUsername.trim()}
            className="rounded-lg bg-white hover:bg-[#f5f5f5] px-5 py-2.5 text-[12px] font-extralight text-black transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Import"}
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20 p-3">
            <AlertCircle className="h-3.5 w-3.5 text-[#ef4444] shrink-0" />
            <p className="text-[11px] text-[#ef4444] font-extralight">{error}</p>
          </div>
        )}

        {loading && (
          <p className="mt-4 text-[11px] text-[#505050] font-extralight">
            Fetching your anime list... This may take a moment for large lists.
          </p>
        )}
      </div>
    );
  }

  // File upload (Letterboxd CSV or MAL XML)
  const fileLabel = source === "letterboxd" ? "Letterboxd CSV" : "MAL XML";
  const fileAccept = source === "letterboxd" ? ".csv" : ".xml,.gz";
  const instructions = source === "letterboxd"
    ? "Go to Letterboxd → Settings → Import & Export → Export Your Data. Upload the ratings.csv file."
    : "Go to MAL → Profile → Export. Upload the anime list XML file.";

  return (
    <div className="rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-extralight text-white">Import {fileLabel}</h3>
        <button onClick={reset} className="text-[#505050] hover:text-white transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-[11px] text-[#505050] font-extralight mb-6">{instructions}</p>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={cn(
          "rounded-lg border-2 border-dashed p-10 text-center cursor-pointer transition-colors",
          dragOver ? "border-[#4a9eff] bg-[#4a9eff]/5" : "border-[#1a1a1a] hover:border-[#2a2a2a]"
        )}
      >
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#4a9eff]" />
            <p className="text-[12px] text-[#707070] font-extralight">
              Importing your ratings... This may take a few minutes.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="h-8 w-8 text-[#2a2a2a]" />
            <div>
              <p className="text-[12px] text-[#707070] font-extralight">
                Drop your {fileLabel.toLowerCase()} file here
              </p>
              <p className="text-[10px] text-[#404040] font-extralight mt-1">
                or click to browse
              </p>
            </div>
          </div>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept={fileAccept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileImport(file);
        }}
      />

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-[#ef4444]/10 border border-[#ef4444]/20 p-3">
          <AlertCircle className="h-3.5 w-3.5 text-[#ef4444] shrink-0" />
          <p className="text-[11px] text-[#ef4444] font-extralight">{error}</p>
        </div>
      )}
    </div>
  );
}
