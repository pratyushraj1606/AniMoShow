import { NextRequest, NextResponse } from "next/server";
import { getStreamingForTitle } from "@/lib/streaming";
import type { ContentType } from "@/types";

/**
 * GET /api/streaming?titleId=xxx&type=movie&title=xxx
 *
 * Returns real streaming availability data for a title.
 * Uses TMDB's JustWatch-powered watch providers API.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const titleId = searchParams.get("titleId");
    const type = searchParams.get("type") as ContentType;
    const title = searchParams.get("title");

    if (!titleId || !type || !title) {
      return NextResponse.json(
        { error: "titleId, type, and title are required" },
        { status: 400 }
      );
    }

    const result = await getStreamingForTitle(titleId, type, title);

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=43200",
      },
    });
  } catch (error) {
    console.error("Streaming API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch streaming data" },
      { status: 500 }
    );
  }
}
