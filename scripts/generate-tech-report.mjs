import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const docsDir = path.join(rootDir, "docs");
fs.mkdirSync(docsDir, { recursive: true });

const logoPath = path.join(rootDir, "public", "brand", "vrmania-logo.png");
const logoBase64 = fs.readFileSync(logoPath).toString("base64");
const logoDataUri = `data:image/png;base64,${logoBase64}`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>VR Mania Labs — Technical Architecture &amp; System Conception Report</title>
<style>
  @page {
    size: A4 portrait;
    margin: 12mm 14mm 13mm 14mm;
  }
  @page :first {
    margin: 0;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body {
    margin: 0;
    padding: 0;
    font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
    color: #0f172a;
    background: #ffffff;
    font-size: 8.8pt;
    line-height: 1.44;
  }

  /* COVER PAGE */
  .cover {
    width: 210mm;
    height: 297mm;
    background: #08090f;
    background-image:
      radial-gradient(65% 45% at 15% 12%, rgba(117, 31, 255, 0.34) 0%, transparent 65%),
      radial-gradient(55% 40% at 88% 18%, rgba(0, 229, 255, 0.22) 0%, transparent 60%),
      radial-gradient(60% 45% at 25% 88%, rgba(0, 102, 255, 0.28) 0%, transparent 65%),
      linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px);
    background-size: 100% 100%, 100% 100%, 100% 100%, 14mm 14mm, 14mm 14mm;
    color: #ffffff;
    padding: 20mm 18mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    page-break-after: always;
    position: relative;
    overflow: hidden;
  }
  .cover-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(255,255,255,0.12);
    padding-bottom: 8mm;
  }
  .brand-lockup {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .brand-badge {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    background: #0d101c;
    border: 1px solid rgba(0, 229, 255, 0.45);
    padding: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 0 28px rgba(0, 229, 255, 0.25);
  }
  .brand-badge img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .brand-title {
    font-size: 14pt;
    font-weight: 800;
    letter-spacing: 2.6px;
  }
  .brand-sub {
    font-size: 8pt;
    letter-spacing: 2px;
    color: #00e5ff;
    margin-top: 2px;
    font-family: Consolas, "Courier New", monospace;
  }
  .doc-pill {
    font-family: Consolas, "Courier New", monospace;
    font-size: 8pt;
    letter-spacing: 1.5px;
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(0, 229, 255, 0.4);
    background: rgba(0, 229, 255, 0.1);
    color: #00e5ff;
    text-transform: uppercase;
  }
  .cover-hero {
    margin: auto 0;
  }
  .cover-eyebrow {
    font-family: Consolas, "Courier New", monospace;
    font-size: 8.5pt;
    letter-spacing: 2.2px;
    color: #00e5ff;
    text-transform: uppercase;
    margin-bottom: 14px;
  }
  .cover h1 {
    font-size: 31pt;
    line-height: 1.08;
    font-weight: 800;
    margin: 0 0 16px 0;
    letter-spacing: -0.6px;
  }
  .gradient-span {
    background: linear-gradient(95deg, #ffffff 0%, #00e5ff 45%, #0066ff 75%, #a855f7 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .cover-desc {
    font-size: 11.2pt;
    line-height: 1.6;
    color: #c0c5d0;
    max-width: 162mm;
    margin: 0 0 26px 0;
  }
  .cover-pillars {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin-top: 12px;
  }
  .cover-card {
    background: rgba(15, 17, 28, 0.86);
    border: 1px solid rgba(192, 197, 208, 0.14);
    border-radius: 12px;
    padding: 12px 14px;
  }
  .cover-card-num {
    font-family: Consolas, monospace;
    font-size: 8pt;
    color: #00e5ff;
    letter-spacing: 1.4px;
  }
  .cover-card-title {
    font-size: 10pt;
    font-weight: 700;
    color: #ffffff;
    margin-top: 3px;
  }
  .cover-card-sub {
    font-size: 8.2pt;
    color: #94a3b8;
    margin-top: 3px;
  }
  .cover-footer {
    border-top: 1px solid rgba(255,255,255,0.12);
    padding-top: 7mm;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    font-size: 8pt;
  }
  .meta-label {
    font-family: Consolas, monospace;
    font-size: 7pt;
    letter-spacing: 1.2px;
    color: #64748b;
    text-transform: uppercase;
  }
  .meta-val {
    color: #e2e8f0;
    font-weight: 600;
    margin-top: 3px;
  }

  /* CONTENT PAGES */
  .section {
    margin-bottom: 18px;
  }
  .page-break {
    page-break-before: always;
  }
  .avoid-break {
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.5px solid #0f172a;
    padding-bottom: 6px;
    margin-bottom: 14px;
    font-size: 7.5pt;
    font-family: Consolas, monospace;
    color: #475569;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  .section-tag {
    font-family: Consolas, monospace;
    font-size: 7.5pt;
    letter-spacing: 1.6px;
    color: #0066ff;
    text-transform: uppercase;
    font-weight: 700;
    margin-bottom: 3px;
  }
  h2 {
    font-size: 15pt;
    font-weight: 800;
    color: #08090f;
    margin: 0 0 8px 0;
    letter-spacing: -0.3px;
    border-left: 4px solid #751fff;
    padding-left: 10px;
  }
  h3 {
    font-size: 10pt;
    font-weight: 700;
    color: #0f172a;
    margin: 10px 0 4px 0;
    break-after: avoid;
    page-break-after: avoid;
  }
  .cover-card-sub code {
    background: rgba(0, 229, 255, 0.14);
    color: #00e5ff;
    padding: 1px 5px;
  }
  .callout-dark code {
    background: rgba(0, 229, 255, 0.16);
    color: #00e5ff;
  }
  p {
    margin: 0 0 7px 0;
    color: #334155;
  }
  ul {
    margin: 4px 0 8px 0;
    padding-left: 17px;
    color: #334155;
  }
  li {
    margin-bottom: 3.5px;
  }
  .callout {
    background: linear-gradient(135deg, #f0f7ff 0%, #f5f0ff 100%);
    border: 1px solid #c7d7fe;
    border-left: 4px solid #0066ff;
    border-radius: 10px;
    padding: 10px 13px;
    margin: 10px 0;
  }
  .callout-dark {
    background: #0b1020;
    color: #e2e8f0;
    border: 1px solid rgba(0, 229, 255, 0.35);
    border-radius: 10px;
    padding: 11px 14px;
    margin: 10px 0;
  }
  .callout-dark strong {
    color: #00e5ff;
  }
  .callout-warn {
    background: #fffbeb;
    border: 1px solid #fde68a;
    border-left: 4px solid #d97706;
    border-radius: 10px;
    padding: 10px 13px;
    margin: 10px 0;
    color: #78350f;
  }

  /* TABLES */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0 9px 0;
    font-size: 8pt;
  }
  th {
    background: #0f172a;
    color: #ffffff;
    text-align: left;
    padding: 5.5px 7px;
    font-weight: 700;
    font-size: 7.4pt;
    letter-spacing: 0.4px;
    text-transform: uppercase;
  }
  td {
    padding: 5px 7px;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: top;
    color: #1e293b;
  }
  tr:nth-child(even) td {
    background: #f8fafc;
  }
  code, .mono {
    font-family: Consolas, "Courier New", monospace;
    font-size: 7.6pt;
    background: #f1f5f9;
    padding: 1px 4px;
    border-radius: 4px;
    color: #0f172a;
  }
  pre {
    background: #0b1020;
    color: #e2e8f0;
    padding: 9px 11px;
    border-radius: 10px;
    font-family: Consolas, "Courier New", monospace;
    font-size: 7.2pt;
    line-height: 1.42;
    white-space: pre-wrap;
    word-break: break-word;
    margin: 6px 0 10px 0;
    border: 1px solid #1e293b;
  }

  /* GRIDS */
  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 8px 0;
  }
  .grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 9px;
    margin: 8px 0;
  }
  .grid-4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin: 8px 0;
  }
  .box {
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 10px 11px;
    background: #ffffff;
  }
  .box-title {
    font-weight: 700;
    font-size: 9pt;
    color: #0f172a;
    margin-bottom: 4px;
  }
  .kpi-num {
    font-family: Consolas, monospace;
    font-size: 14pt;
    font-weight: 800;
    color: #0066ff;
  }
  .kpi-label {
    font-size: 7.5pt;
    text-transform: uppercase;
    color: #64748b;
    letter-spacing: 0.6px;
  }
  .badge {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 999px;
    font-size: 7.2pt;
    font-weight: 700;
    font-family: Consolas, monospace;
  }
  .b-blue { background: #dbeafe; color: #1d4ed8; }
  .b-purple { background: #f3e8ff; color: #6b21a8; }
  .b-green { background: #dcfce7; color: #15803d; }
  .b-amber { background: #fef3c7; color: #b45309; }
  .b-dark { background: #0f172a; color: #00e5ff; }

  .diagram-wrap {
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    background: #08090f;
    padding: 10px;
    margin: 10px 0 12px 0;
  }
  .diagram-caption {
    font-family: Consolas, monospace;
    font-size: 7.5pt;
    color: #64748b;
    text-align: center;
    margin-top: -6px;
    margin-bottom: 10px;
  }
</style>
</head>
<body>

<!-- ==================== PAGE 1: EXECUTIVE COVER ==================== -->
<section class="cover">
  <div class="cover-top">
    <div class="brand-lockup">
      <div class="brand-badge">
        <img src="${logoDataUri}" alt="VR Mania Logo" />
      </div>
      <div>
        <div class="brand-title">VR MANIA LABS</div>
        <div class="brand-sub">B2B DIGITAL CREATION ENGINE</div>
      </div>
    </div>
    <div class="doc-pill">TECHNICAL ARCHITECTURE · V2.0</div>
  </div>

  <div class="cover-hero">
    <div class="cover-eyebrow">COMPLETE SYSTEM CONCEPTION &amp; ENGINEERING BLUEPRINT</div>
    <h1>
      Next-Generation B2B Platform &amp;<br />
      <span class="gradient-span">Live AI UI/UX Prototype Forge</span>
    </h1>
    <p class="cover-desc">
      Master technical specification for building an international-caliber B2B digital creation ecosystem—combining a <strong>0-lag 60 FPS cinematic showcase</strong>, a <strong>built-in LLM Prototype Generator</strong> with <strong>X-Ray Architecture Mode</strong> and <strong>4-layer anti-theft protection</strong>, an interactive <strong>Project Builder &amp; Pricing Engine (KWD / AED)</strong>, and an automated <strong>Client Acquisition CRM &amp; Client Portal</strong>.
    </p>

    <div class="cover-pillars">
      <div class="cover-card">
        <div class="cover-card-num">01 / EXPERIENCE &amp; VITRINE</div>
        <div class="cover-card-title">Active Theory × Resn Zero-Lag UI</div>
        <div class="cover-card-sub">Adaptive AR/EN platform + Built-in Live Navigator showcasing G Café, Q8 Tech, VRTech, VR Mania &amp; Wafra.</div>
      </div>
      <div class="cover-card">
        <div class="cover-card-num">02 / "FROM ANOTHER WORLD" AI</div>
        <div class="cover-card-title">Live LLM UI/UX Prototype Compiler</div>
        <div class="cover-card-sub">Generates clickable multi-page bespoke prototypes in 4–6 seconds inside a locked, non-downloadable viewport.</div>
      </div>
      <div class="cover-card">
        <div class="cover-card-num">03 / INTERACTIVE SALES ENGINE</div>
        <div class="cover-card-title">Project Builder, Sandbox &amp; PDF Quotes</div>
        <div class="cover-card-sub">9-step configurator, +40 feature catalog with dependency graph, KWD/AED pricing &amp; connected POS/KDS sandbox.</div>
      </div>
      <div class="cover-card">
        <div class="cover-card-num">04 / GROWTH &amp; DELIVERY OS</div>
        <div class="cover-card-title">Acquisition CRM, Previews &amp; Portal</div>
        <div class="cover-card-sub">Dynamic <code>/preview/[client-id]</code> engine, 100-pt lead scoring, compliant AI outreach &amp; post-contract portal.</div>
      </div>
    </div>
  </div>

  <div class="cover-footer">
    <div>
      <div class="meta-label">Prepared For</div>
      <div class="meta-val">VR Mania Executive &amp; Dev Team</div>
    </div>
    <div>
      <div class="meta-label">Target Markets</div>
      <div class="meta-val">Kuwait (KWD) · UAE (AED) · Global</div>
    </div>
    <div>
      <div class="meta-label">Architecture Grade</div>
      <div class="meta-val">Enterprise · 60 FPS · Zero-Lag</div>
    </div>
    <div>
      <div class="meta-label">Document Date</div>
      <div class="meta-val">December 2026 · Confidential</div>
    </div>
  </div>
</section>

<!-- ==================== PAGE 2: EXECUTIVE VISION & SYSTEM ARCHITECTURE ==================== -->
<div class="page-header">
  <span>VR MANIA LABS · TECHNICAL ARCHITECTURE &amp; CONCEPTION REPORT</span>
  <span>SECTION 01–02 · ARCHITECTURE &amp; PERFORMANCE</span>
</div>

<section class="section">
  <div class="section-tag">01 / Executive Vision &amp; Strategic Differentiation</div>
  <h2>The "Piece-of-Cake" Psychological Effect</h2>
  <p>
    Conventional software agency websites rely on static text, generic screenshots, and slow "Contact Us" forms—failing to differentiate technical mastery. <strong>VR Mania Labs</strong> is engineered as a <strong>live interactive proof-of-capability engine</strong>: within 10 seconds of arrival, any business owner sees VR Mania's real live systems in a built-in browser and watches an embedded AI LLM architect a clickable, branded UI/UX prototype of <em>their own business</em>.
  </p>

  <div class="grid-4 avoid-break">
    <div class="box">
      <div class="kpi-num">4–6s</div>
      <div class="kpi-label">AI Prototype Stream</div>
    </div>
    <div class="box">
      <div class="kpi-num">60 FPS</div>
      <div class="kpi-label">Mobile &amp; Desktop Target</div>
    </div>
    <div class="box">
      <div class="kpi-num">0 KB</div>
      <div class="kpi-label">Exportable Code Exposed</div>
    </div>
    <div class="box">
      <div class="kpi-num">25+</div>
      <div class="kpi-label">Normalized DB Tables</div>
    </div>
  </div>

  <div class="callout avoid-break">
    <strong>Core Commercial Rule:</strong> Every interactive experience on the platform (Live AI Prototype, Adaptive Industry Selector, Connected G Café Sandbox, Health Check, ROI Calculator, Project Builder) feeds directly into a single central <strong>Pricing Engine (KWD / AED)</strong> and <strong>CRM Pipeline</strong>—eliminating disconnected tools and maximizing lead-to-contract velocity.
  </div>
</section>

<section class="section">
  <div class="section-tag">02 / High-Level System Architecture</div>
  <h2>Server-First Edge Platform &amp; AI Orchestration</h2>
  <p>
    To guarantee <strong>zero lag on mobile (mid-range Android/iOS on 4G)</strong> while delivering Active Theory / Resn studio polish and real-time LLM generation, the platform uses a <strong>Server-First Next.js App Router (RSC)</strong> architecture backed by PostgreSQL (Supabase), Redis rate limiting, and streaming LLM structured compilation.
  </p>

  <!-- INLINE SVG SYSTEM ARCHITECTURE DIAGRAM -->
  <div class="diagram-wrap avoid-break">
    <svg viewBox="0 0 760 275" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Consolas, Segoe UI, sans-serif">
      <defs>
        <linearGradient id="gCyan" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#751FFF"/>
          <stop offset="55%" stop-color="#0066FF"/>
          <stop offset="100%" stop-color="#00E5FF"/>
        </linearGradient>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#00E5FF"/>
        </marker>
      </defs>

      <!-- Layer 1: Client Edge -->
      <rect x="14" y="14" width="732" height="54" rx="10" fill="#111629" stroke="#00E5FF" stroke-opacity="0.45"/>
      <text x="28" y="34" fill="#00E5FF" font-size="9" font-weight="bold">CLIENT EDGE LAYER (DESKTOP 1440px · MOBILE 390px · AR RTL / EN LTR · DARK/LIGHT · 60 FPS)</text>
      <rect x="28" y="42" width="160" height="19" rx="5" fill="#1b2440"/><text x="108" y="55" fill="#e2e8f0" font-size="8.5" text-anchor="middle">Adaptive Site &amp; Navigator</text>
      <rect x="198" y="42" width="175" height="19" rx="5" fill="#2a1a4e" stroke="#751FFF"/><text x="285" y="55" fill="#e9d5ff" font-size="8.5" text-anchor="middle">AI UI/UX Viewer + X-Ray</text>
      <rect x="383" y="42" width="170" height="19" rx="5" fill="#1b2440"/><text x="468" y="55" fill="#e2e8f0" font-size="8.5" text-anchor="middle">9-Step Builder &amp; Sandbox</text>
      <rect x="563" y="42" width="170" height="19" rx="5" fill="#1b2440"/><text x="648" y="55" fill="#e2e8f0" font-size="8.5" text-anchor="middle">CRM Admin &amp; Client Portal</text>

      <!-- Arrows down -->
      <line x1="180" y1="68" x2="180" y2="92" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrow)"/>
      <line x1="380" y1="68" x2="380" y2="92" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrow)"/>
      <line x1="580" y1="68" x2="580" y2="92" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrow)"/>

      <!-- Layer 2: Next.js App Server & Security Gateway -->
      <rect x="14" y="94" width="732" height="72" rx="10" fill="#101526" stroke="#0066FF" stroke-width="1.2"/>
      <text x="28" y="113" fill="#60A5FA" font-size="9" font-weight="bold">NEXT.JS APP ROUTER (RSC) &amp; API SECURITY GATEWAY (GCC EDGE · VERCEL / CLOUDFLARE)</text>
      <rect x="28" y="122" width="155" height="34" rx="6" fill="#172038" stroke="#38BDF8" stroke-opacity="0.4"/>
      <text x="105" y="136" fill="#fff" font-size="8.5" font-weight="bold" text-anchor="middle">RBAC Auth &amp; Rate Limit</text>
      <text x="105" y="149" fill="#94a3b8" font-size="7.5" text-anchor="middle">Upstash Redis · Session JWT</text>

      <rect x="193" y="122" width="180" height="34" rx="6" fill="#231645" stroke="#A855F7" stroke-opacity="0.7"/>
      <text x="283" y="136" fill="#fff" font-size="8.5" font-weight="bold" text-anchor="middle">AI AST Compiler Engine</text>
      <text x="283" y="149" fill="#d8b4fe" font-size="7.5" text-anchor="middle">Gemini 2.5 Flash/Pro · Schema Lock</text>

      <rect x="383" y="122" width="168" height="34" rx="6" fill="#172038" stroke="#38BDF8" stroke-opacity="0.4"/>
      <text x="467" y="136" fill="#fff" font-size="8.5" font-weight="bold" text-anchor="middle">Pricing &amp; Preview Engine</text>
      <text x="467" y="149" fill="#94a3b8" font-size="7.5" text-anchor="middle">Deps · KWD/AED · /preview/[id]</text>

      <rect x="561" y="122" width="172" height="34" rx="6" fill="#172038" stroke="#38BDF8" stroke-opacity="0.4"/>
      <text x="647" y="136" fill="#fff" font-size="8.5" font-weight="bold" text-anchor="middle">Audit &amp; Proposal Engine</text>
      <text x="647" y="149" fill="#94a3b8" font-size="7.5" text-anchor="middle">Health Check · PDF · Events</text>

      <!-- Arrows down -->
      <line x1="140" y1="166" x2="140" y2="192" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrow)"/>
      <line x1="380" y1="166" x2="380" y2="192" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrow)"/>
      <line x1="620" y1="166" x2="620" y2="192" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrow)"/>

      <!-- Layer 3: Data, Sandbox & Automation -->
      <rect x="14" y="194" width="236" height="68" rx="10" fill="#0f1b24" stroke="#10B981" stroke-opacity="0.6"/>
      <text x="28" y="213" fill="#34D399" font-size="8.8" font-weight="bold">POSTGRESQL (SUPABASE + DRIZZLE)</text>
      <text x="28" y="229" fill="#cbd5e1" font-size="8">• 25+ Tables + Row-Level Security (RLS)</text>
      <text x="28" y="242" fill="#cbd5e1" font-size="8">• Prototypes AST, Leads, Quotes, Audits</text>
      <text x="28" y="255" fill="#cbd5e1" font-size="8">• Object Storage (Client Logos &amp; PDFs)</text>

      <rect x="262" y="194" width="236" height="68" rx="10" fill="#1c1528" stroke="#A855F7" stroke-opacity="0.6"/>
      <text x="276" y="213" fill="#C084FC" font-size="8.8" font-weight="bold">AUTOMATION &amp; INTEGRATIONS</text>
      <text x="276" y="229" fill="#cbd5e1" font-size="8">• n8n Workflows (Lead Alerts &amp; Follow-ups)</text>
      <text x="276" y="242" fill="#cbd5e1" font-size="8">• WhatsApp Business API &amp; Transactional Email</text>
      <text x="276" y="255" fill="#cbd5e1" font-size="8">• PostHog Analytics · Sentry Error Tracking</text>

      <rect x="510" y="194" width="236" height="68" rx="10" fill="#231a12" stroke="#F59E0B" stroke-opacity="0.65"/>
      <text x="524" y="213" fill="#FBBF24" font-size="8.8" font-weight="bold">ISOLATED SANDBOX BOUNDARY</text>
      <text x="524" y="229" fill="#cbd5e1" font-size="8">• Ephemeral Demo Data (Menu→POS→KDS)</text>
      <text x="524" y="242" fill="#cbd5e1" font-size="8">• ZERO Access to Real G Café Prod POS</text>
      <text x="524" y="255" fill="#cbd5e1" font-size="8">• Masked Private URLs · View-Only Guard</text>
    </svg>
  </div>
  <div class="diagram-caption">Figure 1 — End-to-End Platform Architecture &amp; Production/Sandbox Isolation</div>
