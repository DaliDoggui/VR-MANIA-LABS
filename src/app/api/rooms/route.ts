import { NextRequest, NextResponse } from "next/server";
import {
  buildUniqueSlug,
  listProjectRooms,
  saveProjectRoom,
  type CreativeDirectionId,
} from "@/lib/room-store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { rooms: listProjectRooms() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      brandName?: string;
      businessBrief?: string;
      productType?: string;
      creativeDirection?: CreativeDirectionId;
      primaryColor?: string;
      secondaryColor?: string;
      estimatedKwd?: number;
      timelineWeeks?: string;
      features?: string[];
      previewHtml?: string;
    };

    const brandName = String(body.brandName || "Custom Digital Project").slice(0, 80);
    const businessBrief = String(
      body.businessBrief || "Bespoke digital platform scoped in Q8 Tech Private Concept Studio."
    ).slice(0, 1200);
    const previewHtml = String(body.previewHtml || "").slice(0, 240000);
    const now = new Date().toISOString();

    const validDirections: CreativeDirectionId[] = [
      "premium-sophisticated",
      "modern-minimal",
      "bold-unconventional",
      "immersive-cinematic",
    ];
    const creativeDirection = validDirections.includes(
      body.creativeDirection as CreativeDirectionId
    )
      ? (body.creativeDirection as CreativeDirectionId)
      : "premium-sophisticated";

    const room = saveProjectRoom({
      slug: buildUniqueSlug(brandName),
      brandName,
      businessBrief,
      productType: String(body.productType || "Digital Product").slice(0, 60),
      creativeDirection,
      stageIndex: 2,
      primaryColor: /^#[0-9a-f]{6}$/i.test(String(body.primaryColor || ""))
        ? String(body.primaryColor).toUpperCase()
        : "#FF4D00",
      secondaryColor: /^#[0-9a-f]{6}$/i.test(String(body.secondaryColor || ""))
        ? String(body.secondaryColor).toUpperCase()
        : "#FF9500",
      estimatedKwd: Math.max(450, Math.min(45000, Number(body.estimatedKwd) || 1850)),
      timelineWeeks: String(body.timelineWeeks || "4 – 6 Weeks").slice(0, 32),
      features: Array.isArray(body.features)
        ? body.features.map(String).slice(0, 12)
        : [
            "Custom Architecture & Design System",
            "Responsive Desktop, Tablet & Mobile Experience",
            "Bilingual Arabic / English Support",
          ],
      previewHtml,
      notes: [
        {
          id: `note-${Date.now()}`,
          author: "Q8 Tech Concept Studio",
          text: "Initial visual concept saved to your private room. Add partner notes or adjust your preferred direction anytime before our technical consultation.",
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      { slug: room.slug, room },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create private project room." },
      { status: 400 }
    );
  }
}
