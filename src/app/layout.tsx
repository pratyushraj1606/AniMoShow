import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Background from "@/components/layout/Background";
import Footer from "@/components/layout/Footer";
import AskAI from "@/components/ai/AskAI";
import AnalyticsScript from "@/components/shared/AnalyticsScript";
import ErrorTracker from "@/components/shared/ErrorTracker";

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "AniMoShow — Discover What to Watch",
    template: "%s",
  },
  description:
    "AI-powered recommendations for movies, TV shows, and anime. Aggregated ratings from IMDb, Rotten Tomatoes, MAL. Mood-based discovery and personalized suggestions.",
  keywords: [
    "movies",
    "tv shows",
    "anime",
    "recommendations",
    "ratings",
    "what to watch",
    "AniMoShow",
    "AI recommendations",
    "movie ratings",
    "anime ratings",
    "Letterboxd",
    "MyAnimeList",
    "mood search",
  ],
  authors: [{ name: "AniMoShow" }],
  creator: "AniMoShow",
  publisher: "AniMoShow",
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "AniMoShow",
    title: "AniMoShow — Discover What to Watch",
    description:
      "AI-powered recommendations for movies, TV shows, and anime. Find your next watch based on mood, taste, and real ratings.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AniMoShow — Discover What to Watch",
    description:
      "AI-powered recommendations for movies, TV shows, and anime.",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://animoshow.com"
  ),
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">
        <Background />
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <AskAI />
        <ErrorTracker />
        <AnalyticsScript />
      </body>
    </html>
  );
}
