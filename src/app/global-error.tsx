"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ backgroundColor: "#000", color: "#fff", margin: 0 }}>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          <div style={{ maxWidth: "420px", textAlign: "center" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 32px",
                fontSize: "28px",
              }}
            >
              !
            </div>

            <h1
              style={{
                fontSize: "24px",
                fontWeight: 300,
                marginBottom: "12px",
                letterSpacing: "-0.02em",
              }}
            >
              Critical Error
            </h1>
            <p
              style={{
                fontSize: "14px",
                color: "#606060",
                marginBottom: "32px",
                lineHeight: 1.6,
              }}
            >
              AniMoShow encountered a critical error. Please try refreshing the page.
            </p>

            {error.digest && (
              <p
                style={{
                  fontSize: "11px",
                  color: "#303030",
                  marginBottom: "24px",
                  fontFamily: "monospace",
                }}
              >
                Error ID: {error.digest}
              </p>
            )}

            <button
              onClick={reset}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                borderRadius: "12px",
                backgroundColor: "#fff",
                color: "#000",
                padding: "12px 20px",
                fontSize: "13px",
                fontWeight: 500,
                border: "none",
                cursor: "pointer",
              }}
            >
              Refresh Page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
