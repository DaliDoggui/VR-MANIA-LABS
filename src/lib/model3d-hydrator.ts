/**
 * Real Live 3D Model Hydrator powered by Sketchfab Public Search API ($0 Free, No Key Required)
 * Searches millions of real high-poly 3D models (BMW E30, Lamborghini Revuelto, iPhone 16 Pro,
 * Rolex/Watches, Modern Villas, VR Headsets, Espresso Machines, Sneakers, etc.) and embeds
 * clean, dark-themed, interactive 360° Sketchfab 3D viewers with built-in 3D Inspector tools.
 */

export interface Resolved3DModel {
  token: string;
  query: string;
  uid: string;
  name: string;
  faceCount: number;
  embedUrl: string;
}

const sketchfabCache = new Map<string, Resolved3DModel>();

function clean3DQuery(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9\s\-]/g, " ")
    .replace(/\b(3d|model|digital|twin|interactive|viewer|inspector|showroom|high|poly|pbr|glb|render|website)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function searchSketchfab3DModel(
  rawQuery: string,
  token: string
): Promise<Resolved3DModel | null> {
  const cleaned = clean3DQuery(rawQuery) || rawQuery.trim();
  const cacheKey = cleaned.toLowerCase();
  const cached = sketchfabCache.get(cacheKey);
  if (cached) return { ...cached, token };

  const attemptQueries = [
    cleaned,
    cleaned.split(/\s+/).slice(0, 2).join(" "),
  ].filter((q, idx, arr) => q.length >= 2 && arr.indexOf(q) === idx);

  for (const q of attemptQueries) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://api.sketchfab.com/v3/search?type=models&q=${encodeURIComponent(
          q
        )}&count=10`,
        {
          signal: controller.signal,
          headers: { "User-Agent": "VRManiaLabs/1.0" },
        }
      );
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json();
      const words = q
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 2);

      const candidates = (data.results || [])
        .filter(
          (m: {
            uid?: string;
            isEmbeddable?: boolean;
            isAgeRestricted?: boolean;
            faceCount?: number;
            name?: string;
          }) =>
            Boolean(m.uid) &&
            m.isEmbeddable !== false &&
            !m.isAgeRestricted &&
            (m.faceCount || 0) >= 2500
        )
        .map(
          (m: {
            uid: string;
            name: string;
            faceCount?: number;
            likeCount?: number;
            tags?: { name: string }[];
          }) => {
            const hay = `${m.name} ${(m.tags || [])
              .map((t) => t.name)
              .join(" ")}`.toLowerCase();
            const exactTitleHits = words.filter((w) =>
              m.name.toLowerCase().includes(w)
            ).length;
            const totalHits = words.filter((w) => hay.includes(w)).length;
            const polyBonus = (m.faceCount || 0) >= 15000 ? 25 : 0;
            const likeBonus = Math.min(35, (m.likeCount || 0) / 15);
            return {
              m,
              score: exactTitleHits * 140 + totalHits * 60 + polyBonus + likeBonus,
            };
          }
        )
        .sort((a: { score: number }, b: { score: number }) => b.score - a.score);

      const best = candidates[0]?.m;
      if (best?.uid) {
        const resolved: Resolved3DModel = {
          token,
          query: q,
          uid: best.uid,
          name: best.name || q,
          faceCount: best.faceCount || 0,
          embedUrl: `https://sketchfab.com/models/${best.uid}/embed?autospin=0.25&autostart=1&preload=1&ui_theme=dark&ui_infos=0&ui_watermark=0&ui_watermark_link=0&ui_hint=2&ui_ar=0&ui_help=0&ui_settings=1&ui_inspector=1&ui_vr=0&ui_annotations=1&dnt=1`,
        };
        sketchfabCache.set(cacheKey, resolved);
        return resolved;
      }
    } catch {
      // try shorter query
    }
  }

  return null;
}

