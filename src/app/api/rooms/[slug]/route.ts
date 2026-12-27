import { NextRequest, NextResponse } from "next/server";
import {
  getProjectRoom,
  saveProjectRoom,
  type CreativeDirectionId,
} from "@/lib/room-store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const room = getProjectRoom(slug);
  if (!room) {
    return NextResponse.json({ error: "Project room not found." }, { status: 404 });
  }
  return NextResponse.json({ room }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const existing = getProjectRoom(slug);
  if (!existing) {
    return NextResponse.json({ error: "Project room not found." }, { status: 404 });
  }

  try {
    const body = (await req.json()) as {
      creativeDirection?: CreativeDirectionId;
      stageIndex?: number;
      noteAuthor?: string;
      noteText?: string;
    };

    const next = { ...existing, notes: [...existing.notes] };

    const validDirections: CreativeDirectionId[] = [
      "premium-sophisticated",
      "modern-minimal",
      "bold-unconventional",
      "immersive-cinematic",
    ];
    if (
      body.creativeDirection &&
      validDirections.includes(body.creativeDirection)
    ) {
      next.creativeDirection = body.creativeDirection;
    }

    if (typeof body.stageIndex === "number") {
      next.stageIndex = Math.max(0, Math.min(4, Math.round(body.stageIndex)));
    }

    if (typeof body.noteText === "string" && body.noteText.trim().length > 0) {
      next.notes.push({
        id: `note-${Date.now()}`,
        author: String(body.noteAuthor || "Client Partner").trim().slice(0, 48),
        text: body.noteText.trim().slice(0, 600),
        createdAt: new Date().toISOString(),
      });
    }

    const saved = saveProjectRoom(next);
    return NextResponse.json({ room: saved }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }
}
