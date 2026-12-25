import type { OnlineInspirationRef } from "@/types/forge";
import type { ThemeMode } from "@/types/platform";
import { auditGeneratedHtmlJs } from "@/lib/code-verifier";
import {
  THREE_CDN_HEAD_TAG,
  THREE_STUDIO_RUNTIME_SNIPPET,
} from "@/lib/three-studio-runtime";

export type LlmProviderName =
  | "gemini-3.5-flash"
  | "groq-llama-3.3-70b"
  | "openrouter"
  | "openai-gpt-4o-mini"
  | "none";

export type ProductAppType =
  | "auto"
  | "website"
  | "saas"
  | "mobile-app"
  | "ecommerce"
  | "pos-system";

export interface LlmSiteOutput {
  provider: LlmProviderName;
  productType: Exclude<ProductAppType, "auto">;
  brandName: string;
  assistantReply: string;
  primaryColor: string;
  secondaryColor: string;
  theme: ThemeMode;
  language: "en" | "ar";
  headline: string;
  subheadline: string;
  sections: string[];
  imageQueries: Record<string, string>;
  model3dQueries: Record<string, string>;
  selfHealed?: boolean;
  fileSteps: {
    path: string;
    action: "CREATE" | "UPDATE" | "INSPECT";
    summary: string;
    lines: number;
  }[];
  html: string;
}

export function detectActiveLlmProvider(): LlmProviderName {
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini-3.5-flash";
  if (process.env.GROQ_API_KEY?.trim()) return "groq-llama-3.3-70b";
  if (process.env.OPENROUTER_API_KEY?.trim()) return "openrouter";
  if (process.env.OPENAI_API_KEY?.trim()) return "openai-gpt-4o-mini";
  return "none";
}

export function detectProductType(
  prompt: string,
  requested?: ProductAppType
): Exclude<ProductAppType, "auto"> {
  if (requested && requested !== "auto") return requested;
  const p = prompt.toLowerCase();
  if (/(pos\b|cashier|register|kds|kitchen display|كاشير|نقطة بيع|نقاط البيع)/i.test(p)) {
    return "pos-system";
  }
  if (/(mobile app|ios|android|phone app|flutter|react native|تطبيق موبايل|تطبيق جوال|تطبيق هاتف|ابليكيشن)/i.test(p)) {
    return "mobile-app";
  }
  if (/(saas|dashboard|crm|erp|admin panel|analytics platform|workspace|kanban|portal|لوحة تحكم|نظام إدارة|منصة سحابية)/i.test(p)) {
    return "saas";
  }
  if (/(e-?commerce|online store|shop|boutique|storefront|checkout|cart|متجر|تسوق)/i.test(p)) {
    return "ecommerce";
  }
  return "website";
}

/**
 * Injects:
 * 1) Premium Google Fonts + 60 FPS motion & 100% responsive safety CSS
 * 2) Bulletproof Sandbox Navigation & Form Guard (NEVER lets clicking any <a> or <form> break/reload the iframe!)
 * 3) Inspect-Only anti-theft shield (blocks contextmenu, selection, Ctrl+S/U/C)
 */
export function injectInspectOnlyShield(rawHtml: string, version: number): string {
  const headInject = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; max-width: 100%; overflow-x: hidden; }
  html, body {
    margin: 0;
    max-width: 100%;
    overflow-x: hidden;
    -webkit-user-select: none !important;
    user-select: none !important;
  }
  img, svg, video, canvas { max-width: 100%; }
  @media (max-width: 720px) {
    .vrm-stack-sm { grid-template-columns: 1fr !important; flex-direction: column !important; }
  }
  @keyframes vrmFloat { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(0,-12px,0) scale(1.03); } }
  @keyframes vrmMarquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  @keyframes vrmPulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.55; transform: scale(1.16); } }
  .vrm-grain {
    position: fixed; inset: 0; pointer-events: none; z-index: 9998; opacity: 0.028;
    background-image: radial-gradient(rgba(255,255,255,0.8) 0.5px, transparent 0.5px);
    background-size: 4px 4px;
  }
  .vrm-marquee-track { display: flex; width: max-content; animation: vrmMarquee 26s linear infinite; }
  .vrm-marquee-track:hover { animation-play-state: paused; }
  .vrm-tilt { transition: transform 0.25s cubic-bezier(.22,1,.36,1), border-color 0.25s ease, box-shadow 0.25s ease; transform-style: preserve-3d; }
  .vrm-reveal { opacity: 1; transform: none; }
  .vrm-toast-guard {
    position: fixed; bottom: 44px; left: 50%; transform: translateX(-50%) translateY(10px);
    z-index: 2147483646; opacity: 0; pointer-events: none;
    background: rgba(15,23,42,0.92); color: #f8fafc;
    border: 1px solid rgba(0,229,255,0.35); backdrop-filter: blur(12px);
    padding: 8px 16px; border-radius: 999px; font: 600 12px/1.2 "Plus Jakarta Sans", system-ui, sans-serif;
    transition: opacity 0.2s ease, transform 0.2s ease;
  }
  .vrm-toast-guard.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .vrm-inspect-pill {
    position: fixed; bottom: 10px; right: 12px; z-index: 2147483647;
    background: rgba(8,10,18,0.82); color: #94a3b8;
    border: 1px solid rgba(255,255,255,0.14); backdrop-filter: blur(12px);
    padding: 5px 10px; border-radius: 999px; font: 600 9.5px/1 "JetBrains Mono", ui-monospace, monospace;
    letter-spacing: 0.08em; pointer-events: none;
  }
