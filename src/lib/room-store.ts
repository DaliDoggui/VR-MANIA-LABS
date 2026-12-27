import fs from "node:fs";
import path from "node:path";

export type CreativeDirectionId =
  | "premium-sophisticated"
  | "modern-minimal"
  | "bold-unconventional"
  | "immersive-cinematic";

export interface RoomNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface ProjectRoomRecord {
  slug: string;
  brandName: string;
  businessBrief: string;
  productType: string;
  creativeDirection: CreativeDirectionId;
  stageIndex: number; // 0: Business Brief, 1: Initial Concepts, 2: Selected Direction, 3: Technical Consultation, 4: Development Proposal
  primaryColor: string;
  secondaryColor: string;
  estimatedKwd: number;
  timelineWeeks: string;
  features: string[];
  previewHtml: string;
  notes: RoomNote[];
  createdAt: string;
  updatedAt: string;
}

const ROOMS_DIR = path.join(process.cwd(), ".q8-rooms");

function ensureDir() {
  try {
    if (!fs.existsSync(ROOMS_DIR)) {
      fs.mkdirSync(ROOMS_DIR, { recursive: true });
    }
  } catch {
    // read-only serverless fs fallback handled gracefully in memory
  }
}

const memoryRooms = new Map<string, ProjectRoomRecord>();

