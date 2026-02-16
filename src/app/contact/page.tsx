"use client";

import { useState } from "react";
import { Send, CheckCircle } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mx-auto mb-6">
            <CheckCircle className="h-6 w-6 text-emerald-400" />
          </div>
          <h2 className="text-[24px] font-bold text-white mb-3" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
            Message sent
          </h2>
          <p className="text-[15px] text-[#888888] leading-relaxed">
            Thanks for reaching out. We&apos;ll get back to you as soon as possible.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-2xl mx-auto px-6 py-24">
        <h1 className="text-[32px] font-bold text-white mb-3" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
          Contact Us
        </h1>
        <p className="text-[15px] text-[#888888] leading-relaxed mb-12 max-w-md">
          Bug reports, feature requests, or just saying hi — we read everything.
        </p>

        <form onSubmit={handleSubmit} className="space-y-7">
          <div>
            <label className="block text-[14px] text-[#999999] mb-3 font-medium">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-2xl bg-[#111111] border border-[#222222] px-5 py-4 text-[15px] text-white placeholder:text-[#444444] outline-none focus:border-[#444444] transition-colors"
              placeholder="Your name"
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
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#999999] mb-3 font-medium">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={6}
              className="w-full rounded-2xl bg-[#111111] border border-[#222222] px-5 py-4 text-[15px] text-white placeholder:text-[#444444] outline-none focus:border-[#444444] transition-colors resize-none"
              placeholder="What's on your mind?"
            />
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-[#e8e8e8] px-8 py-4 text-[15px] font-semibold text-black transition-colors"
          >
            <Send className="h-4 w-4" />
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
