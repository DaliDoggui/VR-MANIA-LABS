import type { AiSiteBuildResponse } from "@/lib/ai-site-builder";
import { formatMoney } from "@/lib/pricing-engine";
import type { Currency } from "@/types/platform";

function esc(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Prepares a clean, static-framed preview copy of the generated HTML for slide embeds:
 * - Removes the tiny inner bottom-right inspect pill (the slide frame carries VR Mania branding)
 * - Forces all .vrm-reveal sections visible immediately (no scroll required)
 * - Optional vertical translate offset to showcase mid-page sections on Slide 3
 */
export function prepareSlidePreviewHtml(rawHtml: string, offsetY = 0): string {
  const slideCss = `<style>
    .vrm-inspect-pill, .vrm-scroll-bar { display: none !important; }
    .vrm-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
    html, body { overflow: hidden !important; pointer-events: none !important; }
  </style>`;

  const smartScrollScript =
    offsetY > 0
      ? `<script>(function(){
          function applySmartOffset(){
            var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            if (maxScroll > 280) {
              var shift = Math.min(${offsetY}, Math.round(maxScroll * 0.52));
              document.body.style.transform = "translateY(-" + shift + "px)";
            }
          }
          window.addEventListener("load", function(){ setTimeout(applySmartOffset, 180); });
          setTimeout(applySmartOffset, 320);
        })();</script>`
      : "";

  let out = rawHtml;
  const headIdx = out.toLowerCase().lastIndexOf("</head>");
  if (headIdx !== -1) {
    out = out.slice(0, headIdx) + slideCss + out.slice(headIdx);
  } else {
    out = slideCss + out;
  }

  if (smartScrollScript) {
    const bodyIdx = out.toLowerCase().lastIndexOf("</body>");
    if (bodyIdx !== -1) {
      out = out.slice(0, bodyIdx) + smartScrollScript + out.slice(bodyIdx);
    } else {
      out = out + smartScrollScript;
    }
  }

  return out;
}

/**
 * Generates a self-contained, true 16:9 widescreen (13.333in x 7.5in) multi-slide PDF HTML document
 * ready for native vector browser PDF export (100% crisp text, real external HD photos, zero CORS canvas blanking,
 * zero source code exposed).
 */
export function buildUiDeckPrintHtml(params: {
  build: AiSiteBuildResponse;
  currency: Currency;
  isAr: boolean;
}): string {
  const { build, currency, isAr } = params;
  const { spec, figmaConception, pricingKwd, pricingAed } = build;
  const activePricing = currency === "AED" ? pricingAed : pricingKwd;
  const altPricing = currency === "AED" ? pricingKwd : pricingAed;

  const primary = spec.primaryColor || "#00E5FF";
  const secondary = spec.secondaryColor || "#751FFF";
  const today = new Date().toLocaleDateString(isAr ? "ar-KW" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const desktopHeroDoc = esc(prepareSlidePreviewHtml(build.previewHtml, 0));
  const desktopMidDoc = esc(prepareSlidePreviewHtml(build.previewHtml, 740));
  const mobileDoc = esc(prepareSlidePreviewHtml(build.previewHtml, 0));

  const colorSwatches = figmaConception.colorTokens
    .slice(0, 6)
    .map(
      (c) => `
      <div class="swatch">
        <div class="swatch-chip" style="background:${esc(c.hex)}"></div>
        <div class="swatch-meta">
          <div class="swatch-name">${esc(c.name)}</div>
          <div class="swatch-role">${esc(c.role)}</div>
          <div class="swatch-hex">${esc(c.hex)}</div>
        </div>
      </div>`
    )
    .join("");

  const typeRows = figmaConception.typographyScale
    .slice(0, 5)
    .map(
      (t) => `
      <div class="type-row">
        <div class="type-style">${esc(t.style)}</div>
        <div class="type-font">${esc(t.font)}</div>
        <div class="type-spec">${esc(t.size)} · ${esc(t.weight)}</div>
      </div>`
    )
    .join("");

  const sectionChips = (spec.sections || [])
    .slice(0, 8)
    .map((s) => `<span class="chip">${esc(s)}</span>`)
    .join("");

  const moduleRows = (build.fileSteps || [])
    .slice(0, 6)
    .map(
      (f) => `
      <div class="module-item">
        <span class="module-dot" style="background:${esc(primary)}"></span>
        <div>
          <div class="module-title">${esc(f.summary)}</div>
          <div class="module-sub">${esc(f.path)}</div>
        </div>
      </div>`
    )
    .join("");

  const totalWeeks = Math.max(2, activePricing.estimatedWeeks || 4);
  const p1 = Math.max(1, Math.round(totalWeeks * 0.2));
  const p2 = Math.max(1, Math.round(totalWeeks * 0.3));
  const p3 = Math.max(1, Math.round(totalWeeks * 0.35));
  const p4 = Math.max(1, totalWeeks - p1 - p2 - p3);

  const dir = isAr ? "rtl" : "ltr";

  return `<!DOCTYPE html>
<html lang="${isAr ? "ar" : "en"}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${esc(spec.brandName)} — UI Design Pitch Deck | VR Mania Labs</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: 13.333in 7.5in;
      margin: 0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #05070d;
      color: #f8fafc;
      font-family: ${isAr ? '"Cairo", "Plus Jakarta Sans", sans-serif' : '"Plus Jakarta Sans", system-ui, sans-serif'};
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .slide {
      width: 13.333in;
      height: 7.5in;
      position: relative;
      overflow: hidden;
      page-break-after: always;
      break-after: page;
      background: radial-gradient(circle at 12% 14%, ${esc(primary)}22, transparent 42%),
                  radial-gradient(circle at 88% 82%, ${esc(secondary)}26, transparent 45%),
                  #070a12;
      padding: 44px 56px 40px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .slide:last-child { page-break-after: auto; break-after: auto; }

    .slide-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      padding-bottom: 14px;
    }
    .brand-mark {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: "Syne", "Cairo", sans-serif;
      font-weight: 800;
      font-size: 13px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #f8fafc;
    }
    .brand-dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: linear-gradient(135deg, ${esc(primary)}, ${esc(secondary)});
      box-shadow: 0 0 14px ${esc(primary)};
    }
    .slide-tag {
      font-family: "JetBrains Mono", monospace;
      font-size: 11px;
      color: #94a3b8;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .slide-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid rgba(255,255,255,0.08);
      padding-top: 12px;
      font-family: "JetBrains Mono", monospace;
      font-size: 10px;
      color: #64748b;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid ${esc(primary)}55;
      background: ${esc(primary)}18;
      color: #f8fafc;
      border-radius: 999px;
      padding: 5px 13px;
      font-family: "JetBrains Mono", monospace;
      font-size: 11px;
      font-weight: 600;
    }
    .cover-center {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      max-width: 980px;
      gap: 18px;
    }
    .cover-title {
      font-family: ${isAr ? '"Cairo", sans-serif' : '"Syne", sans-serif'};
      font-size: 62px;
      line-height: 1.04;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #ffffff;
    }
    .cover-accent {
      font-family: ${isAr ? '"Cairo", sans-serif' : '"Instrument Serif", Georgia, serif'};
      font-style: ${isAr ? "normal" : "italic"};
      font-weight: ${isAr ? "800" : "400"};
      color: ${esc(primary)};
    }
    .cover-sub {
      font-size: 19px;
      line-height: 1.55;
      color: #cbd5e1;
      max-width: 780px;
    }
    .cover-kpis {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
      margin-top: 14px;
    }
    .kpi-box {
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(255,255,255,0.04);
      border-radius: 16px;
      padding: 16px 18px;
    }
    .kpi-label {
      font-family: "JetBrains Mono", monospace;
      font-size: 10px;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .kpi-val {
      margin-top: 6px;
      font-size: 20px;
      font-weight: 700;
      color: #fff;
    }

    .slide-heading {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      margin: 14px 0 16px;
    }
    .slide-heading h2 {
      font-family: ${isAr ? '"Cairo", sans-serif' : '"Syne", sans-serif'};
      font-size: 28px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.02em;
    }
    .slide-heading p {
      font-size: 13px;
      color: #94a3b8;
      margin-top: 4px;
    }

    /* Scaled Live Browser Mockup */
    .browser-shell {
      flex: 1;
      border-radius: 18px;
      border: 1px solid rgba(255,255,255,0.14);
      background: #0b0f1a;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 24px 60px rgba(0,0,0,0.55);
    }
    .browser-bar {
      height: 34px;
      background: #101626;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      padding: 0 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: "JetBrains Mono", monospace;
      font-size: 10.5px;
      color: #94a3b8;
    }
    .dots { display: flex; gap: 6px; }
    .dots span { width: 9px; height: 9px; border-radius: 50%; display: block; }
    .viewport-desktop {
      flex: 1;
      position: relative;
      overflow: hidden;
      background: #05070d;
    }
    .viewport-desktop iframe {
      width: 1440px;
      height: 900px;
      border: 0;
      transform-origin: top left;
      transform: scale(0.805);
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: none;
    }

    /* Split layout for Slide 3 & 4 */
    .split-2 {
      flex: 1;
      display: grid;
      grid-template-columns: 1.55fr 1fr;
      gap: 24px;
      min-height: 0;
    }
    .viewport-desktop-sm {
      flex: 1;
      position: relative;
      overflow: hidden;
      background: #05070d;
    }
    .viewport-desktop-sm iframe {
      width: 1440px;
      height: 900px;
      border: 0;
      transform-origin: top left;
      transform: scale(0.49);
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: none;
    }
    .panel {
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(255,255,255,0.035);
      border-radius: 18px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .panel h3 {
      font-size: 14px;
      font-weight: 700;
      color: #fff;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-family: "JetBrains Mono", monospace;
    }
    .chip-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip {
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.14);
      background: rgba(255,255,255,0.05);
      padding: 5px 11px;
      font-size: 11px;
      color: #e2e8f0;
      text-transform: capitalize;
    }
    .module-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(0,0,0,0.28);
      border: 1px solid rgba(255,255,255,0.06);
    }
    .module-dot { width: 7px; height: 7px; border-radius: 50%; margin-top: 5px; flex-shrink: 0; }
    .module-title { font-size: 12px; font-weight: 600; color: #f8fafc; }
    .module-sub { font-size: 10px; font-family: "JetBrains Mono", monospace; color: #94a3b8; margin-top: 2px; }

    /* Mobile Bezel on Slide 4 */
    .mobile-layout {
      flex: 1;
      display: grid;
      grid-template-columns: 330px 1fr;
      gap: 36px;
      align-items: center;
      min-height: 0;
    }
    .phone-bezel {
      width: 268px;
      height: 545px;
      margin: 0 auto;
      border-radius: 36px;
      border: 6px solid #1e293b;
      background: #000;
      overflow: hidden;
      position: relative;
      box-shadow: 0 24px 60px rgba(0,0,0,0.65);
    }
    .phone-bezel iframe {
      width: 390px;
      height: 844px;
      border: 0;
      transform-origin: top left;
      transform: scale(0.656);
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: none;
    }

    /* Slide 5 Design System */
    .ds-grid {
      flex: 1;
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 24px;
      min-height: 0;
    }
    .swatch-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .swatch {
      display: flex;
      align-items: center;
      gap: 12px;
      border-radius: 14px;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(0,0,0,0.3);
      padding: 12px;
    }
    .swatch-chip {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.2);
      flex-shrink: 0;
    }
    .swatch-name { font-size: 12px; font-weight: 700; color: #fff; }
    .swatch-role { font-size: 10.5px; color: #94a3b8; }
    .swatch-hex { font-family: "JetBrains Mono", monospace; font-size: 11px; color: ${esc(primary)}; margin-top: 2px; }
    .type-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      padding: 11px 0;
    }
    .type-style { font-size: 13px; font-weight: 700; color: #fff; }
    .type-font { font-size: 12px; color: #cbd5e1; }
    .type-spec { font-family: "JetBrains Mono", monospace; font-size: 11px; color: ${esc(primary)}; }

    /* Slide 6 Proposal & Pricing */
    .proposal-grid {
      flex: 1;
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 24px;
      min-height: 0;
    }
    .roadmap {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .phase {
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(255,255,255,0.03);
      border-radius: 14px;
      padding: 14px 16px;
    }
    .phase-num { font-family: "JetBrains Mono", monospace; font-size: 10.5px; color: ${esc(primary)}; font-weight: 700; }
    .phase-title { font-size: 14px; font-weight: 700; color: #fff; margin: 4px 0; }
    .phase-desc { font-size: 11.5px; color: #94a3b8; line-height: 1.45; }
    .price-card {
      border: 1px solid ${esc(primary)}55;
      background: linear-gradient(155deg, ${esc(primary)}14, ${esc(secondary)}18 65%, rgba(10,14,26,0.9));
      border-radius: 20px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .price-big {
      font-family: "Syne", "Cairo", sans-serif;
      font-size: 40px;
      font-weight: 800;
      color: #ffffff;
      margin: 6px 0;
    }
    .price-row {
      display: flex;
      justify-content: space-between;
      font-size: 12.5px;
      padding: 8px 0;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      color: #cbd5e1;
    }
    .cta-box {
      margin-top: 14px;
      border-radius: 14px;
      background: rgba(0,0,0,0.45);
      border: 1px solid rgba(255,255,255,0.12);
      padding: 14px 16px;
      font-size: 12px;
      color: #e2e8f0;
      line-height: 1.5;
    }
  </style>
</head>
<body>

  <!-- SLIDE 1: EXECUTIVE COVER -->
  <section class="slide">
    <div class="slide-top">
      <div class="brand-mark"><span class="brand-dot"></span> VR MANIA LABS · DIGITAL CREATION STUDIO</div>
      <div class="slide-tag">UI/UX CONCEPT DECK · SESSION ${esc(spec.sessionId)} · v${spec.version}</div>
    </div>

    <div class="cover-center">
      <div><span class="pill">✦ ${isAr ? "تصور واجهة تفاعلي مخصص" : "BESPOKE INTERACTIVE UI/UX PITCH DECK"}</span></div>
      <h1 class="cover-title">
        ${esc(spec.brandName)}<br/>
        <span class="cover-accent">${esc(spec.heroHeadline)}</span>
      </h1>
      <p class="cover-sub">${esc(spec.heroSubheadline)}</p>
      <div class="cover-kpis">
        <div class="kpi-box">
          <div class="kpi-label">${isAr ? "المدينة / السوق" : "TARGET MARKET"}</div>
          <div class="kpi-val">${esc(spec.city)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${isAr ? "التصميم والوضع" : "VISUAL SYSTEM"}</div>
          <div class="kpi-val">${spec.theme.toUpperCase()} · ${spec.language.toUpperCase()}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${isAr ? "مدة التنفيذ" : "EST. DELIVERY"}</div>
          <div class="kpi-val">${totalWeeks} ${isAr ? "أسابيع" : "Weeks"}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${isAr ? "التقدير الأولي" : "EST. INVESTMENT"}</div>
          <div class="kpi-val">${esc(formatMoney(activePricing.totalSetup, currency))}</div>
        </div>
      </div>
    </div>

    <div class="slide-foot">
      <span>VR MANIA LABS · KUWAIT & UAE · vrmaniaq8.com</span>
      <span>${esc(today)} · SLIDE 01 / 06</span>
    </div>
  </section>

  <!-- SLIDE 2: DESKTOP FLAGSHIP HERO -->
  <section class="slide">
    <div class="slide-top">
      <div class="brand-mark"><span class="brand-dot"></span> ${esc(spec.brandName)}</div>
      <div class="slide-tag">02 · DESKTOP FLAGSHIP VIEWPORT (1440 × 900)</div>
    </div>

    <div class="slide-heading">
      <div>
        <h2>${isAr ? "الواجهة الرئيسية لسطح المكتب" : "Desktop Flagship Experience"}</h2>
        <p>${isAr ? "تصميم سينمائي فائق السرعة (60 FPS) وهوية بصرية مخصصة بالكامل" : "Above-the-fold visual hierarchy, brand atmosphere, and conversion-focused entry experience."}</p>
      </div>
      <span class="pill">1440 × 900 · 60 FPS</span>
    </div>

    <div class="browser-shell">
      <div class="browser-bar">
        <div class="dots"><span style="background:#ef4444"></span><span style="background:#f59e0b"></span><span style="background:#10b981"></span></div>
        <span>https://preview.vrmania.labs/${esc(spec.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}/v${spec.version}</span>
        <span>INSPECT ONLY</span>
      </div>
      <div class="viewport-desktop">
        <iframe sandbox="allow-scripts allow-same-origin" srcdoc="${desktopHeroDoc}"></iframe>
      </div>
    </div>

    <div class="slide-foot">
      <span>CONFIDENTIAL UI PRESENTATION · NO SOURCE CODE INCLUDED</span>
      <span>SLIDE 02 / 06</span>
    </div>
  </section>

  <!-- SLIDE 3: INTERACTIVE SECTIONS & MODULES -->
  <section class="slide">
    <div class="slide-top">
      <div class="brand-mark"><span class="brand-dot"></span> ${esc(spec.brandName)}</div>
      <div class="slide-tag">03 · INTERACTIVE MODULES & SHOWCASE</div>
    </div>

    <div class="slide-heading">
      <div>
        <h2>${isAr ? "الأقسام التفاعلية والوظائف الأساسية" : "Core Showcase & Interactive Architecture"}</h2>
        <p>${isAr ? "استعراض الوحدات البرمجية التفاعلية المصممة خصيصاً لنشاط المشروع" : "Live product modules, filters, and domain-specific workflows engineered for conversion."}</p>
      </div>
      <span class="pill">${figmaConception.componentCount} UI COMPONENTS</span>
    </div>

    <div class="split-2">
      <div class="browser-shell">
        <div class="browser-bar">
          <div class="dots"><span style="background:#ef4444"></span><span style="background:#f59e0b"></span><span style="background:#10b981"></span></div>
          <span>INTERACTIVE CONTENT VIEW</span>
          <span>DESKTOP</span>
        </div>
        <div class="viewport-desktop-sm">
          <iframe sandbox="allow-scripts allow-same-origin" srcdoc="${desktopMidDoc}"></iframe>
        </div>
      </div>

      <div class="panel">
        <h3>${isAr ? "الأقسام المضمنة" : "ARCHITECTED SECTIONS"}</h3>
        <div class="chip-wrap">${sectionChips}</div>
        <h3 style="margin-top:8px">${isAr ? "الوحدات المبنية" : "ENGINEERED MODULES"}</h3>
        ${moduleRows}
      </div>
    </div>

    <div class="slide-foot">
      <span>VR MANIA LABS · ${esc(figmaConception.documentName)}</span>
      <span>SLIDE 03 / 06</span>
    </div>
  </section>

  <!-- SLIDE 4: MOBILE RESPONSIVE EXPERIENCE -->
  <section class="slide">
    <div class="slide-top">
      <div class="brand-mark"><span class="brand-dot"></span> ${esc(spec.brandName)}</div>
      <div class="slide-tag">04 · MOBILE RESPONSIVE EXPERIENCE (390 × 844)</div>
    </div>

    <div class="mobile-layout">
      <div class="phone-bezel">
        <iframe sandbox="allow-scripts allow-same-origin" srcdoc="${mobileDoc}"></iframe>
      </div>

      <div class="panel" style="gap:18px;padding:28px">
        <span class="pill" style="width:fit-content">MOBILE-FIRST · ZERO LAG</span>
        <h2 style="font-size:32px;font-family:'Syne','Cairo',sans-serif;font-weight:800;line-height:1.12">
          ${isAr ? "تجربة موبايل سلسة 100% ومصممة للسرعة" : "Native-Feel Mobile UX Built for 60 FPS Touch"}
        </h2>
        <p style="font-size:14px;color:#cbd5e1;line-height:1.65">
          ${
            isAr
              ? "أكثر من 80% من عملاء الخليج يتصفحون عبر الموبايل. تم تصميم كل عنصر ليتكيف بسلاسة مع شاشات iOS و Android مع دعم كامل للعربية RTL والإنجليزية LTR."
              : "Over 80% of GCC customers browse and transact on mobile. Every layout, drawer, and tap target adapts cleanly to iOS & Android with native Arabic RTL and English LTR parity."
          }
        </p>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px">
          <div class="kpi-box"><div class="kpi-label">GRID SYSTEM</div><div class="kpi-val" style="font-size:15px">${esc(figmaConception.gridSystem)}</div></div>
          <div class="kpi-box"><div class="kpi-label">LOAD BUDGET</div><div class="kpi-val" style="font-size:15px">&lt; 0.6s · 0 Lag</div></div>
          <div class="kpi-box"><div class="kpi-label">BILINGUAL</div><div class="kpi-val" style="font-size:15px">EN LTR + AR RTL</div></div>
          <div class="kpi-box"><div class="kpi-label">PAYMENTS READY</div><div class="kpi-val" style="font-size:15px">KNET · Apple Pay</div></div>
        </div>
      </div>
    </div>

    <div class="slide-foot">
      <span>RESPONSIVE BREAKPOINTS · 390px MOBILE · 768px TABLET · 1440px DESKTOP</span>
      <span>SLIDE 04 / 06</span>
    </div>
  </section>

  <!-- SLIDE 5: DESIGN SYSTEM & TOKENS -->
  <section class="slide">
    <div class="slide-top">
      <div class="brand-mark"><span class="brand-dot"></span> ${esc(spec.brandName)}</div>
      <div class="slide-tag">05 · VISUAL IDENTITY & DESIGN SYSTEM</div>
    </div>

    <div class="slide-heading">
      <div>
        <h2>${isAr ? "نظام التصميم والألوان والخطوط" : "Brand Palette, Typography & Visual Tokens"}</h2>
        <p>${isAr ? "هوية بصرية متكاملة جاهزة للتسليم لفريق التطوير و Figma" : "Production-ready design tokens engineered for consistency across web, mobile, and dashboards."}</p>
      </div>
      <span class="pill">${esc(figmaConception.radiusToken)}</span>
    </div>

    <div class="ds-grid">
      <div class="panel">
        <h3>${isAr ? "لوحة الألوان الرسمية" : "COLOR TOKENS"}</h3>
        <div class="swatch-grid">${colorSwatches}</div>
      </div>
      <div class="panel">
        <h3>${isAr ? "سلم الخطوط" : "TYPOGRAPHY SCALE"}</h3>
        <div>${typeRows}</div>
      </div>
    </div>

    <div class="slide-foot">
      <span>FIGMA AUTO-LAYOUT BLUEPRINT READY FOR VR MANIA PRODUCTION TEAM</span>
      <span>SLIDE 05 / 06</span>
    </div>
  </section>

  <!-- SLIDE 6: COMMERCIAL PROPOSAL & ROADMAP -->
  <section class="slide">
    <div class="slide-top">
      <div class="brand-mark"><span class="brand-dot"></span> VR MANIA LABS × ${esc(spec.brandName)}</div>
      <div class="slide-tag">06 · DELIVERY ROADMAP & COMMERCIAL ESTIMATE</div>
    </div>

    <div class="slide-heading">
      <div>
        <h2>${isAr ? "خطة التنفيذ والعرض المالي التقديري" : "Implementation Roadmap & Investment"}</h2>
        <p>${isAr ? "تقدير مبدئي شفاف بالدينار الكويتي والدرهم الإماراتي" : "Transparent scope estimate — final official contract confirmed upon technical kick-off."}</p>
      </div>
      <span class="pill">${isAr ? "صالح لمدة 14 يوماً" : "VALID FOR 14 DAYS"}</span>
    </div>

    <div class="proposal-grid">
      <div class="roadmap">
        <div class="phase">
          <div class="phase-num">PHASE 01 · WEEK 1–${p1}</div>
          <div class="phase-title">${isAr ? "التحليل وتثبيت التصميم" : "Architecture & Final UI/UX"}</div>
          <div class="phase-desc">${isAr ? "تأكيد رحلة المستخدم، تصميم Figma النهائي، واعتماد الهوية البصرية." : "Finalize user flows, Figma master screens, database schema, and API integrations."}</div>
        </div>
        <div class="phase">
          <div class="phase-num">PHASE 02 · WEEK ${p1 + 1}–${p1 + p2}</div>
          <div class="phase-title">${isAr ? "تطوير الواجهات الأمامية" : "Core Frontend Engineering"}</div>
          <div class="phase-desc">${isAr ? "برمجة الواجهات التفاعلية بسرعة 60 FPS للموبايل والكمبيوتر." : "Build responsive Next.js/React interfaces, animations, bilingual AR/EN & dark/light modes."}</div>
        </div>
        <div class="phase">
          <div class="phase-num">PHASE 03 · WEEK ${p1 + p2 + 1}–${p1 + p2 + p3}</div>
          <div class="phase-title">${isAr ? "الأنظمة الخلفية والدفع" : "Backend, Admin & Payments"}</div>
          <div class="phase-desc">${isAr ? "ربط قاعدة البيانات، لوحة الإدارة، بوابات الدفع، والأتمتة." : "Connect PostgreSQL/Supabase, Admin CRM, KNET/Apple Pay gateways, and WhatsApp automation."}</div>
        </div>
        <div class="phase">
          <div class="phase-num">PHASE 04 · WEEK ${p1 + p2 + p3 + 1}–${p1 + p2 + p3 + p4}</div>
          <div class="phase-title">${isAr ? "الاختبار والإطلاق" : "QA, Security & Cloud Launch"}</div>
          <div class="phase-desc">${isAr ? "اختبار الأداء والأمان، التدريب، والإطلاق الرسمي على الدومين." : "End-to-end Playwright QA, security hardening, staff handover, and production deployment."}</div>
        </div>
      </div>

      <div class="price-card">
        <div>
          <div class="kpi-label">${isAr ? "الاستثمار التقديري (تأسيس كامل)" : "ESTIMATED ONE-TIME BUILD"}</div>
          <div class="price-big">${esc(formatMoney(activePricing.totalSetup, currency))}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#94a3b8;margin-bottom:14px">
            ≈ ${esc(formatMoney(altPricing.totalSetup, altPricing.currency))}
          </div>
          <div class="price-row">
            <span>${isAr ? "التأسيس والهندسة الأساسية" : "Core Platform & UI/UX"}</span>
            <strong>${esc(formatMoney(activePricing.setupBase, currency))}</strong>
          </div>
          <div class="price-row">
            <span>${isAr ? "المميزات والتكاملات المختارة" : "Selected Modules & Integrations"}</span>
            <strong>${esc(formatMoney(activePricing.featuresSetup, currency))}</strong>
          </div>
          <div class="price-row">
            <span>${isAr ? "الاستضافة والصيانة الشهرية (اختياري)" : "Managed Cloud & Care (Monthly)"}</span>
            <strong>${esc(formatMoney(activePricing.totalMonthly, currency))}/mo</strong>
          </div>
          <div class="price-row" style="border:0">
            <span>${isAr ? "المدة التقديرية للتسليم" : "Estimated Timeline"}</span>
            <strong>${totalWeeks} ${isAr ? "أسابيع" : "Weeks"}</strong>
          </div>
        </div>

        <div class="cta-box">
          <strong>${isAr ? "جاهز للبدء مع VR Mania Labs؟" : "Ready to ship this product with VR Mania Labs?"}</strong><br/>
          Session Ref: <span style="color:${esc(primary)};font-family:'JetBrains Mono',monospace">${esc(spec.sessionId)}</span> · Kuwait & UAE · vrmaniaq8.com
        </div>
      </div>
    </div>

    <div class="slide-foot">
      <span>VR MANIA LABS · ESTIMATE ONLY (FINAL QUOTATION SUBJECT TO TECHNICAL REVIEW)</span>
      <span>SLIDE 06 / 06</span>
    </div>
  </section>

</body>
</html>`;
}

/**
 * Triggers native 16:9 vector PDF export via a hidden same-origin print iframe (never blocked by popup blockers!).
 * Waits for inner slide iframes & fonts to settle so every photo, icon, and gradient renders crisply in PDF.
 */
export function exportUiDeckAsPdf(params: {
  build: AiSiteBuildResponse;
  currency: Currency;
  isAr: boolean;
}): Promise<void> {
  return new Promise((resolve) => {
    const html = buildUiDeckPrintHtml(params);
    const printFrame = document.createElement("iframe");
    printFrame.style.position = "fixed";
    printFrame.style.right = "0";
    printFrame.style.bottom = "0";
    printFrame.style.width = "1280px";
    printFrame.style.height = "720px";
    printFrame.style.opacity = "0";
    printFrame.style.pointerEvents = "none";
    printFrame.style.zIndex = "-9999";
    printFrame.setAttribute("aria-hidden", "true");
    document.body.appendChild(printFrame);

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      setTimeout(() => {
        if (printFrame.parentNode) {
          printFrame.parentNode.removeChild(printFrame);
        }
      }, 1500);
      resolve();
    };

    printFrame.onload = () => {
      // Allow nested slide srcdoc iframes + external photos + Google Fonts to paint cleanly
      setTimeout(() => {
        try {
          const win = printFrame.contentWindow;
          if (win) {
            win.onafterprint = cleanup;
            win.focus();
            win.print();
          }
        } catch {
          // fallback cleanup
        }
        setTimeout(cleanup, 3500);
      }, 1150);
    };

    printFrame.srcdoc = html;
  });
}
