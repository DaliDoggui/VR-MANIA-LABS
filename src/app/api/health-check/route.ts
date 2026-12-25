import { NextRequest, NextResponse } from "next/server";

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
  // Block private IPv4 ranges
  if (/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(lower)) {
    return false;
  }
  return lower.includes(".");
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { url?: string };
    const raw = (body.url ?? "").trim();
    if (!raw) {
      return NextResponse.json(
        { error: "Please enter a valid website URL (e.g. https://example.com)." },
        { status: 400 }
      );
    }

    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let parsed: URL;
    try {
      parsed = new URL(normalized);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format." },
        { status: 400 }
      );
    }

    if (!["http:", "https:"].includes(parsed.protocol) || !isPublicHostname(parsed.hostname)) {
      return NextResponse.json(
        { error: "Only public HTTP/HTTPS websites can be audited." },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    const start = Date.now();

    let res: Response;
    try {
      res = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": "VRManiaLabs-HealthAudit/1.0 (+https://vrmanialabs.com)",
          Accept: "text/html,application/xhtml+xml",
        },
      });
    } finally {
      clearTimeout(timeout);
    }

    const responseTimeMs = Date.now() - start;
    const html = (await res.text()).slice(0, 180_000);
    const finalUrl = res.url || parsed.toString();
    const isHttps = finalUrl.startsWith("https://");

    const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
    const hasTitle = /<title[^>]*>([^<]+)<\/title>/i.test(html);
    const hasMetaDesc = /<meta[^>]+name=["']description["']/i.test(html);
    const hasH1 = /<h1[\s>]/i.test(html);
    const hasLang = /<html[^>]+lang=/i.test(html);

    const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
    const imgsWithAlt = imgTags.filter((tag) => /\balt=["'][^"']*["']/i.test(tag)).length;
    const altRatio = imgTags.length === 0 ? 1 : imgsWithAlt / imgTags.length;

    const hsts = res.headers.has("strict-transport-security");
    const csp = res.headers.has("content-security-policy");
    const xfo = res.headers.has("x-frame-options");
    const xcto = res.headers.has("x-content-type-options");

    // Calculate real transparent sub-scores based purely on observed signals
    const performanceScore = Math.max(
      25,
      Math.min(
        100,
        Math.round(
          (responseTimeMs < 450 ? 96 : responseTimeMs < 900 ? 84 : responseTimeMs < 1800 ? 68 : 48) -
            (html.length > 140_000 ? 12 : 0)
        )
      )
    );
    const mobileScore = (hasViewport ? 85 : 35) + (responseTimeMs < 1000 ? 15 : 5);
    const seoScore =
      (hasTitle ? 30 : 0) +
      (hasMetaDesc ? 30 : 0) +
      (hasH1 ? 20 : 0) +
      (isHttps ? 20 : 0);
    const accessibilityScore = Math.round(
      (hasLang ? 40 : 10) + altRatio * 45 + (hasH1 ? 15 : 0)
    );
    const securityScore =
      (isHttps ? 40 : 0) +
      (hsts ? 20 : 0) +
      (csp ? 15 : 0) +
      (xfo ? 15 : 0) +
      (xcto ? 10 : 0);

    const findings: { label: string; status: "pass" | "warn" | "fail"; detail: string }[] = [
      {
        label: "Server Response Time (TTFB)",
        status: responseTimeMs < 600 ? "pass" : responseTimeMs < 1300 ? "warn" : "fail",
        detail: `${responseTimeMs} ms (HTTP ${res.status})`,
      },
      {
        label: "HTTPS & Security Headers",
        status: isHttps && (hsts || csp) ? "pass" : isHttps ? "warn" : "fail",
        detail: [
          isHttps ? "HTTPS active" : "Missing HTTPS",
          hsts ? "HSTS" : "No HSTS",
          csp ? "CSP" : "No CSP",
        ].join(" · "),
      },
      {
        label: "Mobile Viewport Readiness",
        status: hasViewport ? "pass" : "fail",
        detail: hasViewport
          ? "Responsive viewport meta tag detected"
          : "Missing mobile viewport tag — causes broken mobile scaling",
      },
      {
        label: "On-Page SEO Essentials",
        status: hasTitle && hasMetaDesc && hasH1 ? "pass" : "warn",
        detail: `Title: ${hasTitle ? "Yes" : "No"} · Meta Description: ${
          hasMetaDesc ? "Yes" : "No"
        } · H1: ${hasH1 ? "Yes" : "No"}`,
      },
      {
        label: "Accessibility & Media Alt Tags",
        status: altRatio >= 0.85 && hasLang ? "pass" : "warn",
        detail: `${imgsWithAlt}/${imgTags.length} images include alt text · html lang: ${
          hasLang ? "Yes" : "Missing"
        }`,
      },
    ];

    const recommendedUpgrades: string[] = [];
    if (performanceScore < 80) recommendedUpgrades.push("Upgrade to Server-First Next.js + Edge Caching for < 200ms TTFB");
    if (!hasViewport) recommendedUpgrades.push("Mobile-first responsive architecture redesign");
    if (seoScore < 85) recommendedUpgrades.push("Technical SEO + Arabic/English structured metadata");
    if (securityScore < 75) recommendedUpgrades.push("Harden HTTP security headers (HSTS, CSP, X-Frame-Options)");
    if (recommendedUpgrades.length === 0) {
      recommendedUpgrades.push("Add interactive booking/ordering & AI conversion assistant to lift revenue");
    }

    return NextResponse.json({
      auditedUrl: finalUrl,
      httpStatus: res.status,
      responseTimeMs,
      scores: {
        performance: Math.min(100, performanceScore),
        mobile: Math.min(100, mobileScore),
        seo: Math.min(100, seoScore),
        accessibility: Math.min(100, accessibilityScore),
        security: Math.min(100, securityScore),
      },
      findings,
      recommendedUpgrades,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Target website timed out after 6.5 seconds."
        : "Could not reach the target website. Verify the domain is publicly accessible.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
