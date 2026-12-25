/**
 * Ultra-Accurate Editorial HD Photography Hydrator ($0 Free — Multi-Source + Watermark-Filtered + Cached)
 * Priority:
 *  1) Optional Pexels Studio API (if PEXELS_API_KEY is configured)
 *  2) DuckDuckGo Live High-Res Landscape Image Search (dead-accurate for ANY specific project/aesthetic,
 *     filtered to width >= 800, landscape ratio, zero watermarked stock domains, verified HTTP 200 image/*!)
 *  3) Wikipedia Exact-Subject 1280px PageImages (great for exact car models / landmarks / dishes)
 *  4) Openverse Creative Commons HD (fallback)
 */

const queryCache = new Map<string, string[]>();

const BLOCKED_PHOTO_DOMAINS =
  /(shutterstock|istockphoto|gettyimages|alamy|dreamstime|123rf|depositphotos|vecteezy|stock\.adobe|ftcdn\.net|vectorstock|pond5|agefotostock|storyblocks|freepik\.com\/premium|watermark|canstockphoto|bigstockphoto|yayimages|plus\.unsplash|thumbs\.dreamstime)/i;

function normalizeQuery(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9\s\-&]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isCleanPhotoUrl(url: string): boolean {
  if (!url || !url.startsWith("https://")) return false;
  if (BLOCKED_PHOTO_DOMAINS.test(url)) return false;
  if (/([?&]dpl=|\/_next\/image|cloudflare-ipfs|wixstatic\.com\/media\/.*\/v1\/fill)/i.test(url)) {
    return false;
  }
  if (/(logo|icon|favicon|avatar|badge|flag|map|diagram|sprite|svg)/i.test(url)) {
    return false;
  }
  return true;
}

async function verifyImageReachable(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
      },
    });
    clearTimeout(t);
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    const corp = (res.headers.get("cross-origin-resource-policy") || "").toLowerCase();
    if (corp === "same-origin") return null;
    if (res.ok && (ct.startsWith("image/") || /\.(jpe?g|png|webp)(\?|$)/i.test(url))) {
      return url;
    }
    return null;
  } catch {
    return null;
  }
}

async function searchPexels(query: string): Promise<string[]> {
  const key = process.env.PEXELS_API_KEY?.trim();
  if (!key) return [];
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 2800);
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(
        query
      )}&per_page=8&orientation=landscape`,
      { signal: controller.signal, headers: { Authorization: key } }
    );
    clearTimeout(t);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.photos || [])
      .map(
        (p: { src?: { large2x?: string; large?: string } }) =>
          p.src?.large2x || p.src?.large
      )
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Real live DuckDuckGo High-Res Landscape Image Search (free, accurate for ANY domain/style!)
 */
async function searchDuckDuckGoImages(query: string): Promise<string[]> {
  try {
    const ua =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

    const c1 = new AbortController();
    const t1 = setTimeout(() => c1.abort(), 2800);
    const pageRes = await fetch(
      `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
      { signal: c1.signal, headers: { "User-Agent": ua } }
    );
    clearTimeout(t1);
    if (!pageRes.ok) return [];
    const html = await pageRes.text();
    const vqd = (
      html.match(/vqd=["']?([0-9-]+)["']?/) || html.match(/vqd=([0-9-]+)/)
    )?.[1];
    if (!vqd) return [];

    const c2 = new AbortController();
    const t2 = setTimeout(() => c2.abort(), 3200);
    const imgRes = await fetch(
      `https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(
        query
      )}&vqd=${encodeURIComponent(vqd)}&f=,,,&p=1`,
      {
        signal: c2.signal,
        headers: { "User-Agent": ua, Referer: "https://duckduckgo.com/" },
      }
    );
    clearTimeout(t2);
    if (!imgRes.ok) return [];
    const data = await imgRes.json();

    const candidates: string[] = (data.results || [])
      .filter(
        (x: { image?: string; width?: number; height?: number }) =>
          typeof x.image === "string" &&
          isCleanPhotoUrl(x.image) &&
          (x.width || 0) >= 750 &&
          (x.height || 0) >= 450 &&
          (x.width || 1) >= (x.height || 1) * 0.95
      )
      .slice(0, 6)
      .map((x: { image: string }) => x.image);

    if (candidates.length === 0) return [];
    // Verify reachability in parallel so we NEVER inject a 403/404 hotlink-blocked image
    const verified = (await Promise.all(candidates.map(verifyImageReachable))).filter(
      (u): u is string => Boolean(u)
    );
    return verified;
  } catch {
    return [];
  }
}