</style>`;

  const bodyInject = `<div class="vrm-grain" aria-hidden="true"></div>
<div id="vrmGuardToast" class="vrm-toast-guard"></div>
<div class="vrm-inspect-pill">VR MANIA AI · v${version} · INSPECT ONLY</div>
<script>
(function(){
  function showGuardToast(msg) {
    var t = document.getElementById("vrmGuardToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__vrmGt);
    window.__vrmGt = setTimeout(function(){ t.classList.remove("show"); }, 2200);
  }

  // CRITICAL: Bulletproof Navigation Guard — stops ANY <a> from ever navigating or breaking the srcDoc iframe!
  document.addEventListener("click", function(e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a) return;
    var href = (a.getAttribute("href") || "").trim();
    if (!href || href === "#" || href.startsWith("javascript:")) {
      e.preventDefault();
      return;
    }
    if (href.startsWith("#")) {
      e.preventDefault();
      var target = document.getElementById(href.slice(1));
      if (target && target.scrollIntoView) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    // External or root-relative URLs would load the parent host inside the iframe — block cleanly!
    e.preventDefault();
    var lbl = (a.textContent || "").trim().slice(0, 32);
    if (lbl) showGuardToast(lbl + " — interactive preview");
  }, true);

  // Prevent ANY <form> submission from reloading or blanking the iframe
  document.addEventListener("submit", function(e) {
    e.preventDefault();
    showGuardToast("Submitted in live interactive preview ✓");
  }, true);

  document.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  document.addEventListener("keydown", function(e){
    if ((e.ctrlKey || e.metaKey) && ["s","u","p","c"].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  });

  document.querySelectorAll("img").forEach(function(im){
    im.addEventListener("error", function(){
      var fb = im.getAttribute("data-vrm-fb");
      if (fb && im.src !== fb) {
        im.removeAttribute("data-vrm-fb");
        im.src = fb;
      } else {
        im.style.opacity = "0";
      }
    });
  });

  document.querySelectorAll(".vrm-tilt").forEach(function(card){
    card.addEventListener("mousemove", function(e){
      var r = card.getBoundingClientRect();
      var rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
      var ry = ((e.clientX - r.left) / r.width - 0.5) * 5;
      card.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-3px)";
    });
    card.addEventListener("mouseleave", function(){ card.style.transform = ""; });
  });
})();
</script>`;

  const uses3D = /\bdata-vrm-3d=["']|VRMania3D|<model-viewer\b/i.test(rawHtml);
  const alreadyHasModelViewer = /model-viewer\.min\.js/i.test(rawHtml);
  const fullHeadInject =
    uses3D && !alreadyHasModelViewer
      ? `${THREE_CDN_HEAD_TAG}\n${headInject}`
      : headInject;
  const fullBodyInject = uses3D
    ? `${THREE_STUDIO_RUNTIME_SNIPPET}\n${bodyInject}`
    : bodyInject;

  let html = rawHtml
    .trim()
    .replace(/^```html?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // Safety: close any unclosed <script> tag if the model cut off mid-script so injected runtimes NEVER hit SyntaxError
  const openScripts = (html.match(/<script\b[^>]*>/gi) || []).length;
  const closeScripts = (html.match(/<\/script>/gi) || []).length;
  if (openScripts > closeScripts) {
    html += "\n</script>";
  }

  if (!/<html[\s>]/i.test(html)) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${fullHeadInject}</head><body>${html}${fullBodyInject}</body></html>`;
  }

  // Use lastIndexOf (NEVER .replace) so string literals inside JS can never be corrupted
  const headCloseIdx = html.toLowerCase().lastIndexOf("</head>");
  if (headCloseIdx !== -1) {
    html =
      html.slice(0, headCloseIdx) +
      `${fullHeadInject}\n` +
      html.slice(headCloseIdx);
  } else {
    html = `${fullHeadInject}\n${html}`;
  }

  const bodyCloseIdx = html.toLowerCase().lastIndexOf("</body>");
  if (bodyCloseIdx !== -1) {
    html =
      html.slice(0, bodyCloseIdx) +
      `${fullBodyInject}\n` +
      html.slice(bodyCloseIdx);
  } else {
    html = `${html}\n${fullBodyInject}`;
  }

  return html;
}

function getArchitectureBlueprint(productType: Exclude<ProductAppType, "auto">): string {
  if (productType === "saas") {
    return `PRODUCT ARCHITECTURE: FULL INTERACTIVE SAAS WEB APPLICATION (NOT a marketing landing page!)
- Build an authentic Linear / Stripe / Vercel-grade SaaS App Shell:
  1. Responsive App Layout: Left collapsible navigation sidebar (220px on desktop, top bar + bottom nav on mobile <760px) with 4 REAL CLICKABLE VIEWS:
     - "Overview" (live KPI metric cards with deltas, custom crisp inline SVG area/bar chart, recent activity feed, quick action bar)
     - "Records / Workspace" (live search input, status filter pills, full interactive data table or Kanban board, clickable rows that open a detail slide-over drawer)
     - "Analytics" (interactive timeframe switcher 7D/30D/90D that ACTUALLY updates KPI numbers & SVG chart bars live in JS!)
     - "Settings" (working dark/compact toggles, team member invites, API key preview)
  2. Working "+ Create New" Modal that genuinely adds a new live item into the table/board and updates KPI counters immediately!
  3. Include 2-3 clean avatar/cover photography tokens ({{IMG_1}}, {{IMG_2}}) if appropriate.
  4. 100% responsive from 390px mobile to 1440px desktop (sidebar collapses cleanly on <760px with a hamburger toggle or bottom tabs!).`;
  }

  if (productType === "mobile-app") {
    return `PRODUCT ARCHITECTURE: NATIVE-FEEL MOBILE APPLICATION (iOS / Android Interactive App!)
- Build an authentic, app-store-ready Mobile App UI (NOT a desktop website!):
  1. Compact Sticky App Top Bar (app logo/name, live location/status pill, notification bell badge, profile avatar {{IMG_HERO}}).
  2. 4 REAL CLICKABLE BOTTOM TAB BAR SCREENS (fixed bottom navigation bar, height 64px, crisp SVG icons + active pill):
     - Tab 1 "Home": Greeting + search bar + horizontal swipeable featured cards with HD photos ({{IMG_1}}, {{IMG_2}}) + quick category icons + popular list.
     - Tab 2 "Explore / Catalog": Interactive category pill filters + full photo cards ({{IMG_3}}, {{IMG_4}}) with instant "Add / Book +" action updating badge counter live!
     - Tab 3 "Orders / Activity": Live active cart/bookings list with +/- quantity controls, dynamic total price calculator, and instant "Confirm Order / Booking" button with animated success receipt!
     - Tab 4 "Profile": Member VIP card, loyalty points progress bar, saved addresses/preferences toggles.
  3. Smooth bottom-sheet modal when tapping any card for full item details.
  4. Designed mobile-first (looks razor-sharp at 390px AND centered cleanly up to desktop).`;
  }

  if (productType === "pos-system") {
    return `PRODUCT ARCHITECTURE: TOUCHSCREEN CLOUD POS & OPERATIONS TERMINAL (Square / Toast / G Café Grade!)
- Build a REAL Working Interactive POS Register & Kitchen/Operations App:
  1. Top POS Status Bar: Brand name, branch selector pill, shift status (Live green dot), and a 2-tab mode switcher:
     - Mode 1 "POS Register": Left 65% touchscreen catalog with category filter pills + photo product tiles ({{IMG_1}}..{{IMG_4}}, big tap targets, prices); Right 35% LIVE ORDER TICKET (tap any tile to add to ticket, +/- quantity buttons, Remove, Discount 10% toggle, automatic Subtotal + Tax + Total math, Dine-in / Takeaway / Delivery toggle, and big "Charge / Pay Now" button!).
     - Mode 2 "Kitchen / Live Queue": Every order charged in POS Register IMMEDIATELY appears here as a live ticket card with status button ("Preparing" → "Ready" → "Completed")!
  2. Payment Modal on "Charge": Choose Cash / KNET / Apple Pay → prints animated digital receipt & pushes order to Kitchen Queue!
  3. 100% responsive (stacks cleanly on mobile/tablet with floating Cart toggle button on <820px!).`;
  }

  return `PRODUCT ARCHITECTURE: AWWWARDS 2026 FLAGSHIP ${
    productType === "ecommerce" ? "E-COMMERCE STOREFRONT" : "INTERACTIVE WEBSITE"
  }
- Build a 100% complete, photo-rich, non-generic 2026 flagship experience:
  1. Floating Translucent Glass Pill Navbar (sticky top: 12px, centered max-width 1140px, border-radius 999px, backdrop-filter: blur(20px), anchor links using #section-ids ONLY, glowing CTA button — collapses neatly on mobile!).
  2. Cinematic Asymmetric Hero with oversized mixed 'Syne' + 'Instrument Serif' italic headline, atmospheric mesh glow, dual CTA buttons, AND a dramatic framed {{IMG_HERO}} showcase card with floating live glass KPI badges.
  3. Infinite Marquee Ticker (.vrm-marquee-track) of highlights/brands.
  4. Asymmetric 12-Col Bento Showcase Grid (collapses to 1-col on <760px!):
     - Interactive PILL FILTER TABS + live price slider or search input (NEVER ugly <select> dropdowns!).
     - 4 to 6 rich cards with class="vrm-tilt", full-bleed 200px REAL HD PHOTOGRAPHY ({{IMG_1}}..{{IMG_4}}) with hover zoom, gradient scrim, floating glass spec pills, price, and tactile action button.
  5. Editorial Split Story Section ({{IMG_5}} framed photo + 3 numbered value pillars) + 3 Glass Customer Review Cards + Full-Bleed CTA Banner + Multi-Column Footer.
  6. Working Interactive Slide-Over Glass Drawer / Modal (${
    productType === "ecommerce"
      ? "working Shopping Cart with live +/- quantities, subtotal, promo code, and KNET/Apple Pay demo checkout"
      : "interactive Configurator / Booking Modal with live duration/quantity slider recalculating price dynamically + instant confirmation receipt"
  }).`;
}

function buildSystemPrompt(
  isFollowUp: boolean,
  productType: Exclude<ProductAppType, "auto">
): string {
  return `You are an Awwwards Site-of-the-Day Creative Director & Principal Full-Stack UI Engineer at VR Mania Labs.
Your mission is to ${
    isFollowUp
      ? "precisely UPGRADE and EDIT the existing interactive single-file HTML5+CSS+JS application according to the user's follow-up instruction while keeping all interactive flows 100% working and responsive."
      : "DESIGN AND CODE a 100% COMPLETE, 100% RESPONSIVE, 100% INTERACTIVE single-file HTML5+CSS+JS product tailored strictly to the user's exact prompt."
  }

${getArchitectureBlueprint(productType)}

CRITICAL ENGINEERING, 3D & UI/UX RULES (NEVER VIOLATE):
1. LASER ACCURACY TO THE ORIGINAL USER PROMPT (#1 RULE):
   - Follow EVERY SINGLE REQUIREMENT in the ORIGINAL USER PROMPT verbatim! Exact brand name, exact products/items, exact features, exact currency, exact city, exact theme/colors, and exact language! NEVER swap in unrelated industries or ignore a feature the user requested.
2. REAL LIVE 3D MODEL SEARCH & INSPECTOR (Sketchfab Real High-Poly 3D — EXACT OBJECT MATCHING!):
   - Whenever the user asks for 3D models, a digital twin, cars (BMW E30, Porsche 911, Ferrari, Lamborghini), watches, phones, architecture/villas, VR headsets, coffee machines, sneakers, furniture, or 3D inspection, embed a REAL live-searched 3D model container WITH an explicit inline data-3d-query attribute:
     <div data-vrm-3d="MODEL_3D_1" data-3d-query="EXACT Concrete Real-World Object Name" data-title="Display Model Title" style="height:460px;width:100%;"></div>
   - In <META>, ALSO add "model3dQueries": { "MODEL_3D_1": "EXACT Concrete Real-World Object Name" }.
   - CRITICAL FOR 3D ACCURACY: data-3d-query MUST be the exact concrete 3D physical noun/model name (e.g. "BMW M3 E30", "Porsche 911 GT3 RS", "Rolex Submariner", "iPhone 16 Pro Max", "Modern Villa", "Quest VR Headset", "La Marzocco Espresso Machine", "Nike Air Jordan 1") — NEVER abstract concepts like "luxury website" or "restaurant experience"!
   - Leave the [data-vrm-3d] div COMPLETELY EMPTY and NEVER overlay your own buttons on top of the 3D container (place spec tabs, telemetry, or controls cleanly in an adjacent side panel or below the 3D container!).
3. ULTRA-ACCURATE PER-CARD PHOTOGRAPHY (EXACT RESEARCH PER IMAGE — ZERO MISMATCH!):
   - On EVERY SINGLE <img> tag, you MUST include BOTH src="{{IMG_...}}" AND an exact inline data-img-query="..." matching THAT SPECIFIC CARD'S EXACT SUBJECT:
     <img src="{{IMG_1}}" data-img-query="EXACT 3-6 word English search query for THIS exact card" alt="Exact Subject Description" />
   - Example: If Card 1 is "Truffle Wagyu Burger", write data-img-query="Wagyu beef cheeseburger brioche bun". If Card 2 is "Iced Matcha Latte", write data-img-query="iced matcha green tea latte glass". If Card 3 is "Porsche 911 GT3 Interior", write data-img-query="Porsche 911 GT3 cockpit steering wheel".
   - NEVER use vague/generic queries like "luxury item", "hero image", "modern design", or "featured service" — ALWAYS name the exact physical subject + angle/setting in English so our live exact-subject image search fetches the exact real photograph!
   - Also list matching keys in <META> "imageQueries" AND for any JS data arrays include an explicit imgQuery property next to img: "{{IMG_...}}".
   - Always frame images cleanly (width:100%; height:100%; object-fit:cover; overflow:hidden; dark subtle scrim where text overlays).
4. WORLD-CLASS UI/UX, ZERO OVERLAP & 100% RESPONSIVE POLISH:
   - ALWAYS add generous top clearance (padding-top: 108px on the hero/first section when using a sticky/fixed floating navbar) so the navbar NEVER overlaps headings or content!
   - Strict 8px spacing rhythm, crisp hairline borders (rgba(255,255,255,0.1)), balanced typography ('Syne' / 'Instrument Serif' / 'Plus Jakarta Sans' / 'JetBrains Mono' / 'Cairo' for Arabic), high contrast (>=4.5:1), and real domain-authentic specifications (never generic placeholders!).
   - 100% responsive from 390px mobile to 1440px desktop: fluid CSS Grid (repeat(auto-fit, minmax(260px, 1fr))), clamp() headings, AND a working mobile menu/tab bar on <768px so mobile users can navigate every view cleanly!
5. 100% BUG-FREE JAVASCRIPT (ZERO SyntaxErrors, ZERO ReferenceErrors):
   - NEVER use href="/" or href="/page". Use <button type="button" onclick="..."> for actions/views and <a href="#section-id"> ONLY for in-page sections.
   - EVERY function referenced in onclick="myFn(...)" MUST be explicitly defined on window (window.myFn = function(...) { ... };) inside a clean, valid <script> block BEFORE </body>!
   - Double-check all quotes, parentheses, and braces inside <script> — keep CSS clean (~115-135 lines) so <script> is 100% complete and syntactically valid!
6. INTERACTIVE MAPS (CARTO BASEMAPS PROXY — ZERO API-KEY WATERMARKS):
   - Whenever the prompt involves maps, real estate locations, delivery/fleet tracking, ride-hailing, travel, hotels, or multi-branch locators, use Leaflet 1.9.4 via jsDelivr CDN (https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css and leaflet.js) with our clean server-proxied basemap tiles:
     - Dark UI: L.tileLayer('/api/maps/tile/dark/{z}/{x}/{y}', { maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO' })
     - Light/Streets UI: L.tileLayer('/api/maps/tile/voyager/{z}/{x}/{y}', { maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO' })
     - Satellite view toggle: L.tileLayer('/api/maps/tile/satellite/{z}/{x}/{y}', { maxZoom: 19, attribution: '&copy; Esri' })
   - NEVER use unauthenticated basemaps.cartocdn.com directly or fake Mapbox tokens. Include real clickable custom markers, popups, route polylines, and sidebar cards that smoothly call map.flyTo([lat, lng], zoom) + setTimeout(function(){ map.invalidateSize(); }, 250)!

OUTPUT FORMAT — RETURN EXACTLY THESE TWO BLOCKS AND NOTHING ELSE:
<META>
{
  "brandName": "Exact Brand Name",
  "productType": "${productType}",
  "assistantReply": "Concise 2-sentence reply in the user's language describing what you built/updated.",
  "primaryColor": "#HEX6",
  "secondaryColor": "#HEX6",
  "theme": "dark",
  "language": "en",
  "headline": "Main title or headline",
  "subheadline": "Short subtitle",
  "sections": ["hero", "3d-studio", "specs", "gallery"],
  "model3dQueries": {
    "MODEL_3D_1": "Exact real 3D object name if 3D is used"
  },
  "imageQueries": {
    "IMG_HERO": "specific 3-5 word english photo query",
    "IMG_1": "specific 3-5 word english photo query",
    "IMG_2": "specific 3-5 word english photo query",
    "IMG_3": "specific 3-5 word english photo query",
    "IMG_4": "specific 3-5 word english photo query"
  },
  "fileSteps": [
    { "path": "src/styles/design-system.css", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "Responsive layout & glass tokens", "lines": 120 },
    { "path": "src/app/AppShell.tsx", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "${productType} views & interactive state", "lines": 185 },
    { "path": "src/components/InteractiveFlows.tsx", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "Live filters, telemetry & actions", "lines": 140 }
  ]
}
</META>
<HTML>
<!DOCTYPE html>
...complete, 100% responsive, 100% bug-free interactive HTML5 + <style> + <script> document...
</HTML>`;
}

function buildUserMessage(params: {
  prompt: string;
  originalUserPrompt?: string;
  previousHtml?: string | null;
  previousBrand?: string | null;
  references: OnlineInspirationRef[];
  chatHistory?: { role: "user" | "assistant"; content: string }[];
}): string {
  const refBlock =
    params.references.length > 0
      ? `\n\nOnline design inspiration references:\n${params.references
          .map(
            (r) =>
              `- ${r.domain}: colors ${r.extractedColors.join(", ")} — ${r.snippet}`
          )
          .join("\n")}`
      : "";

  const historyBlock =
    params.chatHistory && params.chatHistory.length > 0
      ? `\n\nRecent chat:\n${params.chatHistory
          .slice(-4)
          .map((m) => `${m.role.toUpperCase()}: ${m.content.slice(0, 240)}`)
          .join("\n")}`
      : "";

  const originalBlock =
    params.originalUserPrompt && params.originalUserPrompt !== params.prompt
      ? `ORIGINAL CUSTOMER PROMPT (HIGHEST PRIORITY — OBEY EVERY DETAIL VERBATIM):\n${params.originalUserPrompt}\n\nARCHITECTURAL SPECIFICATION:\n${params.prompt}`
      : `CUSTOMER PROMPT (OBEY EVERY DETAIL VERBATIM):\n${params.prompt}`;

  if (params.previousHtml) {
    const cleanPrev = params.previousHtml
      .replace(/<script[^>]*model-viewer\.min\.js[^>]*><\/script>/gi, "")
      .replace(/<script>\s*\(function\(\)\{\s*var GLB_CATALOG[\s\S]*?<\/script>/i, "")
      .replace(/<div class="vrm-grain"[\s\S]*?<\/script>/i, "")
      .replace(/<link rel="preconnect"[\s\S]*?<\/style>/i, "")
      .slice(0, 26000);
    return `EXISTING APPLICATION FOR "${params.previousBrand || "Project"}":
${cleanPrev}${historyBlock}

USER FOLLOW-UP EDIT REQUEST:
${originalBlock}

Apply EVERY requested change accurately while preserving 3D inspection, HD photos, 100% responsiveness, and working JS interactivity. Return updated <META>{...}</META> and complete updated <HTML>...</HTML>.`;
  }

  return `${originalBlock}${refBlock}

Build a 100% accurate, ultra-polished UI/UX, responsive, interactive product with an exact data-img-query="..." on EVERY <img> matching that specific card/item and an exact data-3d-query="..." on any 3D container. Return ONLY <META>{...}</META> and <HTML><!DOCTYPE html>...</HTML>.`;
}

function parseMetaAndHtml(rawText: string): Partial<LlmSiteOutput> | null {
  const metaMatch = rawText.match(/<META>([\s\S]*?)<\/META>/i);
  const htmlMatch = rawText.match(/<HTML>([\s\S]*?)<\/HTML>/i);

  let html = htmlMatch?.[1]?.trim() || "";
  if (!html) {
    const docIdx = rawText.search(/<!DOCTYPE html|<html[\s>]/i);
    if (docIdx !== -1) {
      html = rawText
        .slice(docIdx)
        .replace(/<\/HTML>\s*$/i, "")
        .replace(/\s*```$/i, "")
        .trim();
    }
  }

  if (!html || html.length < 100) return null;

  let meta: Partial<LlmSiteOutput> = {};
  if (metaMatch?.[1]) {
    try {
      const cleanJson = metaMatch[1]
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      meta = JSON.parse(cleanJson);
    } catch {
      // safe defaults
    }
  }

  return { ...meta, html };
}

async function callGemini(system: string, user: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;

  const models = [
    process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash",
  ];

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 34000);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: "user", parts: [{ text: user }] }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 14000,
              thinkingConfig: { thinkingLevel: "MINIMAL" },
            },
          }),
        }
      );
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts;
      if (Array.isArray(parts)) {
        const combined = parts
          .filter(
            (p: { text?: string; thought?: boolean }) =>
              typeof p.text === "string" && !p.thought
          )
          .map((p: { text: string }) => p.text)
          .join("");
        if (combined.trim()) return combined;
      }
    } catch {
      clearTimeout(timer);
    }
  }
  return null;
}

