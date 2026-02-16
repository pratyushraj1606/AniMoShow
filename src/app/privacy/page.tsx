import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — AniMoShow",
  description: "AniMoShow privacy policy. How we handle your data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-3xl mx-auto px-6 py-24">
        <h1 className="text-[32px] font-bold text-white mb-3" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
          Privacy Policy
        </h1>
        <p className="text-[14px] text-[#666666] mb-12">Last updated: February 2026</p>

        <div className="space-y-10 text-[15px] text-[#999999] leading-[1.8]">
          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">1. Information We Collect</h2>
            <p>When you create an account, we collect your email address and display name. When you use AniMoShow, we collect your ratings, watchlist data, and search history to provide personalized recommendations.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">2. How We Use Your Data</h2>
            <p>Your data is used to provide AI-powered recommendations, maintain your watchlist and playlists, and improve the service. We use OpenAI to process recommendation queries — your viewing preferences may be sent to OpenAI&apos;s API for this purpose. We do not sell your personal data to third parties.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">3. Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul className="list-disc list-inside mt-3 space-y-2 text-[#888888]">
              <li>Supabase — authentication and database hosting</li>
              <li>TMDB API — movie and TV show data</li>
              <li>AniList API — anime data</li>
              <li>OpenAI API — AI recommendations and analysis</li>
              <li>Vercel — application hosting</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">4. Data Security</h2>
            <p>We use industry-standard encryption (HTTPS/TLS) for all data transmission. Authentication is handled through Supabase with Row Level Security policies ensuring users can only access their own data.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">5. Your Rights</h2>
            <p>You can export, modify, or delete your data at any time through your account settings. To delete your account entirely, contact us and we will remove all associated data within 30 days.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">6. Cookies</h2>
            <p>We use essential cookies for authentication and session management. We do not use tracking cookies or third-party advertising cookies.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">7. Contact</h2>
            <p>For privacy-related questions, reach out via our <Link href="/contact" className="text-white underline underline-offset-4 decoration-[#333333] hover:decoration-white transition-colors">contact page</Link>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