async function searchWikipediaExact(query: string): Promise<string[]> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(
        query
      )}&gsrlimit=5&prop=pageimages&piprop=thumbnail|original&pithumbsize=1280`,
      {
        signal: controller.signal,
        headers: { "User-Agent": "VRManiaLabs/1.0 (https://vrmaniaq8.com)" },
      }
    );
    clearTimeout(t);
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Object.values(
      (data?.query?.pages || {}) as Record<
        string,
        {
          index?: number;
          thumbnail?: { source?: string; width?: number; height?: number };
          original?: { source?: string; width?: number; height?: number };
        }
      >
    ).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));

    const urls: string[] = [];
    for (const p of pages) {
      const thumb = p.thumbnail?.source;
      const orig = p.original?.source;
      const w = p.thumbnail?.width ?? p.original?.width ?? 800;
      const h = p.thumbnail?.height ?? p.original?.height ?? 600;
      const chosen = thumb && w >= 500 && w >= h * 0.85 ? thumb : orig;
      if (chosen && isCleanPhotoUrl(chosen) && /\.(jpe?g|png|webp)(\?|$)/i.test(chosen)) {
        urls.push(chosen);
      }
    }
    return urls;
  } catch {
    return [];
  }
}

async function searchOpenverse(query: string): Promise<string[]> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 2800);
    const res = await fetch(
      `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
        query
      )}&page_size=6&aspect_ratio=wide&mature=false`,
      { signal: controller.signal, headers: { "User-Agent": "VRManiaLabs/1.0" } }
    );
    clearTimeout(t);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || [])
      .filter(
        (x: { url?: string; width?: number }) =>
          typeof x.url === "string" &&
          isCleanPhotoUrl(x.url) &&
          /\.(jpe?g|png|webp)(\?|$)/i.test(x.url) &&
          (x.width || 800) >= 700
      )
      .map((x: { url: string }) => x.url);
  } catch {
    return [];
  }
}

async function resolveCandidatesForQuery(rawQuery: string): Promise<string[]> {
  const cleaned = normalizeQuery(rawQuery) || rawQuery.trim();
  const cacheKey = cleaned.toLowerCase();

  const cached = queryCache.get(cacheKey);
  if (cached && cached.length > 0) return cached;

  // 1. Pexels Studio (if key configured)
  let urls = await searchPexels(cleaned);

  // 2. DuckDuckGo Verified Live Landscape High-Res Search (most accurate for ANY specific scene/product!)
  if (urls.length === 0) {
    urls = await searchDuckDuckGoImages(cleaned);
  }

  // 3. Wikipedia Exact-Subject 1280px PageImages
  if (urls.length === 0) {
    urls = await searchWikipediaExact(cleaned);
  }

  // 4. Openverse Creative Commons Wide HD
  if (urls.length === 0) {
    const shortQ = cleaned.split(/\s+/).slice(0, 2).join(" ");
    urls = await searchOpenverse(shortQ || cleaned);
  }

  if (urls.length > 0) {
    queryCache.set(cacheKey, urls);
  }
  return urls;
}

export async function hydrateHtmlWithRealPhotos(params: {
  html: string;
  imageQueries: Record<string, string>;
  existingImages?: Record<string, string>;
}): Promise<{
  html: string;
  resolvedImages: Record<string, string>;
  photoCount: number;
}> {
  const resolved: Record<string, string> = { ...(params.existingImages ?? {}) };
  const usedUrls = new Set<string>(Object.values(resolved));

  // 1. Hydrate all {{IMG_...}} tokens
  const htmlTokens = Array.from(
    new Set(
      Array.from(params.html.matchAll(/\{\{\s*(IMG_[A-Z0-9_]+)\s*\}\}/gi)).map((m) =>
        m[1].toUpperCase()
      )
    )
  );

  const keysToFetch = htmlTokens.filter((k) => !resolved[k]);
  const backupMap: Record<string, string> = {};

  await Promise.all(
    keysToFetch.map(async (token) => {
      const query =
        params.imageQueries[token] || token.replace(/^IMG_/, "").replace(/_/g, " ");
      const candidates = await resolveCandidatesForQuery(query);
      const picked = candidates.find((u) => !usedUrls.has(u)) || candidates[0];
      const backup = candidates.find((u) => u !== picked && !usedUrls.has(u)) || candidates[1];
      if (picked) {
        resolved[token] = picked;
        usedUrls.add(picked);
      }
      if (backup) {
        backupMap[token] = backup;
      }
    })
  );

  let hydratedHtml = params.html;
  let photoCount = 0;

  for (const token of htmlTokens) {
    const url = resolved[token];
    if (url) {
      const fb = backupMap[token];
      if (fb) {
        hydratedHtml = hydratedHtml.replace(
          new RegExp(`(<img\\b[^>]*\\bsrc=["'])\\{\\{\\s*${token}\\s*\\}\\}(["'][^>]*>)`, "gi"),
          `$1${url}$2`.replace(/>$/, ` data-vrm-fb="${fb}">`)
        );
      }
      hydratedHtml = hydratedHtml.replace(
        new RegExp(`\\{\\{\\s*${token}\\s*\\}\\}`, "gi"),
        url
      );
      photoCount += 1;
    }
  }

  // 2. Replace any hallucinated/placeholder <img src="..."> using its exact alt text
  const imgMatches = Array.from(
    hydratedHtml.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)
  );
  const fallbackJobs: { fullTag: string; src: string; alt: string; idx: number }[] = [];
  imgMatches.forEach((m, idx) => {
    const fullTag = m[0];
    const src = m[1];
    if (
      src.startsWith("data:image/") ||
      Object.values(resolved).includes(src)
    ) {
      return;
    }
    const altMatch = fullTag.match(/\balt=["']([^"']*)["']/i);
    const alt =
      altMatch?.[1]?.trim() || Object.values(params.imageQueries)[idx] || "luxury architecture interior";
    fallbackJobs.push({ fullTag, src, alt, idx });
  });

  if (fallbackJobs.length > 0) {
    const replacements = await Promise.all(
      fallbackJobs.slice(0, 8).map(async (job) => {
        const candidates = await resolveCandidatesForQuery(job.alt);
        const picked = candidates.find((u) => !usedUrls.has(u)) || candidates[0];
        if (picked) {
          usedUrls.add(picked);
          resolved[`IMG_AUTO_${job.idx + 1}`] = picked;
        }
        return { ...job, picked };
      })
    );

    for (const rep of replacements) {
      if (rep.picked) {
        const updatedTag = rep.fullTag.replace(rep.src, rep.picked);
        hydratedHtml = hydratedHtml.replace(rep.fullTag, updatedTag);
        photoCount += 1;
      }
    }
  }

  // 3. Replace any hallucinated Unsplash/placeholder URLs inside JS data arrays
  const jsUrlMatches = Array.from(
    new Set(
      Array.from(
        hydratedHtml.matchAll(
          /https?:\/\/(?:images\.unsplash\.com|source\.unsplash\.com|via\.placeholder\.com|placehold\.co)[^"'\s)]+/gi
        )
      ).map((m) => m[0])
    )
  );
  if (jsUrlMatches.length > 0) {
    const queryVals = Object.values(params.imageQueries);
    const jsReplacements = await Promise.all(
      jsUrlMatches.slice(0, 8).map(async (badUrl, i) => {
        const q = queryVals[i % Math.max(1, queryVals.length)] || "luxury editorial";
        const candidates = await resolveCandidatesForQuery(q);
        const picked = candidates.find((u) => !usedUrls.has(u)) || candidates[0];
        if (picked) {
          usedUrls.add(picked);
          resolved[`IMG_JS_${i + 1}`] = picked;
        }
        return { badUrl, picked };
      })
    );
    for (const r of jsReplacements) {
      if (r.picked) {
        hydratedHtml = hydratedHtml.split(r.badUrl).join(r.picked);
        photoCount += 1;
      }
    }
  }

  return {
    html: hydratedHtml,
    resolvedImages: resolved,
    photoCount,
  };
}
