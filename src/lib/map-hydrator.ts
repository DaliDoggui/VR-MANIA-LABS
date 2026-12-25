/**
 * Clean Interactive Maps Hydrator (CARTO Basemaps API Key + Zero-Watermark Fallback)
 *
 * Problem solved:
 * CARTO basemaps (`basemaps.cartocdn.com`) now render an "API KEY REQUIRED — carto.com/basemaps/apikey"
 * watermark on every tile when no API key is attached.
 *
 * How this works:
 * 1) Rewrites ALL `basemaps.cartocdn.com` raster tile URLs in AI-generated HTML to our secure
 *    server-side tile proxy (`{origin}/api/maps/tile/{style}/{z}/{x}/{y}`):
 *    - When `CARTO_API_KEY` is set in `.env.local`, the server serves authentic CARTO Dark Matter /
 *      Voyager / Positron @2x retina tiles without ever exposing the API key in preview HTML.
 *    - When `CARTO_API_KEY` is NOT yet set, the server automatically serves clean, zero-watermark
 *      Esri World Dark Gray / Light Gray / Street / Satellite tiles.
 * 2) Rewrites CARTO MapLibre GL vector style URLs (`basemaps.cartocdn.com/gl/.../style.json`)
 *    either with `?key=CARTO_API_KEY` (when configured) or to OpenFreeMap's zero-key vector styles
 *    (`https://tiles.openfreemap.org/styles/dark|positron|liberty`).
 */

function mapCartoStyleToKey(rawPath: string): string {
  const lower = rawPath.toLowerCase();
  if (lower.includes("dark_nolabels")) return "dark_nolabels";
  if (lower.includes("dark")) return "dark";
  if (lower.includes("light_nolabels") || lower.includes("positron_nolabels")) {
    return "light_nolabels";
  }
  if (lower.includes("light") || lower.includes("positron")) return "light";
  if (lower.includes("voyager_nolabels")) return "voyager_nolabels";
  if (lower.includes("voyager")) return "voyager";
  return "dark";
}

export function hydrateHtmlWithCleanMaps(params: {
  html: string;
  origin: string;
}): {
  html: string;
  upgradedMapsCount: number;
  usingCartoKey: boolean;
} {
  const origin = params.origin.replace(/\/+$/, "");
  const cartoApiKey = process.env.CARTO_API_KEY?.trim() || "";
  let html = params.html;
  let upgradedMapsCount = 0;

  // 1. Replace any relative `/api/maps/tile/...` inside srcDoc HTML with absolute origin so `about:srcdoc` resolves cleanly
  const relativeProxyRegex = /(["'`])\/api\/maps\/tile\/([^"'`]+)\1/gi;
  html = html.replace(relativeProxyRegex, (_m, quote: string, rest: string) => {
    upgradedMapsCount += 1;
    return `${quote}${origin}/api/maps/tile/${rest}${quote}`;
  });

  // 2. Replace ALL Carto raster tile URLs (https://{s}.basemaps.cartocdn.com/.../{z}/{x}/{y}...)
  //    Matches both template URLs (`{s}`, `{z}`, `{x}`, `{y}`, `{r}`) and concrete subdomains (`a.`, `b.`, `c.`, `d.`).
  const cartoRasterRegex =
    /https?:\/\/(?:\{s\}|[a-d])\.basemaps\.cartocdn\.com\/([a-z0-9_/-]+)\/\{z\}\/\{x\}\/\{y\}(?:\{r\}|@2x)?\.png(?:\?[^"'`\s)]*)?/gi;

  html = html.replace(cartoRasterRegex, (_match, stylePath: string) => {
    upgradedMapsCount += 1;
    const styleKey = mapCartoStyleToKey(stylePath);
    return `${origin}/api/maps/tile/${styleKey}/{z}/{x}/{y}`;
  });

  // 3. Replace Carto MapLibre GL vector style URLs (`https://basemaps.cartocdn.com/gl/{style}-gl-style/style.json`)
  const cartoGlRegex =
    /https?:\/\/basemaps\.cartocdn\.com\/gl\/(dark-matter|voyager|positron)(?:-nolabels)?-gl-style\/style\.json(?:\?[^"'`\s)]*)?/gi;

  html = html.replace(cartoGlRegex, (fullMatch, glStyle: string) => {
    upgradedMapsCount += 1;
    if (cartoApiKey) {
      const cleanBase = fullMatch.split("?")[0];
      return `${cleanBase}?key=${encodeURIComponent(cartoApiKey)}`;
    }
    const lower = glStyle.toLowerCase();
    if (lower.includes("dark")) return "https://tiles.openfreemap.org/styles/dark";
    if (lower.includes("positron")) return "https://tiles.openfreemap.org/styles/positron";
    return "https://tiles.openfreemap.org/styles/liberty";
  });

  return {
    html,
    upgradedMapsCount,
    usingCartoKey: Boolean(cartoApiKey),
  };
}
