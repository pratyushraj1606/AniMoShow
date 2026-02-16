import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title_id, title_name, title_type, poster_path } = body;

  if (!title_id || !title_name) {
    return NextResponse.json({ error: "title_id and title_name required" }, { status: 400 });
  }

  const { data: maxPos } = await supabase
    .from("playlist_items")
    .select("position")
    .eq("playlist_id", id)
    .order("position", { ascending: false })
    .limit(1)
    .single();

  const nextPosition = (maxPos?.position ?? -1) + 1;

  const { data, error } = await supabase
    .from("playlist_items")
    .insert({
      playlist_id: id,
      title_id,
      title_name,
      title_type: title_type || "movie",
      poster_path: poster_path || null,
      position: nextPosition,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase
    .from("playlists")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", id);

  return NextResponse.json({ item: data });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const itemId = searchParams.get("itemId");

  if (!itemId) {
    return NextResponse.json({ error: "itemId required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("playlist_items")
    .delete()
    .eq("id", itemId)
    .eq("playlist_id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
