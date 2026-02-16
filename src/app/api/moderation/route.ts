import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Moderation API for community content.
 * DELETE — Remove a comment or chat message
 * POST — Report content for review
 */

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { type, id } = await request.json();

    if (!type || !id) {
      return NextResponse.json({ error: "type and id are required" }, { status: 400 });
    }

    if (type === "comment") {
      // Users can delete their own comments
      const { error } = await supabase
        .from("title_comments")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        return NextResponse.json({ error: "Failed to delete comment" }, { status: 500 });
      }
    } else if (type === "chat") {
      const { error } = await supabase
        .from("chat_messages")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        return NextResponse.json({ error: "Failed to delete message" }, { status: 500 });
      }
    } else {
      return NextResponse.json({ error: "Invalid type. Use 'comment' or 'chat'" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Moderation delete error:", error);
    return NextResponse.json({ error: "Failed to moderate content" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { type, contentId, reason } = await request.json();

    if (!type || !contentId || !reason) {
      return NextResponse.json({ error: "type, contentId, and reason are required" }, { status: 400 });
    }

    // Log the report (in production, store in a reports table)
    console.warn(`[REPORT] User ${user.id} reported ${type}:${contentId} — Reason: ${reason}`);

    return NextResponse.json({ success: true, message: "Report submitted. We'll review it shortly." });
  } catch (error) {
    console.error("Report error:", error);
    return NextResponse.json({ error: "Failed to submit report" }, { status: 500 });
  }
}
