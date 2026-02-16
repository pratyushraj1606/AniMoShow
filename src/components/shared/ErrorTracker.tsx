"use client";

import { useEffect } from "react";

/**
 * Lightweight client-side error tracking.
 * Captures unhandled errors and rejections.
 * Replace with Sentry SDK when ready for production:
 *   npm install @sentry/nextjs
 *   npx @sentry/wizard@latest -i nextjs
 */
export default function ErrorTracker() {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error("[AniMoShow Error]", {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: event.error?.stack,
      });

      // When Sentry is configured:
      // Sentry.captureException(event.error);
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      console.error("[AniMoShow Unhandled Rejection]", event.reason);
      // Sentry.captureException(event.reason);
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);

    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  return null;
}
