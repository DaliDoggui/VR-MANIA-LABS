/**
 * High-Accuracy HD Photography Hydrator ($0 Free — Exact-Subject First + Cached)
 * Priority:
 *  1) Optional Pexels Studio API (if PEXELS_API_KEY is configured)
 *  2) Wikipedia Exact-Subject 1280px HD PageImages (dead-accurate for specific cars,
 *     dishes, watches, landmarks, products, tech, architecture — zero random noise!)
 *  3) Openverse Creative Commons HD search (wide landscape, high relevance)
 *  4) Flickr Public HD Feed (last-resort fallback)
 */

const queryCache = new Map<string, string[]>();

function normalizeQuery(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9\s\-&]/g, " ")
    .replace(
      /\b(photo|photography|picture|image|editorial|cinematic|ultra|hd|8k|4k|shot|aesthetic|studio|view|render|3d)\b/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
}

function isGoodPhotoUrl(url: string): boolean {
  if (!url || !url.startsWith("https://")) return false;
  if (!/\.(jpe?g|png|webp)(\?|$)/i.test(url)) return false;
  // Filter out logos, flags, diagrams, maps, icons, coats of arms
  if (
    /(logo|icon|flag|map|diagram|chart|coat_of_arms|emblem|symbol|signature|stub|placeholder|portrait_of|wiki|commons-logo)/i.test(
      url
    )
  ) {
    return false;
  }
  return true;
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

async function searchWikipediaExact(query: string): Promise<string[]> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3200);
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(
        query
      )}&gsrlimit=6&prop=pageimages&piprop=thumbnail|original&pithumbsize=1280`,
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
      const chosen = thumb && w >= 420 ? thumb : orig;
      if (chosen && isGoodPhotoUrl(chosen)) {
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
          isGoodPhotoUrl(x.url) &&
          (x.width || 800) >= 600
      )
      .map((x: { url: string }) => x.url);
  } catch {
    return [];
  }
}

async function searchFlickrFeed(tags: string): Promise<string[]> {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 2800);
    const res = await fetch(
      `https://www.flickr.com/services/feeds/photos_public.gne?format=json&nojsoncallback=1&tagmode=all&tags=${encodeURIComponent(
        tags
      )}`,
      { signal: controller.signal, headers: { "User-Agent": "VRManiaLabs/1.0" } }
    );
    clearTimeout(t);
    if (!res.ok) return [];
    const raw = await res.text();
    const parsed = JSON.parse(raw.replace(/\\'/g, "'"));
    return (parsed.items || [])
      .map((item: { media?: { m?: string } }) =>
        item.media?.m?.replace(/_m\.(jpe?g|png)$/i, "_z.$1")
      )
      .filter((u: unknown): u is string => typeof u === "string" && isGoodPhotoUrl(u))
      .slice(0, 5);
  } catch {
    return [];
  }
}

async function resolveCandidatesForQuery(rawQuery: string): Promise<string[]> {
  const cleaned = normalizeQuery(rawQuery) || rawQuery.trim();
  const cacheKey = cleaned.toLowerCase();

  const cached = queryCache.get(cacheKey);
  if (cached && cached.length > 0) return cached;

  // 1. Pexels Studio (if key set)
  let urls = await searchPexels(cleaned);

  // 2. Wikipedia Exact-Subject 1280px HD Photography (ultra-accurate for specific models/products/topics!)
  if (urls.length === 0) {
    urls = await searchWikipediaExact(cleaned);
  }

  // Try shorter 2-word exact Wikipedia query if full phrase missed
  const words = cleaned.split(/\s+/).filter((w) => w.length >= 2);
  if (urls.length === 0 && words.length > 2) {
    urls = await searchWikipediaExact(words.slice(0, 2).join(" "));
  }

  // 3. Openverse Creative Commons HD
  if (urls.length === 0) {
    urls = await searchOpenverse(words.slice(0, 2).join(" ") || cleaned);
  }

  // 4. Flickr Public HD Feed fallback
  if (urls.length === 0) {
    urls = await searchFlickrFeed(words.slice(0, 2).join(",") || "architecture");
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

  await Promise.all(
    keysToFetch.map(async (token) => {
      const query =
        params.imageQueries[token] || token.replace(/^IMG_/, "").replace(/_/g, " ");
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

  // 2. Replace any hallucinated/unverified <img src="..."> using its exact alt text
  const imgMatches = Array.from(
    hydratedHtml.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)
  );
  const fallbackJobs: { fullTag: string; src: string; alt: string; idx: number }[] = [];
  imgMatches.forEach((m, idx) => {
    const fullTag = m[0];
    const src = m[1];
    if (
      src.startsWith("data:image/") ||
      src.includes("wikimedia.org") ||
      src.includes("live.staticflickr.com") ||
      src.includes("images.pexels.com")
    ) {
      return;
    }
    const altMatch = fullTag.match(/\balt=["']([^"']*)["']/i);
    const alt =
      altMatch?.[1]?.trim() || Object.values(params.imageQueries)[idx] || "luxury modern";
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