</section>

<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · TECHNICAL ARCHITECTURE &amp; CONCEPTION REPORT</span>
  <span>SECTION 02 · STACK &amp; ZERO-LAG PERFORMANCE BUDGET</span>
</div>

<section class="section">
  <div class="section-tag">02B / Engineering Stack &amp; 60 FPS Performance Budget</div>
  <h2>Technology Stack &amp; Zero-Lag Performance Guarantee</h2>
  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:19%">Layer</th>
        <th style="width:27%">Selected Technology</th>
        <th style="width:54%">Senior Engineering Rationale &amp; Performance Guarantee</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Frontend Core</strong></td>
        <td>Next.js 15+ (App Router, RSC) + TypeScript</td>
        <td>Server Components render marketing &amp; SEO pages as HTML with minimal client JS (&lt; 25 KB page chunk); interactive islands hydrate only where needed.</td>
      </tr>
      <tr>
        <td><strong>Styling &amp; Motion</strong></td>
        <td>Tailwind CSS v4 + GPU CSS Transitions</td>
        <td>Zero CSS-in-JS runtime overhead; animations strictly limited to GPU-composited <code>transform</code> &amp; <code>opacity</code> for locked 60 FPS on mobile.</td>
      </tr>
      <tr>
        <td><strong>3D &amp; Visuals</strong></td>
        <td>CSS 3D Perspective + Canvas 2D (Mobile-Capped) + Rive</td>
        <td>Avoids heavy Three.js/Spline WebGL shaders that overheat phones; particle canvas caps DPR at 1.5 and pauses on hidden tabs / reduced motion.</td>
      </tr>
      <tr>
        <td><strong>AI LLM Engine</strong></td>
        <td>Gemini 2.5 Flash (Primary) / Pro (Complex)</td>
        <td>Native structured JSON output + fast 2–5s streaming + elite Arabic/English bilingual quality at ~\$0.003–\$0.015 per generated prototype.</td>
      </tr>
      <tr>
        <td><strong>Database &amp; ORM</strong></td>
        <td>PostgreSQL (Supabase) + Drizzle ORM</td>
        <td>Type-safe SQL with ultra-fast serverless cold starts, native Row-Level Security (RLS), JSONB for AI AST blueprints, and automated point-in-time backups.</td>
      </tr>
      <tr>
        <td><strong>Rate Limit &amp; Cache</strong></td>
        <td>Upstash Redis + Edge CDN (GCC POPs)</td>
        <td>Protects LLM API budget (IP/session quotas) and serves cached pages &amp; previews with &lt; 80 ms TTFB across Kuwait and UAE.</td>
      </tr>
      <tr>
        <td><strong>Automation &amp; QA</strong></td>
        <td>n8n + Playwright + PostHog + Sentry</td>
        <td>Self-hostable CRM workflows, automated E2E desktop/mobile verification, funnel analytics, and real-time production error telemetry.</td>
      </tr>
    </tbody>
  </table>

  <h3>Strict Mobile &amp; Desktop Performance Budget (60 FPS Target)</h3>
  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:28%">Performance Metric</th>
        <th style="width:22%">Target Budget</th>
        <th style="width:50%">Enforcement Mechanism</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Initial Page JS (Marketing)</strong></td><td><code>&lt; 25 KB</code> page chunk</td><td>React Server Components by default; leaf-only <code>"use client"</code> islands.</td></tr>
      <tr><td><strong>First Contentful Paint (GCC 4G)</strong></td><td><code>&lt; 1.0 s</code></td><td>Edge CDN caching (Dubai/Kuwait POPs) + self-hosted variable fonts via <code>next/font</code>.</td></tr>
      <tr><td><strong>Media Format &amp; Sizing</strong></td><td>AVIF / WebP only</td><td><code>next/image</code> automatic responsive compression; lazy-loaded iframes (0-lag snapshot default).</td></tr>
      <tr><td><strong>Runtime Frame Rate</strong></td><td>Locked <code>60 FPS</code></td><td>GPU-only <code>transform/opacity</code> transitions; mobile DPR cap 1.5; auto-pause on hidden tab.</td></tr>
    </tbody>
  </table>
