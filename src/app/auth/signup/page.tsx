"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Loader2, MessageCircle, CheckCircle, Shield, MessageSquare, RefreshCw, Eye, EyeOff, Mail, ArrowRight, X, Check } from "lucide-react";

const FEATURES = [
  { icon: MessageCircle, title: "Communicate in Community Chat", desc: "Chat with other fans in real-time while watching." },
  { icon: CheckCircle, title: "Track Your Progress", desc: "Mark episodes as watched and manage your watchlist." },
  { icon: Shield, title: "AI-Powered Recommendations", desc: "Get personalized picks based on your taste profile." },
  { icon: MessageSquare, title: "Comment on Titles", desc: "Share your thoughts and reviews with the community." },
  { icon: RefreshCw, title: "Letterboxd & MAL Import", desc: "Sync your ratings from Letterboxd and MyAnimeList." },
];

const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
  { label: "At least one lowercase letter (a-z)", test: (p: string) => /[a-z]/.test(p) },
  { label: "At least one uppercase letter (A-Z)", test: (p: string) => /[A-Z]/.test(p) },
  { label: "At least one number (0-9)", test: (p: string) => /\d/.test(p) },
  { label: "At least one special character (!@#$...) · Optional", test: (p: string) => /[^A-Za-z0-9]/.test(p), optional: true },
];

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const supabase = createClient();

  const passwordChecks = useMemo(() => PASSWORD_RULES.map((r) => ({
    ...r,
    passed: r.test(password),
  })), [password]);

  const requiredPassed = passwordChecks.filter((r) => !r.optional && r.passed).length;
  const requiredTotal = passwordChecks.filter((r) => !r.optional).length;
  const strengthLabel = password.length === 0 ? "" : requiredPassed <= 1 ? "Weak" : requiredPassed <= 3 ? "Medium" : "Strong";
  const strengthColor = password.length === 0 ? "" : requiredPassed <= 1 ? "text-red-400" : requiredPassed <= 3 ? "text-amber-400" : "text-emerald-400";
  const strengthBarColor = password.length === 0 ? "bg-[#222222]" : requiredPassed <= 1 ? "bg-red-400" : requiredPassed <= 3 ? "bg-amber-400" : "bg-emerald-400";

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username || email.split("@")[0],
          full_name: username || email.split("@")[0],
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  const handleGoogleSignup = async () => {
    setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setError(error.message);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center px-8">
        <div className="w-full max-w-[440px] text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#161616] border border-[#222222] mx-auto mb-8">
            <Mail className="h-7 w-7 text-[#888888]" />
          </div>
          <h2 className="text-[26px] font-bold text-white mb-4" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
            Check your inbox
          </h2>
          <p className="text-[15px] text-[#888888] mb-10 leading-relaxed">
            We sent a confirmation link to <span className="text-white font-medium">{email}</span>.
            Click it to activate your account.
          </p>
          <Link
            href="/auth/login"
            className="group inline-flex items-center gap-2 rounded-2xl bg-white hover:bg-[#e8e8e8] px-8 py-4 text-[15px] font-semibold text-black transition-colors"
          >
            Go to Login
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0b]">
      {/* Dark banner area */}
      <div className="h-44 bg-gradient-to-b from-[#111111] to-[#0b0b0b] relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,0.03),transparent_70%)]" />
      </div>

      {/* Main content */}
      <div className="max-w-[1100px] mx-auto px-8 pb-28 -mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 lg:gap-28">

          {/* Left — Community Info */}
          <div className="pt-6">
            <h1 className="text-[32px] font-bold text-white tracking-[-0.01em] mb-4" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
              Join our Community
            </h1>
            <p className="text-[16px] text-[#888888] leading-relaxed mb-16 max-w-md">
              Experience the best way to discover and track your favorite movies, TV shows, and anime.
            </p>

            <div className="space-y-10">
              {FEATURES.map((f) => (
                <div key={f.title} className="flex items-start gap-5">
                  <div className="mt-1">
                    <f.icon className="h-[22px] w-[22px] text-[#666666]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-white mb-1.5">{f.title}</h3>
                    <p className="text-[14px] text-[#666666] leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Form */}
          <div className="pt-6">
            {/* Login / Signup tabs */}
            <div className="flex rounded-2xl bg-[#161616] border border-[#222222] p-1.5 mb-10">
              <Link
                href="/auth/login"
                className="flex-1 rounded-xl py-3.5 text-center text-[15px] font-medium text-[#666666] hover:text-[#999999] transition-colors"
              >
                Login
              </Link>
              <div className="flex-1 rounded-xl bg-[#222222] py-3.5 text-center text-[15px] font-semibold text-white cursor-default">
                Signup
              </div>
            </div>

            {/* Google button */}
            <button
              onClick={handleGoogleSignup}
              className="flex w-full items-center justify-center gap-3.5 rounded-2xl bg-[#161616] border border-[#222222] hover:border-[#333333] px-6 py-4 text-[15px] text-white transition-all"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <div className="relative my-10">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#1c1c1c]" /></div>
              <div className="relative flex justify-center">
                <span className="bg-[#0b0b0b] px-5 text-[13px] text-[#444444]">or sign up with email</span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSignup} className="space-y-7">
              <div>
                <label className="block text-[14px] text-[#999999] mb-3 font-medium">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-2xl bg-[#111111] border border-[#222222] px-5 py-4 text-[15px] text-white placeholder:text-[#444444] outline-none focus:border-[#444444] transition-colors"
                  placeholder="johndoe"
                />
              </div>

              <div>
                <label className="block text-[14px] text-[#999999] mb-3 font-medium">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-2xl bg-[#111111] border border-[#222222] px-5 py-4 text-[15px] text-white placeholder:text-[#444444] outline-none focus:border-[#444444] transition-colors"
                  placeholder="m@example.com"
                />
              </div>

              <div>
                <label className="block text-[14px] text-[#999999] mb-3 font-medium">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    className="w-full rounded-2xl bg-[#111111] border border-[#222222] px-5 py-4 pr-12 text-[15px] text-white placeholder:text-[#444444] outline-none focus:border-[#444444] transition-colors"
                    placeholder=""
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555555] hover:text-[#999999] transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>

                {/* Password strength bar */}
                {password.length > 0 && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-[13px] text-[#666666]">Password strength:</span>
                      <span className={`text-[13px] font-semibold ${strengthColor}`}>{strengthLabel}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#1a1a1a] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${strengthBarColor}`}
                        style={{ width: `${(requiredPassed / requiredTotal) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Password requirements */}
                {password.length > 0 && (
                  <div className="mt-5 rounded-2xl bg-[#111111] border border-[#1c1c1c] px-5 py-5">
                    <p className="text-[13px] text-[#888888] font-semibold mb-4">Password requirements:</p>
                    <div className="space-y-3">
                      {passwordChecks.map((rule) => (
                        <div key={rule.label} className="flex items-center gap-3">
                          {rule.passed ? (
                            <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                          ) : (
                            <X className="h-4 w-4 text-[#555555] shrink-0" />
                          )}
                          <span className={`text-[13px] ${rule.passed ? "text-emerald-400" : rule.optional ? "text-amber-400/70" : "text-[#888888]"}`}>
                            {rule.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-5 py-4">
                  <p className="text-[14px] text-red-400">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white hover:bg-[#e8e8e8] px-6 py-4 text-[15px] font-semibold text-black transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Signup"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
