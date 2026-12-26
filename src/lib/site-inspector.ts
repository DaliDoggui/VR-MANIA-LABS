/**
 * Live Target Website Inspector ($0 Free, Server-Side, SSRF-Safe)
 *
 * When a user pastes ANY website URL in the AI Builder prompt (e.g.,
 * "rebuild https://vrmaniaq8.com" or "modernize q8techstore.com"), this module
 * ACTUALLY fetches and inspects the live page so the LLM sees:
 *  - Real Brand Name, Title, Meta Description & Language (EN / AR RTL)
 *  - Real Navigation Links & Page Sections (H1 / H2 / H3 headings)
 *  - Real Value Propositions, Body Copy & CTA Button Labels
 *  - Real Extracted Brand Colors (#HEX) & Logo URL
 *  - Real Public Image URLs already on the site
 *  - Observed Performance / Mobile / SEO Gaps (for targeted modernization)
 */

export interface InspectedSiteDossier {
  url: string;
  domain: string;
  brandName: string;
  title: string;
  metaDescription: string;
  language: "en" | "ar";
  themeColors: string[];
  logoUrl: string | null;
  navLinks: string[];
  headings: string[];
  paragraphs: string[];
  ctaLabels: string[];
  siteImages: string[];
  detectedIssues: string[];
  responseTimeMs: number;
}

function isPublicHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower === "0.0.0.0" ||
    lower === "::1"
  ) {
    return false;
  }
  if (/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(lower)) {
    return false;
  }
  return lower.includes(".");
}

/**
 * Extracts the first public website URL or bare domain (e.g. `https://vrmaniaq8.com` or `q8techstore.com`)
 * mentioned inside a customer prompt.
 */