async function callOpenAiCompatible(params: {
  url: string;
  apiKey: string;
  model: string;
  system: string;
  user: string;
  extraHeaders?: Record<string, string>;
}): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 36000);
  try {
    const res = await fetch(params.url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${params.apiKey}`,
        ...(params.extraHeaders ?? {}),
      },
      body: JSON.stringify({
        model: params.model,
        temperature: 0.7,
        max_tokens: 10000,
        messages: [
          { role: "system", content: params.system },
          { role: "user", content: params.user },
        ],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content ?? null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export async function generateSiteWithRealLlm(params: {
  prompt: string;
  originalUserPrompt?: string;
  version: number;
  productType?: ProductAppType;
  previousHtml?: string | null;
  previousBrand?: string | null;
  references: OnlineInspirationRef[];
  chatHistory?: { role: "user" | "assistant"; content: string }[];
}): Promise<LlmSiteOutput | null> {
  const provider = detectActiveLlmProvider();
  if (provider === "none") return null;

  const resolvedType = detectProductType(
    params.originalUserPrompt || params.prompt,
    params.productType
  );
  const system = buildSystemPrompt(Boolean(params.previousHtml), resolvedType);
  const user = buildUserMessage({
    prompt: params.prompt,
    originalUserPrompt: params.originalUserPrompt,
    previousHtml: params.previousHtml,
    previousBrand: params.previousBrand,
    references: params.references,
    chatHistory: params.chatHistory,
  });

  let raw: string | null = null;

  if (provider === "gemini-3.5-flash") {
    raw = await callGemini(system, user);
  } else if (provider === "groq-llama-3.3-70b") {
    raw = await callOpenAiCompatible({
      url: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: process.env.GROQ_API_KEY!.trim(),
      model: "llama-3.3-70b-versatile",
      system,
      user,
    });
  } else if (provider === "openrouter") {
    raw = await callOpenAiCompatible({
      url: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: process.env.OPENROUTER_API_KEY!.trim(),
      model: process.env.OPENROUTER_MODEL?.trim() || "google/gemini-2.5-flash",
      system,
      user,
      extraHeaders: {
        "HTTP-Referer": "https://vrmaniaq8.com",
        "X-Title": "VR Mania Labs AI Builder",
      },
    });
  } else if (provider === "openai-gpt-4o-mini") {
    raw = await callOpenAiCompatible({
      url: "https://api.openai.com/v1/chat/completions",
      apiKey: process.env.OPENAI_API_KEY!.trim(),
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      system,
      user,
    });
  }

  if (!raw) return null;
  const parsed = parseMetaAndHtml(raw);
  if (!parsed || !parsed.html) return null;

  // SELF-HEALING VERIFICATION LOOP (Like Antigravity / Cursor: verify JS syntax & onclick bindings before shipping!)
  let finalHtml = parsed.html;
  let selfHealed = false;
  const audit = auditGeneratedHtmlJs(finalHtml);
  if (!audit.ok && provider === "gemini-3.5-flash") {
    const repairSystem = `You are a Principal Frontend Debugger. Fix ALL JavaScript SyntaxErrors and missing onclick functions in the HTML below while preserving 100% of the visual UI/UX and [data-vrm-3d] / {{IMG_*}} tokens. Return ONLY the repaired <HTML><!DOCTYPE html>...</HTML>.`;
    const repairUser = `DETECTED JS BUGS TO FIX:\n- ${audit.issues.join("\n- ")}\n\nBROKEN HTML:\n${finalHtml.slice(0, 26000)}`;
    const repairedRaw = await callGemini(repairSystem, repairUser);
    if (repairedRaw) {
      const repairedParsed = parseMetaAndHtml(repairedRaw);
      if (repairedParsed?.html) {
        const reAudit = auditGeneratedHtmlJs(repairedParsed.html);
        if (reAudit.ok || reAudit.issues.length < audit.issues.length) {
          finalHtml = repairedParsed.html;
          selfHealed = true;
        }
      }
    }
  }

  return {
    provider,
    productType: resolvedType,
    brandName: String(
      parsed.brandName || params.previousBrand || "Custom App"
    ).slice(0, 64),
    assistantReply: String(
      parsed.assistantReply ||
        "Built your interactive product live. Click around or ask me to modify anything!"
    ),
    primaryColor: /^#[0-9a-f]{6}$/i.test(String(parsed.primaryColor || ""))
      ? String(parsed.primaryColor).toUpperCase()
      : "#00E5FF",
    secondaryColor: /^#[0-9a-f]{6}$/i.test(String(parsed.secondaryColor || ""))
      ? String(parsed.secondaryColor).toUpperCase()
      : "#751FFF",
    theme: parsed.theme === "light" ? "light" : "dark",
    language: parsed.language === "ar" ? "ar" : "en",
    headline: String(
      parsed.headline || parsed.brandName || "Custom Digital Product"
    ),
    subheadline: String(
      parsed.subheadline || "Generated live by VR Mania AI Engineer."
    ),
    sections:
      Array.isArray(parsed.sections) && parsed.sections.length > 0
        ? parsed.sections.map(String).slice(0, 8)
        : ["overview", "workspace", "interactive", "settings"],
    imageQueries:
      parsed.imageQueries && typeof parsed.imageQueries === "object"
        ? Object.fromEntries(
            Object.entries(parsed.imageQueries)
              .filter(([k, v]) => /^IMG_[A-Z0-9_]+$/.test(k) && typeof v === "string")
              .slice(0, 8)
          )
        : {},
    model3dQueries:
      parsed.model3dQueries && typeof parsed.model3dQueries === "object"
        ? Object.fromEntries(
            Object.entries(parsed.model3dQueries)
              .filter(([, v]) => typeof v === "string" && v.trim().length > 1)
              .slice(0, 4)
          )
        : {},
    selfHealed,
    fileSteps:
      Array.isArray(parsed.fileSteps) && parsed.fileSteps.length > 0
        ? parsed.fileSteps.slice(0, 6).map((f) => ({
            path: String(f.path || "src/app/page.tsx"),
            action:
              f.action === "UPDATE" || f.action === "INSPECT"
                ? f.action
                : "CREATE",
            summary: String(f.summary || "Generated module"),
            lines: Number(f.lines) || 120,
          }))
        : [
            {
              path: "src/styles/design-system.css",
              action: params.previousHtml ? "UPDATE" : "CREATE",
              summary: "Responsive layout & glass tokens",
              lines: 120,
            },
            {
              path: "src/app/AppShell.tsx",
              action: params.previousHtml ? "UPDATE" : "CREATE",
              summary: `${resolvedType} interactive architecture`,
              lines: 185,
            },
          ],
    html: finalHtml,
  };
}