function escapeAttr(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildSketchfabStageHtml(model: Resolved3DModel, titleOverride?: string): string {
  const displayTitle = escapeAttr(titleOverride || model.name);
  const facesLabel =
    model.faceCount >= 1000
      ? `${Math.round(model.faceCount / 1000)}K POLYS`
      : "HD 3D";

  return `<div style="position:relative;width:100%;height:100%;min-height:420px;border-radius:18px;overflow:hidden;background:#07090f;border:1px solid rgba(255,255,255,0.12);">
  <iframe
    title="${displayTitle}"
    src="${model.embedUrl}"
    frameborder="0"
    allowfullscreen
    allow="autoplay; fullscreen; xr-spatial-tracking; accelerometer; gyroscope"
    style="width:100%;height:100%;min-height:420px;border:0;display:block;"
  ></iframe>
  <div style="position:absolute;top:10px;left:10px;pointer-events:none;background:rgba(8,10,18,0.82);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.15);color:#f8fafc;padding:5px 11px;border-radius:999px;font:600 10.5px/1 'JetBrains Mono',ui-monospace,monospace;">
    ✦ LIVE 3D · ${displayTitle} · ${facesLabel}
  </div>
</div>`;
}

/**
 * Finds all `[data-vrm-3d="..."]` containers in generated HTML, resolves the EXACT real 3D model
 * via Sketchfab's live search API (e.g. actual BMW M3 E30, actual Porsche 911, actual iPhone 16,
 * actual Luxury Villa), and injects the interactive 360° 3D viewer directly into the container!
 */
export async function hydrateHtmlWithReal3DModels(params: {
  html: string;
  model3dQueries: Record<string, string>;
  fallbackSubject: string;
}): Promise<{
  html: string;
  resolvedModels: Resolved3DModel[];
}> {
  // Match <div ... data-vrm-3d="VALUE" ...>...</div> (empty or with brief placeholder text)
  const tagRegex = /<div\b([^>]*\bdata-vrm-3d=["']([^"']+)["'][^>]*)>[\s\S]*?<\/div>/gi;
  const matches = Array.from(params.html.matchAll(tagRegex));
  if (matches.length === 0) {
    return { html: params.html, resolvedModels: [] };
  }

  const jobs = matches.slice(0, 3).map((m, idx) => {
    const fullMatch = m[0];
    const attrs = m[1];
    const tokenOrQuery = m[2].trim();
    const titleMatch = attrs.match(/\bdata-title=["']([^"']+)["']/i);
    const title = titleMatch?.[1]?.trim();

    // Determine exact search query: look up in model3dQueries first, then title, then attribute value, then fallbackSubject
    const mappedQuery =
      params.model3dQueries[tokenOrQuery] ||
      params.model3dQueries[tokenOrQuery.toUpperCase()] ||
      params.model3dQueries[`MODEL_3D_${idx + 1}`] ||
      title ||
      (tokenOrQuery.startsWith("MODEL_3D") ? params.fallbackSubject : tokenOrQuery) ||
      params.fallbackSubject;

    return { fullMatch, attrs, tokenOrQuery, title, query: mappedQuery };
  });

  const resolvedList = await Promise.all(
    jobs.map((j) => searchSketchfab3DModel(j.query, j.tokenOrQuery))
  );

  let nextHtml = params.html;
  const resolvedModels: Resolved3DModel[] = [];

  jobs.forEach((job, i) => {
    const found = resolvedList[i];
    if (found) {
      resolvedModels.push(found);
      // Preserve wrapper sizing/classes by stripping data-vrm-3d so fallback runtime doesn't overwrite Sketchfab
      const cleanAttrs = job.attrs.replace(/\bdata-vrm-3d=["'][^"']*["']/i, 'data-vrm-3d-hydrated="sketchfab"');
      const replacement = `<div${cleanAttrs}>${buildSketchfabStageHtml(found, job.title)}</div>`;
      nextHtml = nextHtml.replace(job.fullMatch, replacement);
    }
  });

  return { html: nextHtml, resolvedModels };
}