</section>

<!-- ==================== PAGE 3: LIVE AI UI/UX PROTOTYPE ENGINE ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · TECHNICAL ARCHITECTURE &amp; CONCEPTION REPORT</span>
  <span>SECTION 03 · LIVE AI UI/UX PROTOTYPE FORGE</span>
</div>

<section class="section">
  <div class="section-tag">03 / Built-in AI LLM UI/UX Generator ("From Another World")</div>
  <h2>Hybrid Design-System-Guided AI Compiler</h2>
  <p>
    Allowing an LLM to write raw HTML/CSS from scratch causes frequent layout breakage, slow 35-second wait times, poor Arabic RTL support, and easy code theft. Instead, VR Mania Labs implements a <strong>Design-System-Guided AI Compiler</strong>: the LLM streams a strict <strong>Interactive Application AST (JSON Blueprint)</strong> mapped to our curated library of <strong>40+ award-winning, responsive, bilingual React components</strong>.
  </p>

  <!-- INLINE SVG AI COMPILER PIPELINE -->
  <div class="diagram-wrap avoid-break">
    <svg viewBox="0 0 760 155" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Consolas, Segoe UI, sans-serif">
      <defs>
        <marker id="arr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#00E5FF"/>
        </marker>
      </defs>
      <rect x="12" y="20" width="128" height="92" rx="10" fill="#151b30" stroke="#00E5FF" stroke-opacity="0.5"/>
      <text x="76" y="42" fill="#00E5FF" font-size="8.5" font-weight="bold" text-anchor="middle">1. CLIENT BRIEF</text>
      <text x="76" y="60" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Business Name</text>
      <text x="76" y="74" fill="#e2e8f0" font-size="7.8" text-anchor="middle">2-Line Vision (AR/EN)</text>
      <text x="76" y="88" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Optional Logo Upload</text>
      <text x="76" y="102" fill="#94a3b8" font-size="7.2" text-anchor="middle">(Palette Extracted)</text>

      <line x1="140" y1="66" x2="162" y2="66" stroke="#00E5FF" stroke-width="1.5" marker-end="url(#arr2)"/>

      <rect x="164" y="20" width="136" height="92" rx="10" fill="#1d1438" stroke="#751FFF"/>
      <text x="232" y="42" fill="#C084FC" font-size="8.5" font-weight="bold" text-anchor="middle">2. LLM ORCHESTRATOR</text>
      <text x="232" y="60" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Redis Quota Check</text>
      <text x="232" y="74" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Gemini 2.5 Flash/Pro</text>
      <text x="232" y="88" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Zod JSON Schema Lock</text>
      <text x="232" y="102" fill="#94a3b8" font-size="7.2" text-anchor="middle">Streaming SSE (3–6s)</text>

      <line x1="300" y1="66" x2="322" y2="66" stroke="#00E5FF" stroke-width="1.5" marker-end="url(#arr2)"/>

      <rect x="324" y="20" width="136" height="92" rx="10" fill="#151b30" stroke="#0066FF"/>
      <text x="392" y="42" fill="#60A5FA" font-size="8.5" font-weight="bold" text-anchor="middle">3. AST COMPILER</text>
      <text x="392" y="60" fill="#e2e8f0" font-size="7.8" text-anchor="middle">40+ Luxury UI Blocks</text>
      <text x="392" y="74" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Live Cart / Booking</text>
      <text x="392" y="88" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Curated Stock Imagery</text>
      <text x="392" y="102" fill="#94a3b8" font-size="7.2" text-anchor="middle">Bound to KWD/AED DB</text>

      <line x1="460" y1="66" x2="482" y2="66" stroke="#00E5FF" stroke-width="1.5" marker-end="url(#arr2)"/>

      <rect x="484" y="20" width="132" height="92" rx="10" fill="#10252b" stroke="#00E5FF"/>
      <text x="550" y="42" fill="#00E5FF" font-size="8.5" font-weight="bold" text-anchor="middle">4. LOCKED STAGE</text>
      <text x="550" y="60" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Clickable Multi-Page</text>
      <text x="550" y="74" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Desktop / Mobile / POS</text>
      <text x="550" y="88" fill="#e2e8f0" font-size="7.8" text-anchor="middle">X-Ray Blueprint Toggle</text>
      <text x="550" y="102" fill="#FBBF24" font-size="7.2" text-anchor="middle">Signed Token · No Export</text>

      <line x1="616" y1="66" x2="638" y2="66" stroke="#00E5FF" stroke-width="1.5" marker-end="url(#arr2)"/>

      <rect x="640" y="20" width="108" height="92" rx="10" fill="#11281d" stroke="#10B981"/>
      <text x="694" y="42" fill="#34D399" font-size="8.5" font-weight="bold" text-anchor="middle">5. CONVERSION</text>
      <text x="694" y="60" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Unlock Full Views</text>
      <text x="694" y="74" fill="#e2e8f0" font-size="7.8" text-anchor="middle">PDF Proposal</text>
      <text x="694" y="88" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Auto Hot Lead</text>
      <text x="694" y="102" fill="#34D399" font-size="7.2" text-anchor="middle">Sales Alert (5m)</text>

      <text x="380" y="140" fill="#94a3b8" font-size="7.8" text-anchor="middle">Streaming Telemetry HUD: "Analyzing sector... Synthesizing brand tokens... Generating 4 interactive views... Mapping KWD/AED pricing..."</text>
    </svg>
  </div>
  <div class="diagram-caption">Figure 2 — Real-Time AI UI/UX Prototype Compiler &amp; Lead Conversion Pipeline</div>

  <h3>Comparison: Raw LLM Code Generation vs. Guided AST Compiler</h3>
  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:22%">Dimension</th>
        <th style="width:36%">Raw HTML/React LLM Generation</th>
        <th style="width:42%">VR Mania Guided AST Compiler (Recommended)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Generation Speed</strong></td>
        <td>25–45 seconds (high bounce rate)</td>
        <td><strong>3–6 seconds</strong> via streaming JSON tokens</td>
      </tr>
      <tr>
        <td><strong>Visual &amp; RTL Quality</strong></td>
        <td>Unpredictable; frequent broken RTL &amp; mobile clipping</td>
        <td><strong>100% Awwwards-grade</strong> across EN LTR, AR RTL &amp; 390px mobile</td>
      </tr>
      <tr>
        <td><strong>Interactivity</strong></td>
        <td>Mostly static buttons or buggy JS</td>
        <td><strong>Real working</strong> navigation, carts, booking slots, filters &amp; dark/light mode</td>
      </tr>
      <tr>
        <td><strong>Anti-Theft Protection</strong></td>
        <td>Clean HTML/Tailwind easily copied via DevTools</td>
        <td><strong>Proprietary runtime renderer</strong> — copied DOM is unusable outside platform</td>
      </tr>
      <tr>
        <td><strong>Cost per 1,000 Demos</strong></td>
        <td>\$120 – \$350+ (heavy output tokens)</td>
        <td><strong>\$4 – \$15</strong> (compact validated JSON schema)</td>
      </tr>
      <tr>
        <td><strong>Pricing Accuracy</strong></td>
        <td>Disconnected from real agency prices</td>
        <td>Every block has a <code>featureId</code> directly tied to KWD/AED Pricing Engine</td>
      </tr>
    </tbody>
  </table>

  <div class="page-break"></div>
  <div class="page-header">
    <span>VR MANIA LABS · TECHNICAL ARCHITECTURE &amp; CONCEPTION REPORT</span>
    <span>SECTION 03B · AST CONTRACT &amp; X-RAY MODE</span>
  </div>
  <h3>Structured Prototype AST Contract (Validated via Zod)</h3>
  <pre class="avoid-break">{
  "prototypeId": "proto_9f82a1",
  "brand": { "name": "Saffron House Kuwait", "industry": "restaurants", "locale": "both",
             "palette": { "primary": "#D4AF37", "secondary": "#0EA5E9", "surface": "#090A0F" },
             "designStyle": "luxury", "fontTone": "editorial" },
  "pages": [
    { "slug": "home", "title": { "en": "Home", "ar": "الرئيسية" },
      "blocks": [
        { "type": "hero_cinematic", "featureId": "web-custom-ui", "props": { "headline": "...", "cta": "Reserve Table" } },
        { "type": "interactive_menu_grid", "featureId": "rest-qr-menu", "props": { "items": [ /* AI-generated real dishes & KWD prices */ ] } },
        { "type": "booking_scheduler", "featureId": "web-booking", "props": { "slots": ["19:00","20:30","22:00"] } }
      ] },
    { "slug": "menu", "gated": false, "blocks": [ /* Full clickable cart & modifiers */ ] },
    { "slug": "pos",  "gated": true,  "blocks": [ /* Unlocked after WhatsApp/Email capture */ ] }
  ],
  "xrayMeta": { "stack": ["Next.js Edge", "PostgreSQL", "KNET Gateway"], "estimatedSetupKwd": 1850, "weeks": 4 }
}</pre>

  <div class="grid-2 avoid-break">
    <div class="box">
      <div class="box-title">Signature Feature: "X-Ray Engineering Mode"</div>
      <p style="font-size:8.4pt;margin:0">
        A glowing cyan toggle inside the Navigator flips the live AI prototype into an architectural wireframe overlay—revealing the exact microservices, database tables, payment gateways (KNET/Apple Pay), and KWD/AED cost behind every section. Proves deep engineering authority instantly.
      </p>
    </div>
    <div class="box">
      <div class="box-title">Smart Conversion Gate (Post-Wow Capture)</div>
      <p style="font-size:8.4pt;margin:0">
        Pages 1–2 (Home + Interactive Menu/Services) are <strong>100% free with zero signup</strong>. Unlocking Mobile App view, POS view, Shareable Link, or Branded PDF prompts for WhatsApp/Email—automatically creating a <strong>Hot Lead (85+/100)</strong> in CRM with the full prototype attached.
      </p>
    </div>
  </div>
