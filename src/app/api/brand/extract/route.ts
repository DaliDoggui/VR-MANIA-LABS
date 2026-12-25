import { NextRequest, NextResponse } from "next/server";

function isPublicHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    h === "localhost" ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h === "0.0.0.0" ||
    h === "::1" ||
    /^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(h)
  ) {
    return false;
  }
  return h.includes(".");
}

function isVibrantHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = (r + g + b) / 3;
  // Filter near-black, near-white, and flat gray
  if (lum < 25 || lum > 235) return false;
  if (max - min < 28) return false;
  return true;
}

function extractTitle(html: string): string {
  const ogSite =
    html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:site_name["']/i)?.[1];
  if (ogSite) return ogSite.trim().slice(0, 60);

  const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
  if (title) {
    return title
      .split(/[|\-–—·]/)[0]
      .replace(/&amp;/g, "&")
      .trim()
      .slice(0, 60);
  }
  return "";
}

function extractDescription(html: string): string {
  const desc =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i)?.[1] ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1];
  if (desc) return desc.replace(/&amp;/g, "&").trim().slice(0, 320);

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return h1 ? h1.slice(0, 220) : "";
}

function extractBrandColors(html: string): { primary: string; secondary: string } {
  const themeColor =
    html.match(/<meta[^>]+name=["']theme-color["'][^>]+content=["'](#[0-9a-fA-F]{6})["']/i)?.[1] ||
    html.match(/<meta[^>]+content=["'](#[0-9a-fA-F]{6})["'][^>]+name=["']theme-color["']/i)?.[1];

  const counts = new Map<string, number>();
  const matches = html.match(/#[0-9a-fA-F]{6}\b/g) ?? [];
  for (const raw of matches) {
    const upper = raw.toUpperCase();
    if (!isVibrantHex(upper)) continue;
    counts.set(upper, (counts.get(upper) ?? 0) + 1);
  }

  const ranked = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([hex]) => hex);

  const primary =
    themeColor && isVibrantHex(themeColor.toUpperCase())
      ? themeColor.toUpperCase()
      : ranked[0] ?? "#00E5FF";
  const secondary =
    ranked.find((c) => c !== primary) ?? "#751FFF";

  return { primary, secondary };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { url?: string };
    const raw = (body.url ?? "").trim();
    if (!raw) {
      return NextResponse.json(
        { error: "Please enter a public website URL (e.g. https://q8techstore.com)." },
        { status: 400 }
      );
    }

    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let parsed: URL;
    try {
      parsed = new URL(normalized);
    } catch {
      return NextResponse.json({ error: "Invalid URL format." }, { status: 400 });
    }

    if (!["http:", "https:"].includes(parsed.protocol) || !isPublicHost(parsed.hostname)) {
      return NextResponse.json(
        { error: "Only public HTTP/HTTPS websites can be imported." },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const start = Date.now();

    let res: Response;
    try {
      res = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": "VRManiaLabs-BrandDNA/1.0",
          Accept: "text/html,application/xhtml+xml",
        },
      });
    } finally {
      clearTimeout(timer);
    }

    const ttfbMs = Date.now() - start;
    const html = (await res.text()).slice(0, 220_000);
    const businessName =
      extractTitle(html) || parsed.hostname.replace(/^www\./, "").split(".")[0];
    const description =
      extractDescription(html) ||
      `Modern 2026 digital redesign for ${businessName} (${parsed.hostname}) with high-speed mobile UX and direct conversion.`;
    const { primary, secondary } = extractBrandColors(html);

    return NextResponse.json(
      {
        source: "website",
        domain: parsed.hostname,
        ttfbMs,
        businessName,
        visionPrompt: `2026 Interactive Redesign of ${parsed.hostname}: ${description}`,
        primaryColor: primary,
        secondaryColor: secondary,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const msg =
      err instanceof Error && err.name === "AbortError"
        ? "Target website timed out after 7s."
        : "Could not reach that website. Verify it is publicly online.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
