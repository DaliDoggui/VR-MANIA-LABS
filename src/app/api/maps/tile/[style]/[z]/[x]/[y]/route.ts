import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type MapStyleKey =
  | "dark"
  | "dark_nolabels"
  | "light"
  | "light_nolabels"
  | "voyager"
  | "voyager_nolabels"
  | "satellite";

const CARTO_PATHS: Record<Exclude<MapStyleKey, "satellite">, string> = {
  dark: "dark_all",
  dark_nolabels: "dark_nolabels",
  light: "light_all",
  light_nolabels: "light_nolabels",
  voyager: "rastertiles/voyager",
  voyager_nolabels: "rastertiles/voyager_nolabels",
};

function getEsriFallbackUrl(style: MapStyleKey, z: number, x: number, y: number): string {
  if (style === "satellite") {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  }
  if (style === "dark" || style === "dark_nolabels") {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${z}/${y}/${x}`;
  }
  if (style === "light" || style === "light_nolabels") {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/${z}/${y}/${x}`;
  }
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`;
}

async function fetchTileBinary(url: string): Promise<{ buffer: ArrayBuffer; contentType: string } | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "VRManiaLabs-Maps/1.0 (+https://vrmaniaq8.com)",
        Accept: "image/png,image/jpeg,image/webp,*/*",
      },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "image/png";
    if (!ct.startsWith("image/")) return null;
    const buffer = await res.arrayBuffer();
    if (buffer.byteLength < 100) return null;
    return { buffer, contentType: ct };
  } catch {
    return null;
  }
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ style: string; z: string; x: string; y: string }> }
) {
  const { style: rawStyle, z: rawZ, x: rawX, y: rawY } = await context.params;

  const cleanY = rawY.replace(/\.(png|jpg|jpeg|webp)$/i, "");
  const z = Number.parseInt(rawZ, 10);
  const x = Number.parseInt(rawX, 10);
  const y = Number.parseInt(cleanY, 10);

  if (
    !Number.isFinite(z) ||
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    z < 0 ||
    z > 20 ||
    x < 0 ||
    y < 0
  ) {
    return NextResponse.json({ error: "Invalid tile coordinates" }, { status: 400 });
  }

  const normalizedStyle: MapStyleKey =
    rawStyle === "dark" ||
    rawStyle === "dark_nolabels" ||
    rawStyle === "light" ||
    rawStyle === "light_nolabels" ||
    rawStyle === "voyager" ||
    rawStyle === "voyager_nolabels" ||
    rawStyle === "satellite"
      ? rawStyle
      : "dark";

  const cartoApiKey = process.env.CARTO_API_KEY?.trim();

  // 1) If CARTO_API_KEY is configured in .env.local, serve official CARTO Retina Basemaps server-side (key never exposed!)
  if (cartoApiKey && normalizedStyle !== "satellite") {
    const subdomains = ["a", "b", "c", "d"];
    const sub = subdomains[(x + y) % subdomains.length];
    const cartoPath = CARTO_PATHS[normalizedStyle];
    const cartoUrl = `https://${sub}.basemaps.cartocdn.com/${cartoPath}/${z}/${x}/${y}@2x.png?key=${encodeURIComponent(
      cartoApiKey
    )}`;
    const cartoTile = await fetchTileBinary(cartoUrl);
    if (cartoTile) {
      return new NextResponse(cartoTile.buffer, {
        status: 200,
        headers: {
          "Content-Type": cartoTile.contentType,
          "Cache-Control": "public, max-age=86400, s-maxage=86400",
          "X-VRMania-Map-Source": "carto-authenticated",
        },
      });
    }
  }

  // 2) Zero-key, zero-watermark fallback (Esri World Dark Gray / Light Gray / Street / Imagery)
  const esriTile = await fetchTileBinary(getEsriFallbackUrl(normalizedStyle, z, x, y));
  if (esriTile) {
    return new NextResponse(esriTile.buffer, {
      status: 200,
      headers: {
        "Content-Type": esriTile.contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "X-VRMania-Map-Source": "esri-clean-fallback",
      },
    });
  }

  // 3) Final fallback: OpenStreetMap standard tile
  const osmTile = await fetchTileBinary(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`);
  if (osmTile) {
    return new NextResponse(osmTile.buffer, {
      status: 200,
      headers: {
        "Content-Type": osmTile.contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "X-VRMania-Map-Source": "osm-fallback",
      },
    });
  }

  return new NextResponse(null, { status: 502 });
}
