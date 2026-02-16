import { NextRequest, NextResponse } from "next/server";
import { searchByMood } from "@/lib/ai/mood-engine";
import type { ContentType } from "@/types";

/**
 * POST /api/mood
 *
 * The enhanced mood search endpoint.
 * Takes natural language mood descriptions and returns
 * emotionally-matched recommendations with explanations.
 *
 * Body: { mood: string, type?: ContentType, count?: number }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mood, type, count = 12 } = body;

    if (!mood || typeof mood !== "string" || mood.trim().length === 0) {
      return NextResponse.json(
        { error: "Mood description is required" },
        { status: 400 }
      );
    }

    if (mood.trim().length > 500) {
      return NextResponse.json(
        { error: "Mood description too long (max 500 characters)" },
        { status: 400 }
      );
    }

    if (
      !process.env.OPENAI_API_KEY ||
      process.env.OPENAI_API_KEY === "your_openai_key_here"
    ) {
      return NextResponse.json({
        interpretation: "Mood search requires an OpenAI API key.",
        recommendations: [],
        suggestions: [],
      });
    }

    const result = await searchByMood(
      mood.trim(),
      type as ContentType | undefined,
      Math.min(count, 20)
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Mood search error:", error);
    return NextResponse.json(
      {
        error: "Mood search failed",
        interpretation: "Something went wrong. Please try again.",
        recommendations: [],
        suggestions: [],
      },
      { status: 500 }
    );
  }
}
