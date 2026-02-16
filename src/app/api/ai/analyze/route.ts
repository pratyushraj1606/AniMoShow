import { NextRequest, NextResponse } from "next/server";
import { analyzeTitle, chatAboutTitle, type TitleContext, type ConversationMessage } from "@/lib/ai/animoshow-ai";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    // Rate limit
    const ip = getClientIP(request);
    const limit = rateLimit(ip, RATE_LIMITS.ai);
    if (!limit.success) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before trying again." },
        { status: 429, headers: { "Retry-After": String(Math.ceil(limit.resetIn / 1000)) } }
      );
    }

    // Auth check
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in to use AI features" }, { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your_openai_key_here") {
      return NextResponse.json({
        error: "OpenAI API key required",
        message: "Add OPENAI_API_KEY to .env.local to enable AI analysis.",
      }, { status: 400 });
    }

    const body = await request.json();
    const { action, context, history, message } = body;

    if (!context || !context.title) {
      return NextResponse.json({ error: "Title context is required" }, { status: 400 });
    }

    const titleContext: TitleContext = {
      id: context.id || "",
      title: context.title,
      type: context.type || "movie",
      year: context.year,
      overview: context.overview || "",
      genres: context.genres || [],
      ratings: context.ratings || [],
      studio: context.studio,
      tags: context.tags,
      cast: context.cast,
      episodeCount: context.episodeCount,
      runtime: context.runtime,
    };

    if (action === "analyze") {
      const analysis = await analyzeTitle(titleContext);
      return NextResponse.json({ analysis });
    }

    if (action === "chat") {
      if (!message) {
        return NextResponse.json({ error: "Message is required for chat" }, { status: 400 });
      }

      const chatHistory: ConversationMessage[] = (history || []).map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const response = await chatAboutTitle(titleContext, chatHistory, message);
      return NextResponse.json({ response });
    }

    return NextResponse.json({ error: "Invalid action. Use 'analyze' or 'chat'." }, { status: 400 });
  } catch (error) {
    console.error("AI analyze error:", error);
    return NextResponse.json(
      { error: "AI analysis failed", message: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
