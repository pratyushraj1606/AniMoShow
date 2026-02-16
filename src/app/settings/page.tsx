"use client";

import { useState, useEffect } from "react";
import { Settings, User, Globe, Save, Loader2, Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const REGIONS = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "IN", name: "India" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "ES", name: "Spain" },
  { code: "IT", name: "Italy" },
  { code: "NL", name: "Netherlands" },
  { code: "SE", name: "Sweden" },
];

type Tab = "profile" | "preferences";

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  const [region, setRegion] = useState("US");
  const [adultContent, setAdultContent] = useState(false);

  useEffect(() => {
    fetch("/api/user/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.email) setEmail(data.email);
        if (data.profile) {
          setDisplayName(data.profile.display_name || "");
          setUsername(data.profile.username || "");
          setBio(data.profile.bio || "");
        }
        const storedRegion = localStorage.getItem("ams-region");
        if (storedRegion) setRegion(storedRegion);
        const storedAdult = localStorage.getItem("ams-adult");
        if (storedAdult) setAdultContent(storedAdult === "true");
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: displayName, username, bio }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to save");
        setSaving(false);
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setError("Network error");
    }
    setSaving(false);
  };

  const savePreferences = () => {
    localStorage.setItem("ams-region", region);
    localStorage.setItem("ams-adult", adultContent.toString());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-[#303030]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-6">
      <div className="mx-auto max-w-[700px]">

        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06]">
            <Settings className="h-5 w-5 text-[#606060]" />
          </div>
          <div>
            <h1 className="text-xl font-light text-white tracking-tight">Settings</h1>
            <p className="text-[12px] text-[#505050]">Manage your account and preferences</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 p-1 rounded-xl bg-[#060606] border border-[#111111]">
          {([
            { key: "profile", label: "Profile", icon: User },
            { key: "preferences", label: "Preferences", icon: Globe },
          ] as const).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-[13px] font-medium transition-all",
                tab === key
                  ? "bg-white/[0.06] text-white"
                  : "text-[#505050] hover:text-white"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {tab === "profile" && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#060606] border border-[#111111] p-6 space-y-5">
              <div>
                <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-4 py-3 text-[14px] text-[#505050] outline-none cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your display name"
                  className="w-full rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-4 py-3 text-[14px] text-white placeholder:text-[#303030] outline-none focus:border-[#333333] transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Username</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[14px] text-[#404040]">@</span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.replace(/[^a-z0-9_-]/gi, "").toLowerCase())}
                    placeholder="username"
                    className="w-full rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] pl-8 pr-4 py-3 text-[14px] text-white placeholder:text-[#303030] outline-none focus:border-[#333333] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={3}
                  className="w-full rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-4 py-3 text-[14px] text-white placeholder:text-[#303030] outline-none focus:border-[#333333] transition-all resize-none"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                <p className="text-[13px] text-red-300">{error}</p>
              </div>
            )}

            <button
              onClick={saveProfile}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-[13px] font-medium hover:bg-gray-100 transition-colors disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : saved ? (
                <Check className="h-4 w-4" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saved ? "Saved" : "Save Changes"}
            </button>
          </div>
        )}

        {/* Preferences Tab */}
        {tab === "preferences" && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#060606] border border-[#111111] p-6 space-y-6">
              <div>
                <label className="block text-[10px] text-[#505050] uppercase tracking-[0.15em] font-medium mb-2">Streaming Region</label>
                <p className="text-[12px] text-[#404040] mb-3">Choose your region to see local streaming availability</p>
                <div className="relative">
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full appearance-none rounded-xl bg-[#0a0a0a] border border-[#1a1a1a] px-4 py-3 text-[14px] text-white outline-none focus:border-[#333333] transition-all pr-8"
                  >
                    {REGIONS.map((r) => (
                      <option key={r.code} value={r.code}>{r.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[13px] text-white">Adult Content</p>
                  <p className="text-[11px] text-[#404040] mt-0.5">Include R-rated and mature content in results</p>
                </div>
                <div
                  onClick={() => setAdultContent(!adultContent)}
                  className={cn(
                    "flex h-6 w-10 items-center rounded-full cursor-pointer transition-colors",
                    adultContent ? "bg-white" : "bg-[#1a1a1a]"
                  )}
                >
                  <div className={cn(
                    "h-4 w-4 rounded-full transition-all",
                    adultContent ? "translate-x-[22px] bg-black" : "translate-x-1 bg-[#404040]"
                  )} />
                </div>
              </div>
            </div>

            <button
              onClick={savePreferences}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-[13px] font-medium hover:bg-gray-100 transition-colors"
            >
              {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {saved ? "Saved" : "Save Preferences"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
