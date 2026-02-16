import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — AniMoShow",
  description: "AniMoShow terms of service and usage guidelines.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-3xl mx-auto px-6 py-24">
        <h1 className="text-[32px] font-bold text-white mb-3" style={{ fontFamily: "'Courier New', Courier, monospace" }}>
          Terms of Service
        </h1>
        <p className="text-[14px] text-[#666666] mb-12">Last updated: February 2026</p>

        <div className="space-y-10 text-[15px] text-[#999999] leading-[1.8]">
          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">1. Acceptance</h2>
            <p>By using AniMoShow, you agree to these terms. If you don&apos;t agree, please don&apos;t use the service.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">2. The Service</h2>
            <p>AniMoShow provides AI-powered entertainment recommendations, aggregated ratings, community features, and content tracking tools for movies, TV shows, and anime. Content data is sourced from TMDB and AniList — we do not host or stream any media.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">3. Your Account</h2>
            <p>You are responsible for maintaining the security of your account. Do not share your credentials. You must be at least 13 years old to create an account.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">4. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul className="list-disc list-inside mt-3 space-y-2 text-[#888888]">
              <li>Abuse, harass, or threaten other users in community features</li>
              <li>Spam or post misleading content</li>
              <li>Attempt to circumvent rate limits or access restrictions</li>
              <li>Use automated tools to scrape or abuse the service</li>
              <li>Post content that violates applicable laws</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">5. AI Features</h2>
            <p>AI-generated recommendations and analyses are provided for entertainment purposes. They reflect algorithmic suggestions, not professional criticism. AI responses may occasionally be inaccurate.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">6. Content Attribution</h2>
            <p>Movie and TV data provided by <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4 decoration-[#333333]">TMDB</a>. Anime data provided by <a href="https://anilist.co/" target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4 decoration-[#333333]">AniList</a>. AniMoShow is not endorsed or certified by either service.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">7. Termination</h2>
            <p>We may suspend or terminate accounts that violate these terms. You can delete your account at any time through settings.</p>
          </section>

          <section>
            <h2 className="text-[18px] font-semibold text-white mb-4">8. Contact</h2>
            <p>Questions about these terms? Visit our <Link href="/contact" className="text-white underline underline-offset-4 decoration-[#333333] hover:decoration-white transition-colors">contact page</Link>.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
