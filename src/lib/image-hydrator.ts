/**
 * Real-time HD Photography Hydrator ($0 Free — Multi-Source + Verified + Cached)
 * Resolves {{IMG_HERO}}, {{IMG_1}}..{{IMG_6}} tokens into real, verified 1024px/800px
 * online photographs tailored to the LLM's exact visual queries.
 */

const queryCache = new Map<string, string[]>();

function cleanTagQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s,]/g, " ")
    .replace(/\b(photo|photography|picture|image|editorial|luxury|cinematic|ultra|hd|8k|4k|dark|moody|shot|aesthetic|studio|view|modern)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function verifyFlickrHighRes(mediumUrl: string): Promise<string> {
  // Flickr feed gives _m.jpg (240px). Upgrade to _b.jpg (1024px) if available, else _z.jpg (640px)
  const big = mediumUrl.replace(/_m\.(jpe?g|png)$/i, "_b.$1");
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 1600);
    const res = await fetch(big, { method: "HEAD", signal: controller.signal });
    clearTimeout(t);
    if (res.ok) return big;
  } catch {
    // fallback to _z
  }
  return mediumUrl.replace(/_m\.(jpe?g|png)$/i, "_z.$1");
}

async function searchPexels(query: string): Promise<string[]> {
  const key = process.env.PEXELS_API_KEY?.trim();
  if (!key) return [];
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 2800);
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=8&orientation=landscape`,
      {
        signal: controller.signal,
        headers: { Authorization: key },
      }
    );
    clearTimeout(t);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.photos || [])
      .map((p: { src?: { large2x?: string; large?: string } }) => p.src?.large2x || p.src?.large)
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function searchFlickrFeed(tags: string): Promise<string[]> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3200);
    const res = await fetch(
      `https://www.flickr.com/services/feeds/photos_public.gne?format=json&nojsoncallback=1&tagmode=all&tags=${encodeURIComponent(
        tags
      )}`,
      {
        signal: controller.signal,
        headers: { "User-Agent": "VRManiaLabs/1.0" },
      }
    );
    clearTimeout(t);
    if (!res.ok) return [];
    const raw = await res.text();
    const parsed = JSON.parse(raw.replace(/\\'/g, "'"));
    const mediums: string[] = (parsed.items || [])
      .map((item: { media?: { m?: string } }) => item.media?.m)
      .filter((u: unknown): u is string => typeof u === "string" && u.startsWith("https://"));

    if (mediums.length === 0) return [];
    // Verify top 5 candidates in parallel for fast 1024px upgrades
    const upgraded = await Promise.all(mediums.slice(0, 5).map(verifyFlickrHighRes));
    return upgraded;
  } catch {
    return [];
  }
}

async function searchOpenverse(query: string): Promise<string[]> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 2800);
    const res = await fetch(
      `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=6&mature=false`,
      {
        signal: controller.signal,
        headers: { "User-Agent": "VRManiaLabs/1.0" },
      }
    );
    clearTimeout(t);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || [])
      .filter(
        (x: { url?: string; width?: number }) =>
          typeof x.url === "string" &&
          x.url.startsWith("https://") &&
          /\.(jpe?g|png|webp)(\?|$)/i.test(x.url) &&
          (x.width || 800) >= 600
      )
      .map((x: { url: string }) => x.url);
  } catch {
    return [];
  }
}

async function resolveCandidatesForQuery(rawQuery: string): Promise<string[]> {
  const cleaned = cleanTagQuery(rawQuery) || rawQuery.trim().toLowerCase();
  const words = cleaned.split(/[\s,]+/).filter((w) => w.length >= 2);
  const primaryKey = words.slice(0, 2).join(",") || "architecture";

  const cached = queryCache.get(primaryKey);
  if (cached && cached.length > 0) return cached;

  // 1. Optional Pexels Studio Photography
  let urls = await searchPexels(words.slice(0, 3).join(" ") || rawQuery);

  // 2. Free Flickr HD Public Feed (2-tag exact match -> 1-tag broad match)
  if (urls.length === 0) {
    urls = await searchFlickrFeed(primaryKey);
  }
  if (urls.length === 0 && words.length > 1) {
    urls = await searchFlickrFeed(words[0]);
  }
  if (urls.length === 0 && words.length > 1) {
    urls = await searchFlickrFeed(words[1]);
  }

  // 3. Free Openverse CC Fallback
  if (urls.length === 0) {
    urls = await searchOpenverse(words.slice(0, 2).join(" ") || "modern design");
  }

  // 4. Ultimate aesthetic architecture fallback so no slot is ever blank
  if (urls.length === 0) {
    urls = await searchFlickrFeed("architecture");
  }

  if (urls.length > 0) {
    queryCache.set(primaryKey, urls);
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

  // 1. Find all {{IMG_...}} placeholders actually present in the HTML (case-insensitive)
  const htmlTokens = Array.from(
    new Set(
      Array.from(params.html.matchAll(/\{\{\s*(IMG_[A-Z0-9_]+)\s*\}\}/gi)).map((m) =>
        m[1].toUpperCase()
      )
    )
  );

  const keysToFetch = htmlTokens.filter((k) => !resolved[k]);

  // Fetch all missing token photos in parallel
  await Promise.all(
    keysToFetch.map(async (token) => {
      const query = params.imageQueries[token] || token.replace(/^IMG_/, "").toLowerCase();
      const candidates = await resolveCandidatesForQuery(query);
      const picked = candidates.find((u) => !usedUrls.has(u)) || candidates[0];
      if (picked) {
        resolved[token] = picked;
        usedUrls.add(picked);
      }
    })
  );

  let hydratedHtml = params.html;
  let photoCount = 0;

  for (const token of htmlTokens) {
    const url = resolved[token];
    if (url) {
      hydratedHtml = hydratedHtml.replace(
        new RegExp(`\\{\\{\\s*${token}\\s*\\}\\}`, "gi"),
        url
      );
      photoCount += 1;
    }
  }

  // 2. Universal fallback: if the LLM wrote direct <img src="..."> URLs (e.g. hallucinated unsplash/placeholder/relative paths)
  // instead of {{IMG_...}} tokens, automatically replace unverified src URLs with real verified HD photography using their alt text!
  const imgMatches = Array.from(
    hydratedHtml.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)
  );

  const fallbackJobs: { fullTag: string; src: string; alt: string; idx: number }[] = [];
  imgMatches.forEach((m, idx) => {
    const fullTag = m[0];
    const src = m[1];
    // Skip already verified live.staticflickr.com / images.pexels.com / data:image URIs
    if (
      src.startsWith("data:image/") ||
      src.includes("live.staticflickr.com") ||
      src.includes("images.pexels.com")
    ) {
      return;
    }
    const altMatch = fullTag.match(/\balt=["']([^"']*)["']/i);
    const alt = altMatch?.[1]?.trim() || Object.values(params.imageQueries)[idx] || "luxury modern";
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

  // 3. Also replace any unverified/hallucinated Unsplash or placeholder URLs inside JS data arrays
  const jsUrlMatches = Array.from(
    new Set(
      Array.from(
        hydratedHtml.matchAll(/https?:\/\/(?:images\.unsplash\.com|source\.unsplash\.com|via\.placeholder\.com|placehold\.co)[^"'\s)]+/gi)
      ).map((m) => m[0])
    )
  );
  if (jsUrlMatches.length > 0) {
    const queryVals = Object.values(params.imageQueries);
    const jsReplacements = await Promise.all(
      jsUrlMatches.slice(0, 8).map(async (badUrl, i) => {
        const q = queryVals[i % Math.max(1, queryVals.length)] || "luxury modern";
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
