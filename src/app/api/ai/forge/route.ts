import { NextRequest, NextResponse } from "next/server";
import { generateForgePrototype } from "@/lib/ai-forge-engine";
import type { DesignStyleId, ThemeMode } from "@/types/platform";

// Lightweight in-memory sliding-window rate limiter (replace with Upstash Redis in multi-node prod)
const ipUsageMap = new Map<string, { count: number; resetAt: number }>();
const MAX_PER_HOUR = 18;

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local-client";
    const now = Date.now();
    const record = ipUsageMap.get(ip);
    if (record && now < record.resetAt) {
      if (record.count >= MAX_PER_HOUR) {
        return NextResponse.json(
          {
            error:
              "Prototype generation quota reached for this hour. Contact VR Mania Labs for unlimited VIP sessions.",
          },
          { status: 429 }
        );
      }
      record.count += 1;
    } else {
      ipUsageMap.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    }

    const body = (await request.json()) as {
      prompt?: string;
      businessName?: string;
      visionPrompt?: string;
      designStyle?: DesignStyleId;
      primaryColor?: string;
      secondaryColor?: string;
      theme?: ThemeMode;
      branches?: number;
      skipWebResearch?: boolean;
    };

    const resolvedPrompt = (body.prompt || body.visionPrompt || "").trim();

    if (!body.businessName?.trim() && !resolvedPrompt) {
      return NextResponse.json(
        { error: "Please describe what you want to build." },
        { status: 400 }
      );
    }

    const prototype = await generateForgePrototype({
      businessName: body.businessName,
      visionPrompt: resolvedPrompt,
      designStyle: body.designStyle,
      primaryColor: body.primaryColor,
      secondaryColor: body.secondaryColor,
      theme: body.theme,
      branches: body.branches,
      skipWebResearch: body.skipWebResearch,
    });

    return NextResponse.json(prototype, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Forge-Protection": "inspect-only-no-export",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to compile AI prototype. Please try again." },
      { status: 500 }
    );
  }
}
