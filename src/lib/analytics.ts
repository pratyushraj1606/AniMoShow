/**
 * Lightweight analytics wrapper.
 * Supports Plausible Analytics (privacy-friendly, no cookies).
 * 
 * Setup: Add to layout.tsx or use the <AnalyticsScript /> component.
 * Set NEXT_PUBLIC_PLAUSIBLE_DOMAIN env var to enable.
 */

export function trackEvent(name: string, props?: Record<string, string | number>) {
  if (typeof window === "undefined") return;

  // Plausible
  const plausible = (window as { plausible?: (name: string, opts?: { props: Record<string, string | number> }) => void }).plausible;
  if (plausible) {
    plausible(name, props ? { props } : undefined);
  }
}

export function trackPageView() {
  trackEvent("pageview");
}

// Common events
export const EVENTS = {
  SEARCH: "Search",
  AI_ANALYZE: "AI Analyze",
  AI_CHAT: "AI Chat",
  RATE_TITLE: "Rate Title",
  ADD_WATCHLIST: "Add to Watchlist",
  CREATE_PLAYLIST: "Create Playlist",
  IMPORT_RATINGS: "Import Ratings",
  SIGN_UP: "Sign Up",
  SIGN_IN: "Sign In",
} as const;