export function extractUrlFromPrompt(prompt: string): string | null {
  // 1. Explicit http(s):// URL
  const explicitMatch = prompt.match(/https?:\/\/[^\s"'<>)\]]+/i);
  if (explicitMatch?.[0]) {
    const cleaned = explicitMatch[0].replace(/[.,;:!?)]+$/, "");
    try {
      const u = new URL(cleaned);
      if (isPublicHostname(u.hostname)) return u.toString();
    } catch {
      // fall through
    }
  }

  // 2. Bare domain like vrmaniaq8.com, q8techstore.com, apple.com, myshop.co.uk
  const bareMatch = prompt.match(
    /\b((?:www\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:com|net|org|io|ai|co|app|dev|store|shop|kw|ae|sa|qa|bh|om|tn|fr|uk|de|design|studio|labs|tech|agency|cloud|site|me)(?:\/[^\s"'<>)\]]*)?)\b/i
  );
  if (bareMatch?.[1]) {
    const candidate = `https://${bareMatch[1].replace(/[.,;:!?)]+$/, "")}`;
    try {
      const u = new URL(candidate);
      if (isPublicHostname(u.hostname)) return u.toString();
    } catch {
      return null;
    }
  }

  return null;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "));
}

function resolveAbsUrl(raw: string, base: URL): string | null {
  if (!raw || raw.startsWith("data:") || raw.startsWith("javascript:")) return null;
  try {
    const resolved = new URL(raw, base);
    if (resolved.protocol === "https:" || resolved.protocol === "http:") {
      return resolved.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function inspectTargetWebsite(rawUrl: string): Promise<InspectedSiteDossier | null> {
  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
  } catch {
    return null;
  }
  if (!["http:", "https:"].includes(parsed.protocol) || !isPublicHostname(parsed.hostname)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);
  const start = Date.now();

  try {
    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,ar;q=0.8",
      },
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const responseTimeMs = Date.now() - start;
    const rawHtml = (await res.text()).slice(0, 260_000);
    const finalUrl = res.url || parsed.toString();
    const finalParsed = new URL(finalUrl);

    // Keep clean HTML without scripts/noscripts for text extraction
    const cleanBodyHtml = rawHtml
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ");

    const title = decodeHtmlEntities(
      rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""
    ).slice(0, 120);

    const ogSiteName = decodeHtmlEntities(
      rawHtml.match(
        /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i
      )?.[1] ||
        rawHtml.match(
          /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:site_name["']/i
        )?.[1] ||
        ""
    );

    const metaDescription = decodeHtmlEntities(
      rawHtml.match(
        /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i
      )?.[1] ||
        rawHtml.match(
          /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i
        )?.[1] ||
        rawHtml.match(
          /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i
        )?.[1] ||
        ""
    ).slice(0, 280);

    // Language detection
    const isRtlAttr =
      /<html[^>]+(?:dir=["']rtl["']|lang=["']ar)/i.test(rawHtml);
    const bodySample = stripTags(cleanBodyHtml).slice(0, 2500);
    const arCount = (bodySample.match(/[\u0600-\u06FF]/g) || []).length;
    const language: "en" | "ar" = isRtlAttr || arCount > 120 ? "ar" : "en";

    // Extract real brand colors (#HEX) ignoring pure black/white/grays
    const colorCounts = new Map<string, number>();
    const themeMeta = rawHtml.match(
      /<meta[^>]+name=["']theme-color["'][^>]+content=["'](#[0-9a-f]{3,6})["']/i
    )?.[1];
    if (themeMeta) {
      colorCounts.set(themeMeta.toUpperCase(), 20);
    }
    for (const m of rawHtml.matchAll(/#([0-9a-f]{6})\b/gi)) {
      const hex = `#${m[1].toUpperCase()}`;
      if (
        [
          "#FFFFFF",
          "#000000",
          "#F8FAFC",
          "#F1F5F9",
          "#E2E8F0",
          "#CBD5E1",
          "#94A3B8",
          "#64748B",
          "#334155",
          "#1E293B",
          "#0F172A",
          "#111111",
          "#222222",
          "#333333",
          "#666666",
          "#999999",
          "#CCCCCC",
          "#EEEEEE",
          "#FAFAFA",
        ].includes(hex)
      ) {
        continue;
      }
      colorCounts.set(hex, (colorCounts.get(hex) || 0) + 1);
    }
    const themeColors = Array.from(colorCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([hex]) => hex);

    // Extract Navigation Links from <header> / <nav>
    const navZone =
      cleanBodyHtml.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)?.[0] ||
      cleanBodyHtml.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/i)?.[0] ||
      "";
    const navLinks = Array.from(
      new Set(
        Array.from(navZone.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi))
          .map((m) => stripTags(m[1]))
          .filter((txt) => txt.length >= 2 && txt.length <= 28)
      )
    ).slice(0, 8);

    // Extract Headings (H1, H2, H3)
    const headings = Array.from(
      new Set(
        Array.from(cleanBodyHtml.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi))
          .map((m) => stripTags(m[1]))
          .filter((txt) => txt.length >= 3 && txt.length <= 120)
      )
    ).slice(0, 14);

    // Extract Key Paragraphs / Descriptions
    const paragraphs = Array.from(
      new Set(
        Array.from(cleanBodyHtml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi))
          .map((m) => stripTags(m[1]))
          .filter((txt) => txt.length >= 25 && txt.length <= 240)
      )
    ).slice(0, 8);

    // Extract Primary CTA Button Labels
    const ctaLabels = Array.from(
      new Set(
        Array.from(cleanBodyHtml.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi))
          .map((m) => stripTags(m[1]))
          .filter((txt) => txt.length >= 2 && txt.length <= 32)
      )
    ).slice(0, 6);

    // Extract Logo & Real Site Images
    let logoUrl: string | null = null;
    const siteImages: string[] = [];
    for (const m of rawHtml.matchAll(/<img\b[^>]*>/gi)) {
      const tag = m[0];
      const src = tag.match(/\bsrc=["']([^"']+)["']/i)?.[1];
      if (!src) continue;
      const abs = resolveAbsUrl(src, finalParsed);
      if (!abs) continue;
      if (!logoUrl && /logo|brand/i.test(tag)) {
        logoUrl = abs;
        continue;
      }
      if (
        /\.(jpe?g|png|webp)(\?|$)/i.test(abs) &&
        !/(icon|favicon|pixel|track|badge|avatar|spinner)/i.test(abs) &&
        !siteImages.includes(abs)
      ) {
        siteImages.push(abs);
      }
      if (siteImages.length >= 6) break;
    }

    // Observed technical gaps to fix during rebuild
    const detectedIssues: string[] = [];
    if (!/<meta[^>]+name=["']viewport["']/i.test(rawHtml)) {
      detectedIssues.push("Missing mobile viewport tag");
    }
    if (responseTimeMs > 1100) {
      detectedIssues.push(`Slow server response (${responseTimeMs}ms)`);
    }
    if (!metaDescription) detectedIssues.push("Missing SEO meta description");
    if (!finalUrl.startsWith("https://")) detectedIssues.push("Missing HTTPS");
    if (headings.length === 0) detectedIssues.push("Weak heading hierarchy");

    const domain = finalParsed.hostname.replace(/^www\./i, "");
    const brandName =
      ogSiteName ||
      title.split(/\s*[\|\-–—:]\s*/)[0]?.trim() ||
      domain.split(".")[0]?.toUpperCase() ||
      domain;

    return {
      url: finalUrl,
      domain,
      brandName: brandName.slice(0, 56),
      title,
      metaDescription,
      language,
      themeColors,
      logoUrl,
      navLinks,
      headings,
      paragraphs,
      ctaLabels,
      siteImages,
      detectedIssues,
      responseTimeMs,
    };
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export function formatDossierForLlm(d: InspectedSiteDossier): string {
  return `LIVE INSPECTED TARGET WEBSITE DOSSIER (FETCHED DIRECTLY FROM ${d.url} — YOU MUST REBUILD THIS EXACT REAL BUSINESS WITH ITS REAL CONTENT, BRAND, SERVICES & STRUCTURE!):
- Real Website URL: ${d.url} (Domain: ${d.domain})
- Real Brand Name: ${d.brandName}
- Page Title: ${d.title || "N/A"}
- Meta Description: ${d.metaDescription || "N/A"}
- Primary Site Language: ${d.language === "ar" ? "Arabic (RTL)" : "English (LTR)"}
- Extracted Real Brand Colors: ${d.themeColors.length > 0 ? d.themeColors.join(", ") : "Neutral editorial"}
- Real Navigation Items: ${d.navLinks.length > 0 ? d.navLinks.join(" | ") : "N/A"}
- Real Page Headings & Offerings: ${d.headings.length > 0 ? d.headings.map((h) => `"${h}"`).join(" ; ") : "N/A"}
- Real Descriptions & Value Props: ${d.paragraphs.length > 0 ? d.paragraphs.slice(0, 5).map((p) => `"${p}"`).join(" ; ") : "N/A"}
- Real CTA Buttons: ${d.ctaLabels.length > 0 ? d.ctaLabels.join(" | ") : "N/A"}
- Observed Issues to Fix in Rebuild: ${d.detectedIssues.length > 0 ? d.detectedIssues.join(", ") : "Modernize UI/UX, mobile responsiveness, speed & conversion rate"}`;
}