</section>

<!-- ==================== PAGE 4: 4-LAYER ANTI-THEFT & IP PROTECTION ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · TECHNICAL ARCHITECTURE &amp; CONCEPTION REPORT</span>
  <span>SECTION 04 · ANTI-THEFT &amp; IP PROTECTION</span>
</div>

<section class="section">
  <div class="section-tag">04 / Anti-Theft &amp; Intellectual Property Protection</div>
  <h2>"Inspect Only — Never Download" 4-Layer Security Architecture</h2>
  <p>
    A critical executive requirement is ensuring visitors can freely navigate and experience generated prototypes inside VR Mania Labs, while preventing code theft, file downloads, or unauthorized reuse. Because any standard browser renders DOM nodes, true protection requires <strong>defense-in-depth</strong> rather than superficial right-click scripts alone.
  </p>

  <div class="diagram-wrap avoid-break">
    <svg viewBox="0 0 760 190" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Consolas, Segoe UI, sans-serif">
      <!-- 4 concentric/stacked defense layers -->
      <rect x="16" y="14" width="728" height="36" rx="8" fill="#172038" stroke="#00E5FF"/>
      <text x="30" y="30" fill="#00E5FF" font-size="8.5" font-weight="bold">LAYER 1 · SERVER SESSION &amp; ZERO-EXPORT POLICY</text>
      <text x="30" y="43" fill="#cbd5e1" font-size="7.8">Signed HttpOnly JWT (30-min TTL) · No HTML/React/ZIP export endpoints · Strict CORS &amp; Origin Lock · Mandatory noindex/nofollow</text>

      <rect x="16" y="58" width="728" height="36" rx="8" fill="#1e1538" stroke="#751FFF"/>
      <text x="30" y="74" fill="#C084FC" font-size="8.5" font-weight="bold">LAYER 2 · PROPRIETARY COMPILED AST RUNTIME (ANTI-SCRAPE)</text>
      <text x="30" y="87" fill="#cbd5e1" font-size="7.8">Client receives opaque AST chunks rendered by minified React runtime · Scraped DOM loses all state, routing, responsive grids &amp; APIs</text>

      <rect x="16" y="102" width="728" height="36" rx="8" fill="#10242d" stroke="#0066FF"/>
      <text x="30" y="118" fill="#60A5FA" font-size="8.5" font-weight="bold">LAYER 3 · VIEWPORT DETERRENTS &amp; FORENSIC WATERMARKING</text>
      <text x="30" y="131" fill="#cbd5e1" font-size="7.8">Blocked context-menu, Ctrl+S / Ctrl+U, image drag &amp; print CSS · Dynamic diagonal SVG watermark stamped with Session ID &amp; Timestamp</text>

      <rect x="16" y="146" width="728" height="34" rx="8" fill="#261b10" stroke="#F59E0B" stroke-dasharray="4 3"/>
      <text x="30" y="161" fill="#FBBF24" font-size="8.5" font-weight="bold">LAYER 4 (OPTIONAL ENTERPRISE VIP TIER) · ZERO-DOM CLOUD BROWSER STREAM</text>
      <text x="30" y="173" fill="#fde68a" font-size="7.8">Headless Chromium on GPU/CPU container streamed via WebRTC video → 0 bytes of HTML/CSS ever reach the client browser (reserved for VIP deals)</text>
    </svg>
  </div>
  <div class="diagram-caption">Figure 3 — 4-Layer Anti-Theft Architecture (Layers 1–3 included in standard 0-lag build; Layer 4 optional for VIP contracts)</div>

  <h3>Protection of Internal Live Systems (G Café POS Governance)</h3>
  <div class="callout-warn avoid-break">
    <strong>Strict Production Isolation Policy:</strong> Live internal operational systems (such as <strong>G Café Production POS</strong>) are <strong>never</strong> connected to the public showcase via live iframes or exposed URLs. Their real domain and credentials are completely absent from frontend bundles; visitors inspect a curated, high-resolution <strong>Read-Only View</strong> masked as <code>private://g-cafe-pos.internal</code>, while interactive order testing is routed exclusively to our isolated in-memory <strong>Sandbox Simulator</strong>.
  </div>

  <h3>AI Cost &amp; Abuse Protection Controls</h3>
  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:26%">Threat Vector</th>
        <th style="width:74%">Technical Mitigation Implemented on Backend</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>API Quota Drain / Bots</strong></td>
        <td>Upstash Redis sliding-window rate limiter: max <strong>2 free AI prototypes / IP / 24h</strong>; Cloudflare Turnstile silent bot check triggered only on anomalous burst velocity.</td>
      </tr>
      <tr>
        <td><strong>Prompt Injection / Off-Topic</strong></td>
        <td>Strict system prompt boundary + Zod JSON output validation + max 2,500 output tokens cap; rejects non-business prompts gracefully before compilation.</td>
      </tr>
      <tr>
        <td><strong>Price Hallucination</strong></td>
        <td>LLM never invents prices; it outputs <code>featureId[]</code> only. All KWD/AED totals and timelines are computed deterministically by <code>pricing-engine.ts</code> from PostgreSQL.</td>
      </tr>
      <tr>
        <td><strong>Brand / Legal Liability</strong></td>
        <td>Personalized previews (<code>/preview/[slug]</code>) enforce <code>X-Robots-Tag: noindex, nofollow</code> and display a mandatory non-official conceptual prototype disclaimer banner.</td>
      </tr>
    </tbody>
  </table>
