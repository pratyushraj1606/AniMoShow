import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "AniMoShow — Discover What to Watch";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Default OG image for the homepage.
 * Generated at build time via Next.js ImageResponse.
 */
export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #000000 0%, #0a0a0a 50%, #111111 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "80px",
            height: "80px",
            borderRadius: "16px",
            background: "linear-gradient(135deg, #4a9eff, #f472b6)",
            marginBottom: "32px",
          }}
        >
          <span style={{ color: "white", fontSize: "32px", fontWeight: 700 }}>
            AM
          </span>
        </div>

        {/* Title */}
        <h1
          style={{
            fontSize: "56px",
            fontWeight: 200,
            color: "white",
            margin: "0 0 16px 0",
            letterSpacing: "-1px",
          }}
        >
          AniMoShow
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: "22px",
            fontWeight: 200,
            color: "#707070",
            margin: 0,
          }}
        >
          Discover What to Watch — AI-Powered
        </p>

        {/* Tags */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginTop: "40px",
          }}
        >
          {["Movies", "TV Shows", "Anime"].map((tag) => (
            <div
              key={tag}
              style={{
                padding: "8px 20px",
                borderRadius: "8px",
                border: "1px solid #2a2a2a",
                color: "#909090",
                fontSize: "16px",
                fontWeight: 200,
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
