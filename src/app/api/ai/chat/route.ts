import { NextRequest, NextResponse } from "next/server";
import { getAIRecommendations } from "@/lib/ai/chat";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    // Rate limit
    const ip = getClientIP(request);
    const limit = rateLimit(ip, RATE_LIMITS.aiChat);
    if (!limit.success) {
      return NextResponse.json(
        { error: "Too many requests. Please wait." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(limit.resetIn / 1000)) } }
      );
    }

    const body = await request.json();
    const { message } = body;

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your_openai_key_here") {
      return NextResponse.json({
        message: "AI recommendations require an OpenAI API key. Add OPENAI_API_KEY to your .env.local file.",
        recommendations: [],
      });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const result = await getAIRecommendations(message.trim(), user?.id);
    return NextResponse.json(result);
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json(
      { error: "Failed to get AI recommendations", message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