</section>

<!-- ==================== PAGE 5: FUNCTIONAL MODULES CONCEPTION ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · TECHNICAL ARCHITECTURE &amp; CONCEPTION REPORT</span>
  <span>SECTION 05–06 · PLATFORM MODULES &amp; CRM ENGINE</span>
</div>

<section class="section">
  <div class="section-tag">05 / Core Functional Modules Conception (Phases 1–6)</div>
  <h2>Interactive Experience, Vitrine &amp; Sales Modules</h2>

  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:22%">Module</th>
        <th style="width:14%">Status</th>
        <th style="width:64%">Functional Conception &amp; Key Technical Details</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. Adaptive Homepage</strong></td>
        <td><span class="badge b-green">BUILT v1</span></td>
        <td>Hero (<em>"What Are We Building Today?"</em>), VR Mania official brand palette (<code>#08090F / #751FFF / #0066FF / #00E5FF</code>), 9 capabilities, 12 industries that dynamically adapt previews, pain points &amp; estimates; AR RTL / EN LTR, Dark/Light, KWD/AED.</td>
      </tr>
      <tr>
        <td><strong>2. Built-in Live Navigator ("Site Vitrine")</strong></td>
        <td><span class="badge b-green">BUILT v1</span></td>
        <td>7 real company projects: <strong>G Café 3D Menu</strong>, <strong>G Café POS (View-Only / Secret URL)</strong>, <strong>Q8 Tech Store</strong>, <strong>VRTech Global</strong>, <strong>VR Mania Flagship</strong>, <strong>Wafra App (Live 390px iPhone)</strong> &amp; <strong>Wafra Shop (Live Merchant Console)</strong>. Dual mode: 0-Lag AVIF Snapshot ↔ Live Interactive Browser + Desktop/Mobile viewport switch.</td>
      </tr>
      <tr>
        <td><strong>3. 9-Step Project Builder &amp; Marketplace</strong></td>
        <td><span class="badge b-green">BUILT v1</span></td>
        <td>Zero-signup wizard: Business info, multi-service select, logo upload with Canvas 2D dominant color extraction, 8 live design styles, +40 features across 7 categories with automatic dependency graph resolution, multi-branch &amp; hardware estimates, Save/Share, WhatsApp payload &amp; branded A4 PDF Proposal.</td>
      </tr>
      <tr>
        <td><strong>4. Connected Live Sandbox Center</strong></td>
        <td><span class="badge b-green">BUILT v1</span></td>
        <td>Fully isolated interactive simulation proving end-to-end integration: <strong>QR Menu Order → Cloud POS Queue → Kitchen Display (KDS) → Automatic Ingredient Deduction → Live BI Revenue</strong> + Q8 Tech Store KNET checkout &amp; stock sync.</td>
      </tr>
      <tr>
        <td><strong>5. Grounded AI Consultant</strong></td>
        <td><span class="badge b-blue">v1 → LLM v2</span></td>
        <td>Parses EN/AR business needs and outputs 3 grounded tiers (<strong>Essential / Growth / Complete Digital Ecosystem</strong>) with rationale, deferrable Phase-2 features, exact KWD/AED pricing, and 1-click transfer to Project Builder.</td>
      </tr>
      <tr>
        <td><strong>6. Smart Diagnostic Tools</strong></td>
        <td><span class="badge b-green">BUILT v1</span></td>
        <td><strong>Real Website Health Check</strong> (<code>POST /api/health-check</code> with SSRF IP guard measuring real TTFB, HTTPS/HSTS/CSP, mobile viewport, SEO tags &amp; image alt ratio) + <strong>Transparent ROI Calculator</strong> (delivery fee savings + automation hours with explicit non-guarantee assumptions).</td>
      </tr>
    </tbody>
  </table>
</section>

<section class="section">
  <div class="section-tag">06 / Client Acquisition Engine, CRM &amp; Client Portal (Phases 7–9)</div>
  <h2>Automated B2B Lead Generation &amp; Post-Sale Delivery OS</h2>

  <div class="grid-2 avoid-break">
    <div class="box">
      <div class="box-title">Dynamic Client Preview Engine (<code>/preview/[slug]</code>)</div>
      <ul>
        <li>Single dynamic Next.js route backed by central PostgreSQL—generates 1,000+ personalized client landing pages with zero duplicate codebases.</li>
        <li>Pre-populated with prospect's company name, industry, branch count, tailored growth opportunities, multi-device mockups &amp; live module toggles.</li>
        <li>Automatically tracks <strong>Engagement Events</strong> (visits, demo clicks, feature changes, quote/meeting requests) into CRM and triggers real-time sales alerts.</li>
      </ul>
    </div>
    <div class="box">
      <div class="box-title">100-Point Lead Scoring &amp; Compliant Outreach</div>
      <ul>
        <li>Configurable admin weights: <strong>Need (30) + Digital Gap (25) + Service Fit (20) + Business Size (15) + Reachability (10)</strong> → Hot (80+), Warm (60–79), Cold (40–59), Low (&lt;40).</li>
        <li>CSV/Excel &amp; sanctioned directory import retaining source &amp; collection timestamp.</li>
        <li>AI personalized EN/AR outreach drafts require <strong>mandatory human approval</strong> before sending, enforce opt-out footers, and block duplicate spam.</li>
      </ul>
    </div>
  </div>

  <div class="box avoid-break" style="margin-top:8px">
    <div class="box-title">Post-Contract Client Portal (Phase 9) &amp; 10-Stage Sales Pipeline</div>
    <p style="font-size:8.4pt;margin-bottom:5px">
      <strong>Sales Pipeline:</strong> <span class="mono">New Lead → Qualified → Preview Generated → Contacted → Interested → Meeting Booked → Quotation Sent → Negotiation → Won / Lost</span>.
    </p>
    <p style="font-size:8.4pt;margin:0">
      Once a deal moves to <strong>Won</strong>, the system provisions a dedicated Client Portal account giving the client visibility into: <strong>Project Progress %, Milestones, Staging Demos, Interactive Design Approvals (Approve / Request Revision), Contracts, Invoices &amp; Payment Status, Hosting/Subscription Renewals, Training Videos, and Support/Change Tickets.</strong>
    </p>
  </div>
</section>

<!-- ==================== PAGE 6: DATABASE SCHEMA & API CONTRACTS ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · TECHNICAL ARCHITECTURE &amp; CONCEPTION REPORT</span>
  <span>SECTION 07 · DATABASE SCHEMA &amp; API SPECIFICATION</span>
</div>

<section class="section">
  <div class="section-tag">07 / Database Architecture (PostgreSQL + Drizzle ORM)</div>
  <h2>25-Table Normalized Relational &amp; JSONB Schema</h2>
  <p>
    Designed for strict multi-tenant data isolation via PostgreSQL <strong>Row-Level Security (RLS)</strong>, fast indexed lookups on slugs/scores, and flexible <code>JSONB</code> columns for AI-generated prototype ASTs and bilingual copy.
  </p>

  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:20%">Domain Group</th>
        <th style="width:32%">Tables</th>
        <th style="width:48%">Key Columns, Constraints &amp; Indexing Strategy</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. Identity &amp; RBAC</strong></td>
        <td><code>users</code>, <code>roles</code>, <code>permissions</code>, <code>audit_logs</code></td>
        <td>UUID PKs, email unique index, role FK (7 roles), immutable append-only <code>audit_logs</code> (actor, action, entity, ip, diff JSONB).</td>
      </tr>
      <tr>
        <td><strong>2. Catalog &amp; Pricing</strong></td>
        <td><code>industries</code>, <code>services</code>, <code>features</code>, <code>feature_dependencies</code>, <code>pricing_rules</code>, <code>templates</code>, <code>components</code></td>
        <td>Bilingual JSONB (<code>{en, ar}</code>), KWD base setup/monthly decimals, AED FX rate, <code>is_available</code> flag, composite PK on <code>(feature_id, requires_feature_id)</code>.</td>
      </tr>
      <tr>
        <td><strong>3. Builder &amp; AI Forge</strong></td>
        <td><code>project_configurations</code>, <code>ai_prototypes</code>, <code>ai_usage_logs</code>, <code>demo_sessions</code></td>
        <td><code>share_token</code> unique index, <code>ast_blueprint</code> JSONB, <code>expires_at</code> TTL, <code>token_cost_usd</code> tracking, ephemeral sandbox session isolation.</td>
      </tr>
      <tr>
        <td><strong>4. Acquisition &amp; CRM</strong></td>
        <td><code>businesses</code>, <code>leads</code>, <code>client_previews</code>, <code>campaigns</code>, <code>communications</code>, <code>engagement_events</code></td>
        <td><code>slug</code> unique index on <code>client_previews</code>, configurable score weights JSON, <code>opt_out</code> boolean on leads, time-series index on <code>engagement_events(lead_id, created_at)</code>.</td>
      </tr>
      <tr>
        <td><strong>5. Delivery &amp; Finance</strong></td>
        <td><code>customers</code>, <code>quotations</code>, <code>projects</code>, <code>milestones</code>, <code>invoices</code>, <code>subscriptions</code>, <code>support_tickets</code></td>
        <td>Quotation approval status (<code>draft | reviewed | approved</code>), milestone design approval timestamps, external payment gateway ref IDs (zero card PAN storage).</td>
      </tr>
    </tbody>
  </table>

  <div class="avoid-break">
  <h3>Core Backend API &amp; Server Action Contracts</h3>
  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:11%">Method</th>
        <th style="width:31%">Endpoint</th>
        <th style="width:20%">Auth / Guard</th>
        <th style="width:38%">Responsibility &amp; Output</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><span class="badge b-purple">POST</span></td>
        <td><code>/api/ai/prototype/stream</code></td>
        <td>Redis IP Quota (2/day)</td>
        <td>Streams Zod-validated interactive multi-page UI/UX AST JSON + X-Ray metadata (SSE).</td>
      </tr>
      <tr>
        <td><span class="badge b-purple">POST</span></td>
        <td><code>/api/ai/consultant</code></td>
        <td>Rate Limited</td>
        <td>Grounded 3-tier architecture recommendation strictly bound to live DB features &amp; pricing.</td>
      </tr>
      <tr>
        <td><span class="badge b-blue">POST</span></td>
        <td><code>/api/pricing/calculate</code></td>
        <td>Public</td>
        <td>Deterministic dependency resolution + setup/monthly/hardware/timeline calculation (KWD/AED).</td>
      </tr>
      <tr>
        <td><span class="badge b-blue">POST</span></td>
        <td><code>/api/health-check</code></td>
        <td>SSRF Guard + Quota</td>
        <td>Real public URL diagnostic: TTFB, HTTPS/HSTS/CSP, mobile viewport, SEO &amp; accessibility.</td>
      </tr>
      <tr>
        <td><span class="badge b-green">POST</span></td>
        <td><code>/api/previews</code></td>
        <td>Sales / Admin RBAC</td>
        <td>Generates personalized <code>/preview/[slug]</code> from lead data or bulk CSV import.</td>
      </tr>
      <tr>
        <td><span class="badge b-blue">POST</span></td>
        <td><code>/api/events/track</code></td>
        <td>Signed Session</td>
        <td>Logs preview visit, demo click, quote or meeting request into CRM + triggers n8n alert.</td>
      </tr>
      <tr>
        <td><span class="badge b-amber">POST</span></td>
        <td><code>/api/proposals/pdf</code></td>
        <td>Session / Lead Gate</td>
        <td>Renders official branded A4 PDF proposal with validity window, terms &amp; exclusions.</td>
      </tr>
      <tr>
        <td><span class="badge b-dark">PATCH</span></td>
        <td><code>/api/admin/catalog/[id]</code></td>
        <td>Super Admin RBAC</td>
        <td>Updates feature availability &amp; KWD pricing live across all platform modules + audit log.</td>
      </tr>
    </tbody>
  </table>
  </div>
</section>

<!-- ==================== PAGE 7: SECURITY, ECONOMICS & ROADMAP ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · TECHNICAL ARCHITECTURE &amp; CONCEPTION REPORT</span>
  <span>SECTION 08–09 · SECURITY, COSTS &amp; EXECUTION ROADMAP</span>
</div>

<section class="section">
  <div class="section-tag">08 / Security, RBAC Matrix &amp; Compliance</div>
  <h2>Enterprise Governance &amp; Role-Based Access Control</h2>

  <table class="avoid-break">
    <thead>
      <tr>
        <th>Role</th>
        <th>CRM &amp; Leads</th>
        <th>Pricing / Catalog</th>
        <th>AI Config &amp; Outreach</th>
        <th>Finance / Quotes</th>
        <th>Client Portal</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Super Admin</strong></td><td>Full</td><td>Full + Audit</td><td>Full + Budget Caps</td><td>Full</td><td>Full</td></tr>
      <tr><td><strong>Sales Manager</strong></td><td>Full Team</td><td>Read</td><td>Approve Campaigns</td><td>Approve Quotes</td><td>Read</td></tr>
      <tr><td><strong>Sales Employee</strong></td><td>Assigned Leads</td><td>Read</td><td>Draft Only</td><td>Draft Quotes</td><td>None</td></tr>
      <tr><td><strong>Project Manager</strong></td><td>Read Won</td><td>Read</td><td>None</td><td>Milestones</td><td>Full Manage</td></tr>
      <tr><td><strong>Developer</strong></td><td>None</td><td>Read</td><td>Prompts (Staging)</td><td>None</td><td>Deliverables</td></tr>
      <tr><td><strong>Support Team</strong></td><td>None</td><td>Read</td><td>None</td><td>None</td><td>Tickets Only</td></tr>
      <tr><td><strong>Client</strong></td><td>None</td><td>Public</td><td>None</td><td>Own Invoices</td><td>Own Project (RLS)</td></tr>
    </tbody>
  </table>

  <div class="grid-2 avoid-break">
    <div class="box">
      <div class="box-title">Mandatory Security Baseline</div>
      <ul>
        <li>HTTPS + HSTS + strict CSP + <code>X-Content-Type-Options</code>.</li>
        <li>PCI-DSS compliant payments via <strong>UPayments / MyFatoorah / Tap / Stripe</strong>—zero card data stored in DB.</li>
        <li>Validated file uploads (MIME + magic-byte check + size limit &lt; 2 MB) for client logos.</li>
        <li>Strict separation of Staging, Sandbox Demo, and Production databases.</li>
      </ul>
    </div>
    <div class="box">
      <div class="box-title">Monthly Infrastructure &amp; LLM Unit Economics</div>
      <ul>
        <li><strong>Hosting (Vercel Pro / Cloudflare):</strong> ~\$20–\$40 / mo</li>
        <li><strong>Database (Supabase Pro):</strong> ~\$25 / mo</li>
        <li><strong>Rate Limit (Upstash Redis):</strong> ~\$0–\$10 / mo</li>
        <li><strong>LLM API (Gemini 2.5 Flash — 5,000 prototypes):</strong> ~\$15–\$45 / mo</li>
        <li><strong>Total Operating Cost:</strong> <strong>~\$60 – \$120 / month</strong> (high margin, zero vendor lock-in).</li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="section-tag">09 / Phased Execution Roadmap &amp; Acceptance Criteria</div>
  <h2>From Current Working v1 to Full AI-Powered Production</h2>

  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:18%">Phase</th>
        <th style="width:15%">Timeline</th>
        <th style="width:67%">Concrete Engineering Deliverables</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Phase 1: Core Platform v1</strong></td>
        <td><span class="badge b-green">COMPLETED</span></td>
        <td>VR Mania brand identity, Adaptive Homepage (AR/EN, KWD/AED, Dark/Light), Built-in Live Navigator (7 real projects including view-only secret G Café POS, Wafra App &amp; Wafra Shop), 9-Step Builder + PDF, Connected Sandbox Demo, Real Health Check API, ROI Calculator, Dynamic <code>/preview/[slug]</code> &amp; Admin CRM UI.</td>
      </tr>
      <tr>
        <td><strong>Phase 2: Live AI Prototype Forge &amp; DB</strong></td>
        <td><span class="badge b-purple">WEEKS 1–2</span></td>
        <td>Provision Supabase PostgreSQL + Drizzle migrations (25 tables) + RBAC Auth; build <strong>40-block AI UI/UX Compiler</strong> powered by Gemini 2.5 Flash/Pro streaming SSE; add <strong>X-Ray Architecture Mode</strong>, <strong>Layers 1–3 Anti-Theft Protection</strong> (signed tokens, dynamic watermark, no-export), Redis rate limiting &amp; post-wow lead capture gate.</td>
      </tr>
      <tr>
        <td><strong>Phase 3: Acquisition Automation &amp; Portal</strong></td>
        <td><span class="badge b-blue">WEEKS 3–5</span></td>
        <td>Connect n8n workflows (instant sales alerts on Hot Leads, compliant follow-up sequences), WhatsApp Business &amp; SMTP outreach approval pipeline, full Client Portal with real file uploads/approvals/invoices, KNET/UPayments payment links, Playwright E2E CI suite &amp; commercial launch.</td>
      </tr>
    </tbody>
  </table>

  <div class="callout-dark avoid-break">
    <strong>Final Production Sign-Off Criteria (Master Plan Section 26):</strong>
    100% functional buttons (zero dead links or fake metrics) · Verified KWD/AED pricing math · Locked 60 FPS on 390px mobile &amp; 1440px desktop · Isolated Sandbox &amp; secret G Café POS URL · Non-downloadable AI Prototype Viewer with watermark &amp; <code>noindex</code> · Full source code ownership, technical documentation &amp; separate Staging/Production environments.
  </div>
</section>

</body>
</html>`;

const htmlPath = path.join(docsDir, "VR_Mania_Labs_Technical_Architecture_Report.html");
fs.writeFileSync(htmlPath, html, "utf8");
console.log("Wrote HTML report:", htmlPath);
