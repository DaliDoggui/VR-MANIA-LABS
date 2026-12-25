import { NextRequest, NextResponse } from "next/server";

interface CachedFigmaDNA {
  fileKey: string;
  fileName: string;
  lastModified: string;
  primaryColor: string;
  secondaryColor: string;
  pages: string[];
  frames: string[];
  cachedAt: string;
}

// Permanent per-process cache so each Figma file uses AT MOST 1 API request (protects Free Starter 6-20 req/mo limit)
const figmaCache = new Map<string, CachedFigmaDNA>();

function parseFigmaFileKey(input: string): string | null {
  const trimmed = input.trim();
  // Accept direct file key or standard figma.com/design/:key/... or figma.com/file/:key/...
  const match = trimmed.match(/figma\.com\/(?:design|file|proto)\/([a-zA-Z0-9]+)/i);
  if (match?.[1]) return match[1];
  if (/^[a-zA-Z0-9]{12,40}$/.test(trimmed)) return trimmed;
  return null;
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n * 255)))
      .toString(16)
      .padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

function isVibrant(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = (r + g + b) / 3;
  return lum > 0.1 && lum < 0.92 && max - min > 0.12;
}

interface FigmaNode {
  name?: string;
  type?: string;
  fills?: { type?: string; visible?: boolean; color?: { r: number; g: number; b: number } }[];
  backgroundColor?: { r: number; g: number; b: number };
  children?: FigmaNode[];
}

function harvestFigmaTokens(doc: FigmaNode) {
  const colorCounts = new Map<string, number>();
  const pages: string[] = [];
  const frames: string[] = [];

  const walk = (node: FigmaNode, depth: number) => {
    if (node.type === "CANVAS" && node.name) pages.push(node.name);
    if (node.type === "FRAME" && depth <= 2 && node.name && frames.length < 10) {
      frames.push(node.name);
    }
    if (Array.isArray(node.fills)) {
      for (const f of node.fills) {
        if (f.type === "SOLID" && f.visible !== false && f.color) {
          const { r, g, b } = f.color;
          if (isVibrant(r, g, b)) {
            const hex = rgbToHex(r, g, b);
            colorCounts.set(hex, (colorCounts.get(hex) ?? 0) + 1);
          }
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children.slice(0, 60)) {
        walk(child, depth + 1);
      }
    }
  };

  walk(doc, 0);
  const ranked = Array.from(colorCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([hex]) => hex);

  return {
    primaryColor: ranked[0] ?? "#00E5FF",
    secondaryColor: ranked[1] ?? "#751FFF",
    pages: pages.slice(0, 6),
    frames,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      figmaUrl?: string;
      forceRefresh?: boolean;
    };
    const fileKey = parseFigmaFileKey(body.figmaUrl ?? "");
    if (!fileKey) {
      return NextResponse.json(
        {
          error:
            "Invalid Figma URL. Paste a link like https://www.figma.com/design/<FILE_KEY>/...",
        },
        { status: 400 }
      );
    }

    if (!body.forceRefresh && figmaCache.has(fileKey)) {
      return NextResponse.json({
        ...figmaCache.get(fileKey)!,
        fromCache: true,
      });
    }

    const token = process.env.FIGMA_ACCESS_TOKEN;
    if (!token) {
      return NextResponse.json(
        {
          error:
            "FIGMA_ACCESS_TOKEN is not set yet. Generate a free token in Figma (Settings → Security → Personal Access Tokens) and add FIGMA_ACCESS_TOKEN=... to .env.local.",
          needsToken: true,
        },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    let res: Response;
    try {
      res = await fetch(
        `https://api.figma.com/v1/files/${encodeURIComponent(fileKey)}?depth=2`,
        {
          signal: controller.signal,
          headers: { "X-Figma-Token": token },
        }
      );
    } finally {
      clearTimeout(timer);
    }

    if (res.status === 429) {
      const retryAfter = res.headers.get("retry-after") || "later";
      return NextResponse.json(
        {
          error: `Figma Starter rate limit reached (HTTP 429). Retry after ${retryAfter}s, or use Website URL Brand DNA extraction (unlimited & free).`,
        },
        { status: 429 }
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        {
          error: `Figma API returned HTTP ${res.status}. Verify the file is accessible to your token with file_content:read scope.`,
        },
        { status: res.status }
      );
    }

    const data = (await res.json()) as {
      name?: string;
      lastModified?: string;
      document?: FigmaNode;
    };

    const tokens = harvestFigmaTokens(data.document ?? {});
    const extracted: CachedFigmaDNA = {
      fileKey,
      fileName: data.name || "Figma Design System",
      lastModified: data.lastModified || new Date().toISOString(),
      primaryColor: tokens.primaryColor,
      secondaryColor: tokens.secondaryColor,
      pages: tokens.pages,
      frames: tokens.frames,
      cachedAt: new Date().toISOString(),
    };

    figmaCache.set(fileKey, extracted);
    return NextResponse.json({ ...extracted, fromCache: false });
  } catch {
    return NextResponse.json(
      { error: "Failed to sync Figma design tokens." },
      { status: 502 }
    );
  }
}