const ALIA_SAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Alia Restaurant — Kuwait City</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0A0806; color: #FAF6F0; font-family: Georgia, 'Times New Roman', serif; line-height: 1.5; }
  header { display: flex; justify-content: space-between; align-items: center; padding: 28px 64px; border-bottom: 1px solid rgba(240,188,136,0.16); }
  .logo { letter-spacing: 0.24em; font-size: 16px; text-transform: uppercase; color: #93C5FD; }
  nav { display: flex; gap: 32px; font-family: system-ui, sans-serif; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(250,246,240,0.72); }
  .hero { padding: 110px 64px 96px; display: grid; grid-template-columns: 1.2fr 1fr; gap: 56px; align-items: center; max-width: 1320px; margin: 0 auto; }
  .tag { font-family: system-ui, sans-serif; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: #00E5FF; margin-bottom: 20px; }
  h1 { font-size: 62px; line-height: 1.06; font-weight: 400; margin-bottom: 22px; }
  .sub { font-family: system-ui, sans-serif; font-size: 16px; color: rgba(250,246,240,0.72); max-width: 480px; margin-bottom: 36px; }
  .btn { display: inline-block; padding: 15px 34px; border-radius: 999px; background: linear-gradient(95deg, #2563EB, #00E5FF); color: #fff; font-family: system-ui, sans-serif; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; text-decoration: none; }
  .panel { border-radius: 28px; border: 1px solid rgba(117,31,255,0.25); background: linear-gradient(155deg, rgba(46,22,10,0.72), rgba(14,10,8,0.95)); padding: 36px; }
  .menu-row { display: flex; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid rgba(255,255,255,0.08); font-family: system-ui, sans-serif; }
  .menu-row:last-child { border-bottom: 0; }
  .price { color: #93C5FD; font-weight: 600; }
  .section { max-width: 1320px; margin: 0 auto; padding: 72px 64px; border-top: 1px solid rgba(255,255,255,0.08); }
  .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 32px; }
  .card { padding: 28px; border-radius: 22px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.09); font-family: system-ui, sans-serif; }
  .card h3 { font-family: Georgia, serif; font-size: 22px; font-weight: 400; margin-bottom: 10px; color: #93C5FD; }
  .card p { font-size: 14px; color: rgba(250,246,240,0.68); }
  @media (max-width: 820px) {
    header { padding: 20px 24px; }
    nav { display: none; }
    .hero { grid-template-columns: 1fr; padding: 56px 24px; }
    h1 { font-size: 38px; }
    .section { padding: 48px 24px; }
    .grid3 { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
  <header>
    <div class="logo">Alia · Kuwait</div>
    <nav><span>Tasting Menu</span><span>Reservations</span><span>Private Dining</span><span>Direct Order</span></nav>
  </header>
  <section class="hero">
    <div>
      <div class="tag">Contemporary Khaleeji Gastronomy · Salhiya</div>
      <h1>Fire, Saffron &amp; Quiet Hospitality.</h1>
      <p class="sub">An intimate digital flagship pairing direct table reservations, private chef tasting menus, and seamless multi-branch kitchen orchestration.</p>
      <a class="btn" href="#reserve">Reserve a Table</a>
    </div>
    <div class="panel">
      <div class="tag">Evening Tasting Highlights</div>
      <div class="menu-row"><span>Smoked Hammour &amp; Black Lime Glaze</span><span class="price">14.5 KWD</span></div>
      <div class="menu-row"><span>Slow-Braised Lamb Machboos Arancini</span><span class="price">9.25 KWD</span></div>
      <div class="menu-row"><span>Charred Cardamom &amp; Date Mille-Feuille</span><span class="price">6.75 KWD</span></div>
      <div class="menu-row"><span>Single-Origin Kuwaiti Qahwa Service</span><span class="price">4.50 KWD</span></div>
    </div>
  </section>
  <section class="section">
    <div class="tag">Connected Guest &amp; Operations Architecture</div>
    <div class="grid3">
      <div class="card"><h3>01 · Table Concierge</h3><p>Instant bilingual reservations with seating preferences, VIP notes, and automated WhatsApp reminders.</p></div>
      <div class="card"><h3>02 · Direct Ordering</h3><p>Commission-free takeaway &amp; delivery linked straight to your branch kitchen display and live stock.</p></div>
      <div class="card"><h3>03 · Owner Command</h3><p>Real-time table turns, food-cost margins, and repeat guest profiles accessible from your phone.</p></div>
    </div>
  </section>
</body>
</html>`;

export const SAMPLE_ALIA_ROOM: ProjectRoomRecord = {
  slug: "alia-restaurant",
  brandName: "Alia Restaurant",
  businessBrief:
    "Contemporary fine-dining flagship in Kuwait City combining private table reservations, commission-free direct ordering, multi-branch kitchen display integration, and live owner telemetry.",
  productType: "Hospitality Flagship & Ordering System",
  creativeDirection: "premium-sophisticated",
  stageIndex: 2,
  primaryColor: "#2563EB",
  secondaryColor: "#93C5FD",
  estimatedKwd: 2850,
  timelineWeeks: "5 – 6 Weeks",
  features: [
    "Bilingual Arabic / English Editorial Flagship (RTL + LTR)",
    "Live Table Reservations & VIP Guest Profiles",
    "Commission-Free Direct Ordering (KNET & Apple Pay)",
    "Branch POS & Kitchen Display Synchronization",
    "Owner Mobile Revenue & Food-Cost Dashboard",
  ],
  previewHtml: ALIA_SAMPLE_HTML,
  notes: [
    {
      id: "note-1",
      author: "Q8 Tech Design Direction",
      text: "Selected warm obsidian and champagne contrast with restrained editorial spacing to reflect Salhiya flagship positioning.",
      createdAt: "2026-12-27T14:00:00Z",
    },
  ],
  createdAt: "2026-12-27T14:00:00Z",
  updatedAt: "2026-12-27T14:00:00Z",
};

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function buildUniqueSlug(brandName: string): string {
  const base = sanitizeSlug(brandName) || "q8-project";
  const rand = Math.random().toString(36).slice(2, 6);
  return `${base}-${rand}`;
}

export function saveProjectRoom(room: ProjectRoomRecord): ProjectRoomRecord {
  const slug = sanitizeSlug(room.slug) || buildUniqueSlug(room.brandName);
  const record: ProjectRoomRecord = {
    ...room,
    slug,
    updatedAt: new Date().toISOString(),
  };
  memoryRooms.set(slug, record);
  try {
    ensureDir();
    fs.writeFileSync(
      path.join(ROOMS_DIR, `${slug}.json`),
      JSON.stringify(record, null, 2),
      "utf-8"
    );
  } catch {
    // fallback to memory store
  }
  return record;
}

export function getProjectRoom(rawSlug: string): ProjectRoomRecord | null {
  const slug = sanitizeSlug(rawSlug);
  if (!slug) return null;

  const inMem = memoryRooms.get(slug);
  if (inMem) return inMem;

  try {
    const filePath = path.join(ROOMS_DIR, `${slug}.json`);
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8")) as ProjectRoomRecord;
      memoryRooms.set(slug, parsed);
      return parsed;
    }
  } catch {
    // ignore read error
  }

  if (slug === "alia-restaurant") {
    return SAMPLE_ALIA_ROOM;
  }

  return null;
}

export function listProjectRooms(): Omit<ProjectRoomRecord, "previewHtml">[] {
  const found = new Map<string, ProjectRoomRecord>();
  found.set(SAMPLE_ALIA_ROOM.slug, SAMPLE_ALIA_ROOM);

  for (const [k, v] of memoryRooms.entries()) {
    found.set(k, v);
  }

  try {
    ensureDir();
    const files = fs.readdirSync(ROOMS_DIR).filter((f) => f.endsWith(".json"));
    for (const file of files) {
      const parsed = JSON.parse(
        fs.readFileSync(path.join(ROOMS_DIR, file), "utf-8")
      ) as ProjectRoomRecord;
      if (parsed?.slug) found.set(parsed.slug, parsed);
    }
  } catch {
    // noop
  }

  return Array.from(found.values())
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 20)
    .map(({ previewHtml: _omit, ...rest }) => rest);
}
