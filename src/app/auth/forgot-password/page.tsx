"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Loader2, ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const supabase = createClient();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center px-6">
        <div className="w-full max-w-[440px] text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#161616] border border-[#222222] mx-auto mb-6">
            <Mail className="h-6 w-6 text-[#888888]" />
          </div>
          <h2 className="text-[24px] font-bold text-white mb-3" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
            Check your email
          </h2>
          <p className="text-[15px] text-[#888888] mb-10 leading-relaxed">
            We sent a password reset link to <span className="text-white font-medium">{email}</span>.
          </p>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 text-[14px] text-[#666666] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0b] flex items-center justify-center px-6">
      <div className="w-full max-w-[440px]">
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-2 text-[13px] text-[#666666] hover:text-white transition-colors mb-10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Login
        </Link>

        <h1 className="text-[28px] font-bold text-white mb-3" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
          Reset password
        </h1>
        <p className="text-[15px] text-[#888888] leading-relaxed mb-10">
          Enter your email and we&apos;ll send you a link to reset your password.
        </p>

        <form onSubmit={handleReset} className="space-y-7">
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
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send Reset Link"}
          </button>
        </form>
      </div>
    </div>
  );
}
