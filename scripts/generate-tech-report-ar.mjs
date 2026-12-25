import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const docsDir = path.join(rootDir, "docs");
fs.mkdirSync(docsDir, { recursive: true });

const logoPath = path.join(rootDir, "public", "brand", "vrmania-logo.png");
const logoBase64 = fs.readFileSync(logoPath).toString("base64");
const logoDataUri = `data:image/png;base64,${logoBase64}`;

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<title>VR Mania Labs — التقرير التقني والمعماري الشامل</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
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
    font-family: "IBM Plex Sans Arabic", "Segoe UI", Tahoma, Arial, sans-serif;
    color: #0f172a;
    background: #ffffff;
    font-size: 8.8pt;
    line-height: 1.52;
    direction: rtl;
  }
  .ltr {
    direction: ltr;
    unicode-bidi: isolate;
    display: inline-block;
  }

  /* COVER PAGE */
  .cover {
    width: 210mm;
    height: 297mm;
    background: #08090f;
    background-image:
      radial-gradient(65% 45% at 85% 12%, rgba(117, 31, 255, 0.34) 0%, transparent 65%),
      radial-gradient(55% 40% at 12% 18%, rgba(0, 229, 255, 0.22) 0%, transparent 60%),
      radial-gradient(60% 45% at 75% 88%, rgba(0, 102, 255, 0.28) 0%, transparent 65%),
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
    font-weight: 700;
    letter-spacing: 1.5px;
    direction: ltr;
  }
  .brand-sub {
    font-size: 8.5pt;
    color: #00e5ff;
    margin-top: 2px;
  }
  .doc-pill {
    font-size: 8.2pt;
    font-weight: 600;
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(0, 229, 255, 0.4);
    background: rgba(0, 229, 255, 0.1);
    color: #00e5ff;
  }
  .cover-hero {
    margin: auto 0;
  }
  .cover-eyebrow {
    font-size: 9pt;
    font-weight: 600;
    color: #00e5ff;
    margin-bottom: 12px;
  }
  .cover h1 {
    font-size: 29pt;
    line-height: 1.2;
    font-weight: 700;
    margin: 0 0 16px 0;
  }
  .gradient-span {
    background: linear-gradient(95deg, #a855f7 0%, #0066ff 35%, #00e5ff 70%, #ffffff 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .cover-desc {
    font-size: 10.8pt;
    line-height: 1.72;
    color: #c0c5d0;
    max-width: 168mm;
    margin: 0 0 24px 0;
  }
  .cover-pillars {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin-top: 10px;
  }
  .cover-card {
    background: rgba(15, 17, 28, 0.88);
    border: 1px solid rgba(192, 197, 208, 0.14);
    border-radius: 12px;
    padding: 12px 14px;
  }
  .cover-card-num {
    font-size: 8pt;
    font-weight: 700;
    color: #00e5ff;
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
    line-height: 1.5;
  }
  .cover-card-sub code {
    background: rgba(0, 229, 255, 0.14);
    color: #00e5ff;
    padding: 1px 5px;
    direction: ltr;
    unicode-bidi: isolate;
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
    font-size: 7.4pt;
    color: #64748b;
  }
  .meta-val {
    color: #e2e8f0;
    font-weight: 600;
    margin-top: 3px;
  }

  /* CONTENT PAGES */
  .section {
    margin-bottom: 14px;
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
    margin-bottom: 12px;
    font-size: 7.6pt;
    font-weight: 600;
    color: #475569;
  }
  .section-tag {
    font-size: 7.8pt;
    color: #0066ff;
    font-weight: 700;
    margin-bottom: 3px;
  }
  h2 {
    font-size: 14.2pt;
    font-weight: 700;
    color: #08090f;
    margin: 0 0 8px 0;
    border-right: 4px solid #751fff;
    padding-right: 10px;
  }
  h3 {
    font-size: 10pt;
    font-weight: 700;
    color: #0f172a;
    margin: 10px 0 4px 0;
    break-after: avoid;
    page-break-after: avoid;
  }
  p {
    margin: 0 0 7px 0;
    color: #334155;
  }
  ul {
    margin: 4px 0 8px 0;
    padding-right: 17px;
    padding-left: 0;
    color: #334155;
  }
  li {
    margin-bottom: 3.5px;
  }
  .callout {
    background: linear-gradient(135deg, #f0f7ff 0%, #f5f0ff 100%);
    border: 1px solid #c7d7fe;
    border-right: 4px solid #0066ff;
    border-radius: 10px;
    padding: 10px 13px;
    margin: 9px 0;
  }
  .callout-dark {
    background: #0b1020;
    color: #e2e8f0;
    border: 1px solid rgba(0, 229, 255, 0.35);
    border-radius: 10px;
    padding: 10px 14px;
    margin: 9px 0;
  }
  .callout-dark strong {
    color: #00e5ff;
  }
  .callout-dark code {
    background: rgba(0, 229, 255, 0.16);
    color: #00e5ff;
  }
  .callout-warn {
    background: #fffbeb;
    border: 1px solid #fde68a;
    border-right: 4px solid #d97706;
    border-radius: 10px;
    padding: 10px 13px;
    margin: 9px 0;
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
    text-align: right;
    padding: 5.5px 7px;
    font-weight: 700;
    font-size: 7.6pt;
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
    font-size: 7.5pt;
    background: #f1f5f9;
    padding: 1px 4px;
    border-radius: 4px;
    color: #0f172a;
    direction: ltr;
    unicode-bidi: isolate;
    display: inline-block;
  }
  pre {
    direction: ltr;
    text-align: left;
    background: #0b1020;
    color: #e2e8f0;
    padding: 9px 11px;
    border-radius: 10px;
    font-family: Consolas, "Courier New", monospace;
    font-size: 7.2pt;
    line-height: 1.44;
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
    font-family: Consolas, "IBM Plex Sans Arabic", sans-serif;
    font-size: 13.5pt;
    font-weight: 700;
    color: #0066ff;
    direction: ltr;
    text-align: right;
  }
  .kpi-label {
    font-size: 7.6pt;
    color: #64748b;
    margin-top: 2px;
  }
  .badge {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 999px;
    font-size: 7.2pt;
    font-weight: 700;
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
    margin: 9px 0 10px 0;
  }
  .diagram-caption {
    font-size: 7.6pt;
    color: #64748b;
    text-align: center;
    margin-top: -5px;
    margin-bottom: 10px;
  }
</style>
</head>
<body>

<!-- ==================== الصفحة 1: الغلاف التنفيذي ==================== -->
<section class="cover">
  <div class="cover-top">
    <div class="brand-lockup">
      <div class="brand-badge">
        <img src="${logoDataUri}" alt="شعار VR Mania" />
      </div>
      <div>
        <div class="brand-title">VR MANIA LABS</div>
        <div class="brand-sub">محرّك الابتكار والأنظمة الرقمية للشركات</div>
      </div>
    </div>
    <div class="doc-pill">التقرير التقني والمعماري · الإصدار 2.0</div>
  </div>

  <div class="cover-hero">
    <div class="cover-eyebrow">التصور الهندسي الكامل ومخطط التنفيذ الشامل للمنصة</div>
    <h1>
      منصة الابتكار الرقمي للشركات B2B<br />
      <span class="gradient-span">ومحرّك الذكاء الاصطناعي لتوليد واجهات UI/UX حية</span>
    </h1>
    <p class="cover-desc">
      وثيقة المعمارية التقنية الكاملة لبناء منصة رقمية بمستوى عالمي — تجمع بين <strong>واجهة سينمائية فائقة السرعة (0 Lag / 60 FPS)</strong>، و<strong>نموذج ذكاء اصطناعي LLM مدمج</strong> يبني تصورات تفاعلية حية للعميل مع <strong>وضع الأشعة الهندسية X-Ray</strong> وحماية <strong>رباعية الطبقات ضد التحميل أو السرقة</strong>، إلى جانب <strong>مصمم المشاريع والتسعير (KWD / AED)</strong> ونظام <strong>استقطاب العملاء CRM وبوابة العميل</strong>.
    </p>

    <div class="cover-pillars">
      <div class="cover-card">
        <div class="cover-card-num">01 / التجربة ومعرض الأعمال</div>
        <div class="cover-card-title">تصميم عالمي خالٍ من البطء (0 Lag)</div>
        <div class="cover-card-sub">منصة متكيّفة بالعربية والإنجليزية + متصفح مدمج يعرض G Café و Q8 Tech و VRTech و VR Mania و Wafra.</div>
      </div>
      <div class="cover-card">
        <div class="cover-card-num">02 / ذكاء اصطناعي من عالم آخر</div>
        <div class="cover-card-title">مُجمّع واجهات UI/UX بالذكاء الاصطناعي</div>
        <div class="cover-card-sub">يولّد نموذجاً تفاعلياً متعدد الصفحات خلال 4–6 ثوانٍ داخل نافذة محمية للمعاينة فقط دون أي إمكانية للتحميل.</div>
      </div>
      <div class="cover-card">
        <div class="cover-card-num">03 / محرّك المبيعات التفاعلي</div>
        <div class="cover-card-title">مصمم المشاريع، Sandbox وعروض PDF</div>
        <div class="cover-card-sub">مصمم من 9 خطوات، مكتبة +40 ميزة مترابطة، تسعير فوري بـ KWD و AED وتجربة POS/KDS مترابطة.</div>
      </div>
      <div class="cover-card">
        <div class="cover-card-num">04 / النمو وإدارة التسليم</div>
        <div class="cover-card-title">محرّك استقطاب العملاء CRM وبوابة العميل</div>
        <div class="cover-card-sub">روابط معاينة مخصصة <code>/preview/[client-id]</code>، تصنيف ذكي من 100 درجة، تواصل احترافي وبوابة متابعة.</div>
      </div>
    </div>
  </div>

  <div class="cover-footer">
    <div>
      <div class="meta-label">مُعدّ إلى</div>
      <div class="meta-val">الإدارة العليا وفريق التطوير — VR Mania</div>
    </div>
    <div>
      <div class="meta-label">الأسواق المستهدفة</div>
      <div class="meta-val">الكويت (KWD) · الإمارات (AED) · عالمي</div>
    </div>
    <div>
      <div class="meta-label">معيار الأداء</div>
      <div class="meta-val">مؤسسي · 60 FPS · بدون بطء</div>
    </div>
    <div>
      <div class="meta-label">تاريخ الإصدار</div>
      <div class="meta-val">ديسمبر 2026 · سري وداخلي</div>
    </div>
  </div>
</section>

<!-- ==================== الصفحة 2: الرؤية التنفيذية والمعمارية ==================== -->
<div class="page-header">
  <span>VR MANIA LABS · التقرير التقني والمعماري الشامل</span>
  <span>القسم 01–02 · الرؤية والمعمارية العامة</span>
</div>

<section class="section">
  <div class="section-tag">01 / الرؤية الاستراتيجية والتمايز التنافسي</div>
  <h2>تأثير «المشروع السهل» (The Piece-of-Cake Effect)</h2>
  <p>
    تعتمد مواقع شركات البرمجة التقليدية على نصوص جامدة وصور ثابتة ونماذج تواصل مملة لا تثبت كفاءة الفريق. تم تصميم منصة <strong>VR Mania Labs</strong> لتكون <strong>محرك إثبات قدرات حي وتفاعلي</strong>: فخلال أول 10 ثوانٍ من دخول صاحب المشروع، يتصفح أنظمتنا الحقيقية داخل متصفح مدمج ويشاهد نموذج ذكاء اصطناعي مدمج يصمّم له نموذجاً تفاعلياً حياً <em>لمشروعه الشخصي</em> — مما يرسّخ لديه قناعة فورية بأن تنفيذ مشروعه الكامل سيكون أمراً يسيراً للغاية لدى فريقنا.
  </p>

  <div class="grid-4 avoid-break">
    <div class="box">
      <div class="kpi-num">4–6s</div>
      <div class="kpi-label">زمن توليد النموذج الذكي</div>
    </div>
    <div class="box">
      <div class="kpi-num">60 FPS</div>
      <div class="kpi-label">سلاسة الموبايل والكمبيوتر</div>
    </div>
    <div class="box">
      <div class="kpi-num">0 KB</div>
      <div class="kpi-label">كود قابل للتحميل أو النسخ</div>
    </div>
    <div class="box">
      <div class="kpi-num">+25</div>
      <div class="kpi-label">جدول بيانات مترابط</div>
    </div>
  </div>

  <div class="callout avoid-break">
    <strong>القاعدة التجارية الأساسية:</strong> كل تجربة تفاعلية داخل المنصة (مولّد الواجهات بالذكاء الاصطناعي، اختيار القطاع المتكيّف، تجربة G Café المترابطة، فحص الموقع، حاسبة العائد ROI، مصمم المشروع) ترتبط مباشرة بـ <strong>محرّك تسعير مركزي واحد (KWD / AED)</strong> و<strong>نظام CRM موحّد</strong> لتحويل الزائر إلى صفقة مغلقة بأقصر وقت ممكن.
  </div>
</section>

<section class="section">
  <div class="section-tag">02 / المعمارية العامة للنظام</div>
  <h2>بنية Server-First السحابية وتنسيق الذكاء الاصطناعي</h2>
  <p>
    لضمان <strong>عدم وجود أي بطء على الهواتف الذكية (حتى على شبكات 4G)</strong> مع الحفاظ على تصميم سينمائي فائق الفخامة وتوليد فوري عبر الذكاء الاصطناعي، تعتمد المنصة على معمارية <span class="ltr"><code>Next.js App Router (RSC)</code></span> مع قاعدة بيانات <span class="ltr"><code>PostgreSQL (Supabase)</code></span> وحماية <span class="ltr"><code>Redis</code></span>.
  </p>

  <!-- رسم بياني معماري SVG بالعربية -->
  <div class="diagram-wrap avoid-break">
    <svg viewBox="0 0 760 275" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans Arabic, Segoe UI, Tahoma, sans-serif">
      <defs>
        <marker id="arrowAr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#00E5FF"/>
        </marker>
      </defs>

      <!-- الطبقة 1: واجهة العميل -->
      <rect x="14" y="14" width="732" height="54" rx="10" fill="#111629" stroke="#00E5FF" stroke-opacity="0.45"/>
      <text x="380" y="33" fill="#00E5FF" font-size="9.2" font-weight="bold" text-anchor="middle">طبقة العميل — واجهة سريعة 60 FPS (كمبيوتر وموبايل · عربي RTL / إنجليزي LTR · ليلي ونهاري)</text>
      <rect x="563" y="42" width="170" height="19" rx="5" fill="#1b2440"/><text x="648" y="55" fill="#e2e8f0" font-size="8.5" text-anchor="middle">الموقع المتكيّف والمتصفح المدمج</text>
      <rect x="383" y="42" width="170" height="19" rx="5" fill="#2a1a4e" stroke="#751FFF"/><text x="468" y="55" fill="#e9d5ff" font-size="8.5" text-anchor="middle">عارض AI التفاعلي + وضع X-Ray</text>
      <rect x="198" y="42" width="175" height="19" rx="5" fill="#1b2440"/><text x="285" y="55" fill="#e2e8f0" font-size="8.5" text-anchor="middle">مصمم المشروع والتجارب الحية</text>
      <rect x="28" y="42" width="160" height="19" rx="5" fill="#1b2440"/><text x="108" y="55" fill="#e2e8f0" font-size="8.5" text-anchor="middle">لوحة الإدارة CRM وبوابة العميل</text>

      <!-- أسهم -->
      <line x1="180" y1="68" x2="180" y2="92" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrowAr)"/>
      <line x1="380" y1="68" x2="380" y2="92" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrowAr)"/>
      <line x1="580" y1="68" x2="580" y2="92" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrowAr)"/>

      <!-- الطبقة 2: الخادم وبوابة الأمان -->
      <rect x="14" y="94" width="732" height="72" rx="10" fill="#101526" stroke="#0066FF" stroke-width="1.2"/>
      <text x="380" y="113" fill="#60A5FA" font-size="9.2" font-weight="bold" text-anchor="middle">خادم Next.js App Router وبوابة الأمان والـ APIs (استضافة Edge سريعة للخليج)</text>

      <rect x="561" y="122" width="172" height="34" rx="6" fill="#172038" stroke="#38BDF8" stroke-opacity="0.4"/>
      <text x="647" y="136" fill="#fff" font-size="8.5" font-weight="bold" text-anchor="middle">الصلاحيات وحماية الاستهلاك</text>
      <text x="647" y="149" fill="#94a3b8" font-size="7.5" text-anchor="middle">RBAC · Upstash Redis · JWT</text>

      <rect x="383" y="122" width="168" height="34" rx="6" fill="#231645" stroke="#A855F7" stroke-opacity="0.75"/>
      <text x="467" y="136" fill="#fff" font-size="8.5" font-weight="bold" text-anchor="middle">مُجمّع الذكاء الاصطناعي AST</text>
      <text x="467" y="149" fill="#d8b4fe" font-size="7.5" text-anchor="middle">Gemini 2.5 Flash/Pro · Zod</text>

      <rect x="193" y="122" width="180" height="34" rx="6" fill="#172038" stroke="#38BDF8" stroke-opacity="0.4"/>
      <text x="283" y="136" fill="#fff" font-size="8.5" font-weight="bold" text-anchor="middle">محرّك التسعير والمعاينات</text>
      <text x="283" y="149" fill="#94a3b8" font-size="7.5" text-anchor="middle">KWD/AED · /preview/[slug]</text>

      <rect x="28" y="122" width="155" height="34" rx="6" fill="#172038" stroke="#38BDF8" stroke-opacity="0.4"/>
      <text x="105" y="136" fill="#fff" font-size="8.5" font-weight="bold" text-anchor="middle">الفحص والعروض والتتبع</text>
      <text x="105" y="149" fill="#94a3b8" font-size="7.5" text-anchor="middle">Health Check · PDF · Events</text>

      <!-- أسهم -->
      <line x1="140" y1="166" x2="140" y2="192" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrowAr)"/>
      <line x1="380" y1="166" x2="380" y2="192" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrowAr)"/>
      <line x1="620" y1="166" x2="620" y2="192" stroke="#00E5FF" stroke-width="1.4" marker-end="url(#arrowAr)"/>

      <!-- الطبقة 3: البيانات والأتمتة والعزل -->
      <rect x="510" y="194" width="236" height="68" rx="10" fill="#0f1b24" stroke="#10B981" stroke-opacity="0.65"/>
      <text x="628" y="213" fill="#34D399" font-size="8.8" font-weight="bold" text-anchor="middle">قاعدة البيانات (Supabase + Drizzle)</text>
      <text x="628" y="229" fill="#cbd5e1" font-size="8" text-anchor="middle">أكثر من 25 جدولاً مع عزل أمان RLS</text>
      <text x="628" y="242" fill="#cbd5e1" font-size="8" text-anchor="middle">تخزين تصورات AI والعملاء والعروض</text>
      <text x="628" y="255" fill="#cbd5e1" font-size="8" text-anchor="middle">تخزين الشعارات وملفات PDF ونسخ احتياطي</text>

      <rect x="262" y="194" width="236" height="68" rx="10" fill="#1c1528" stroke="#A855F7" stroke-opacity="0.65"/>
      <text x="380" y="213" fill="#C084FC" font-size="8.8" font-weight="bold" text-anchor="middle">الأتمتة والتكاملات الخارجية</text>
      <text x="380" y="229" fill="#cbd5e1" font-size="8" text-anchor="middle">أتمتة n8n لتنبيهات المبيعات والمتابعة</text>
      <text x="380" y="242" fill="#cbd5e1" font-size="8" text-anchor="middle">ربط واتساب الأعمال والبريد الرسمي</text>
      <text x="380" y="255" fill="#cbd5e1" font-size="8" text-anchor="middle">تحليلات PostHog ومراقبة الأخطاء Sentry</text>

      <rect x="14" y="194" width="236" height="68" rx="10" fill="#231a12" stroke="#F59E0B" stroke-opacity="0.7"/>
      <text x="132" y="213" fill="#FBBF24" font-size="8.8" font-weight="bold" text-anchor="middle">بيئة التجارب المعزولة (Sandbox)</text>
      <text x="132" y="229" fill="#cbd5e1" font-size="8" text-anchor="middle">بيانات تجريبية (منيو ← POS ← مطبخ)</text>
      <text x="132" y="242" fill="#cbd5e1" font-size="8" text-anchor="middle">فصل تام عن كاشير G Café الإنتاجي</text>
      <text x="132" y="255" fill="#cbd5e1" font-size="8" text-anchor="middle">إخفاء الروابط السرية ووضع المشاهدة فقط</text>
    </svg>
  </div>
  <div class="diagram-caption">الشكل 1 — المعمارية الشاملة للمنصة ونطاق العزل الكامل بين الإنتاج وبيئة التجارب</div>
</section>

<!-- ==================== الصفحة 3: التقنيات وميزانية الأداء ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · التقرير التقني والمعماري الشامل</span>
  <span>القسم 02ب · التقنيات وضمان السرعة 0 Lag</span>
</div>

<section class="section">
  <div class="section-tag">02ب / الحزمة التقنية وميزانية الأداء 60 FPS</div>
  <h2>التقنيات المعتمدة وضمان الأداء الفائق بدون أي بطء</h2>

  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:18%">الطبقة</th>
        <th style="width:27%">التقنية المختارة</th>
        <th style="width:55%">المبرر الهندسي وضمان الأداء الاحترافي</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>الواجهة الأمامية</strong></td>
        <td><span class="ltr">Next.js 15+ (App Router, RSC) + TypeScript</span></td>
        <td>توليد الصفحات التسويقية على السيرفر كـ HTML جاهز بأقل حجم جافاسكربت ممكن (أقل من 25 KB)، وتفعيل التفاعل فقط عند العناصر اللازمة.</td>
      </tr>
      <tr>
        <td><strong>التصميم والحركة</strong></td>
        <td><span class="ltr">Tailwind CSS v4 + GPU CSS</span></td>
        <td>بدون أي عبء تشغيل Runtime؛ جميع الحركات تقتصر على خصائص كرت الشاشة <code>transform</code> و <code>opacity</code> لضمان 60 FPS ثابتة على الموبايل.</td>
      </tr>
      <tr>
        <td><strong>المؤثرات والـ 3D</strong></td>
        <td><span class="ltr">CSS 3D Perspective + Canvas 2D + Rive</span></td>
        <td>تجنّب WebGL الثقيل الذي يسخّن الهواتف؛ خلفية جزيئات خفيفة بدقة محدودة على الموبايل وتتوقف تلقائياً عند تصغير التبويب.</td>
      </tr>
      <tr>
        <td><strong>محرّك الذكاء الاصطناعي</strong></td>
        <td><span class="ltr">Gemini 2.5 Flash / Pro</span></td>
        <td>دعم أصلي لمخرجات JSON المنظمة وبث فوري خلال 2–5 ثوانٍ مع إتقان ممتاز للعربية والإنجليزية بتكلفة اقتصادية (~0.003–0.015 دولار للنموذج).</td>
      </tr>
      <tr>
        <td><strong>قاعدة البيانات</strong></td>
        <td><span class="ltr">PostgreSQL (Supabase) + Drizzle ORM</span></td>
        <td>أداء فائق السرعة في الاستعلام، حماية Row-Level Security لعزل بيانات العملاء، ودعم JSONB لحفظ مخططات نماذج AI والنسخ الاحتياطي التلقائي.</td>
      </tr>
      <tr>
        <td><strong>التخزين المؤقت والحماية</strong></td>
        <td><span class="ltr">Upstash Redis + Edge CDN</span></td>
        <td>حماية ميزانية الـ AI بحدود استخدام ذكية لكل زائر، وسرعة استجابة أقل من 80ms عبر نقاط توزيع قريبة للخليج (دبي والكويت).</td>
      </tr>
      <tr>
        <td><strong>الأتمتة والاختبار</strong></td>
        <td><span class="ltr">n8n + Playwright + PostHog + Sentry</span></td>
        <td>أتمتة تدفقات المبيعات والتنبيهات بدون قيود مكلفة، واختبارات تلقائية شاملة للموبايل والكمبيوتر ومراقبة فورية للأخطاء.</td>
      </tr>
    </tbody>
  </table>

  <h3>ميزانية الأداء الصارمة للموبايل والكمبيوتر (60 FPS Performance Budget)</h3>
  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:28%">مؤشر الأداء</th>
        <th style="width:22%">الحد المستهدف</th>
        <th style="width:50%">آلية التطبيق التقنية</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>حجم JS الأولي للصفحة</strong></td><td><code>&lt; 25 KB</code></td><td>اعتماد Server Components افتراضياً وحصر <code>"use client"</code> بالأزرار التفاعلية فقط.</td></tr>
      <tr><td><strong>زمن الظهور الأول (4G الخليج)</strong></td><td><code>&lt; 1.0 ثانية</code></td><td>تخزين مؤقت على Edge CDN + خطوط متغيرة محلية عبر <code>next/font</code>.</td></tr>
      <tr><td><strong>الصور والوسائط</strong></td><td><code>AVIF / WebP</code> فقط</td><td>ضغط تلقائي عبر <code>next/image</code> + تحميل متأخر للـ iframes (لقطة فورية 0 Lag افتراضياً).</td></tr>
      <tr><td><strong>معدل الإطارات الفعلي</strong></td><td>ثابت عند <code>60 FPS</code></td><td>تحريك GPU فقط + تقييد دقة الـ Canvas على الموبايل واحترام إعداد تقليل الحركة.</td></tr>
    </tbody>
  </table>
</section>

<!-- ==================== الصفحة 4: محرّك الذكاء الاصطناعي لتوليد واجهات UI/UX ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · التقرير التقني والمعماري الشامل</span>
  <span>القسم 03 · محرّك توليد واجهات UI/UX بالذكاء الاصطناعي</span>
</div>

<section class="section">
  <div class="section-tag">03 / نموذج الذكاء الاصطناعي المدمج لتصميم الواجهات الحية</div>
  <h2>مُجمّع الذكاء الاصطناعي الموجّه بنظام التصميم (Guided AI Compiler)</h2>
  <p>
    ترك نموذج الذكاء الاصطناعي يكتب كود HTML/CSS خام من الصفر يؤدي غالباً إلى بطء شديد (25–45 ثانية)، أخطاء في تنسيق العربية RTL والموبايل، وسهولة سرقة الكود. لذلك نعتمد <strong>الحل الاحترافي المتقدم</strong>: يولّد الـ LLM <strong>مخططاً هيكلياً تفاعلياً (AST JSON Blueprint)</strong> يُبث لحظياً خلال <strong>3–6 ثوانٍ</strong> ويُترجم فوراً إلى مكتبة تضم <strong>أكثر من 40 مكوّناً فاخراً</strong> متجاوباً وتفاعلياً (قوائم طلبات، سلة، حجوزات، كاشير، ولوحة تحكم).
  </p>

  <!-- رسم بياني SVG لخط أنابيب الذكاء الاصطناعي -->
  <div class="diagram-wrap avoid-break">
    <svg viewBox="0 0 760 155" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans Arabic, Segoe UI, Tahoma, sans-serif">
      <defs>
        <marker id="arrAr2" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 10 1 L 0 5 L 10 9 z" fill="#00E5FF"/>
        </marker>
      </defs>

      <!-- 1 يمين -->
      <rect x="620" y="20" width="128" height="92" rx="10" fill="#151b30" stroke="#00E5FF" stroke-opacity="0.5"/>
      <text x="684" y="40" fill="#00E5FF" font-size="8.5" font-weight="bold" text-anchor="middle">1. وصف العميل</text>
      <text x="684" y="58" fill="#e2e8f0" font-size="7.8" text-anchor="middle">اسم النشاط التجاري</text>
      <text x="684" y="72" fill="#e2e8f0" font-size="7.8" text-anchor="middle">فكرة المشروع (عربي/إنجليزي)</text>
      <text x="684" y="86" fill="#e2e8f0" font-size="7.8" text-anchor="middle">رفع الشعار اختيارياً</text>
      <text x="684" y="100" fill="#94a3b8" font-size="7.2" text-anchor="middle">(استخراج تلقائي للألوان)</text>

      <line x1="620" y1="66" x2="598" y2="66" stroke="#00E5FF" stroke-width="1.5" marker-end="url(#arrAr2)"/>

      <!-- 2 -->
      <rect x="460" y="20" width="136" height="92" rx="10" fill="#1d1438" stroke="#751FFF"/>
      <text x="528" y="40" fill="#C084FC" font-size="8.5" font-weight="bold" text-anchor="middle">2. منسّق الـ LLM</text>
      <text x="528" y="58" fill="#e2e8f0" font-size="7.8" text-anchor="middle">التحقق من حصة Redis</text>
      <text x="528" y="72" fill="#e2e8f0" font-size="7.8" text-anchor="middle">Gemini 2.5 Flash / Pro</text>
      <text x="528" y="86" fill="#e2e8f0" font-size="7.8" text-anchor="middle">تحقق صارم عبر Zod</text>
      <text x="528" y="100" fill="#94a3b8" font-size="7.2" text-anchor="middle">بث مباشر SSE (3–6 ثوانٍ)</text>

      <line x1="460" y1="66" x2="438" y2="66" stroke="#00E5FF" stroke-width="1.5" marker-end="url(#arrAr2)"/>

      <!-- 3 -->
      <rect x="300" y="20" width="136" height="92" rx="10" fill="#151b30" stroke="#0066FF"/>
      <text x="368" y="40" fill="#60A5FA" font-size="8.5" font-weight="bold" text-anchor="middle">3. مُجمّع الواجهات AST</text>
      <text x="368" y="58" fill="#e2e8f0" font-size="7.8" text-anchor="middle">+40 مكوّن UI فاخر</text>
      <text x="368" y="72" fill="#e2e8f0" font-size="7.8" text-anchor="middle">سلة وحجوزات حقيقية</text>
      <text x="368" y="86" fill="#e2e8f0" font-size="7.8" text-anchor="middle">محتوى مخصص للنشاط</text>
      <text x="368" y="100" fill="#94a3b8" font-size="7.2" text-anchor="middle">ربط فوري بأسعار KWD/AED</text>

      <line x1="300" y1="66" x2="278" y2="66" stroke="#00E5FF" stroke-width="1.5" marker-end="url(#arrAr2)"/>

      <!-- 4 -->
      <rect x="144" y="20" width="132" height="92" rx="10" fill="#10252b" stroke="#00E5FF"/>
      <text x="210" y="40" fill="#00E5FF" font-size="8.5" font-weight="bold" text-anchor="middle">4. نافذة عرض محمية</text>
      <text x="210" y="58" fill="#e2e8f0" font-size="7.8" text-anchor="middle">تصفح تفاعلي متعدد الصفحات</text>
      <text x="210" y="72" fill="#e2e8f0" font-size="7.8" text-anchor="middle">كمبيوتر / موبايل / كاشير</text>
      <text x="210" y="86" fill="#e2e8f0" font-size="7.8" text-anchor="middle">زر الأشعة الهندسية X-Ray</text>
      <text x="210" y="100" fill="#FBBF24" font-size="7.2" text-anchor="middle">جلسة موقّعة · منع التحميل</text>

      <line x1="144" y1="66" x2="122" y2="66" stroke="#00E5FF" stroke-width="1.5" marker-end="url(#arrAr2)"/>

      <!-- 5 يسار -->
      <rect x="12" y="20" width="108" height="92" rx="10" fill="#11281d" stroke="#10B981"/>
      <text x="66" y="40" fill="#34D399" font-size="8.5" font-weight="bold" text-anchor="middle">5. التحويل لعميل</text>
      <text x="66" y="58" fill="#e2e8f0" font-size="7.8" text-anchor="middle">فتح بقية الشاشات</text>
      <text x="66" y="72" fill="#e2e8f0" font-size="7.8" text-anchor="middle">عرض سعر PDF رسمي</text>
      <text x="66" y="86" fill="#e2e8f0" font-size="7.8" text-anchor="middle">تسجيل Hot Lead تلقائي</text>
      <text x="66" y="100" fill="#34D399" font-size="7.2" text-anchor="middle">تنبيه فوري للمبيعات</text>

      <text x="380" y="140" fill="#94a3b8" font-size="8" text-anchor="middle">شاشة البث الحي: "جاري تحليل القطاع... استخراج ألوان الهوية... بناء 4 صفحات تفاعلية... حساب التكلفة بـ KWD و AED..."</text>
    </svg>
  </div>
  <div class="diagram-caption">الشكل 2 — مسار توليد واجهات UI/UX بالذكاء الاصطناعي وتحويل الزائر إلى عميل مؤهل</div>

  <h3>مقارنة هندسية: توليد HTML خام مقابل المُجمّع الموجّه (Guided AST Compiler)</h3>
  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:22%">معيار المقارنة</th>
        <th style="width:36%">توليد HTML/React خام (الطريقة التقليدية)</th>
        <th style="width:42%">مُجمّع VR Mania الموجّه AST (الموصى به)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>سرعة التوليد</strong></td>
        <td>25–45 ثانية (يغادر أغلب الزوار قبل اكتمالها)</td>
        <td><strong>3–6 ثوانٍ</strong> فقط عبر بث JSON مضغوط وسريع</td>
      </tr>
      <tr>
        <td><strong>جودة التصميم والعربية</strong></td>
        <td>متقلبة؛ أخطاء متكررة في RTL وتناسق الموبايل</td>
        <td><strong>مستوى عالمي 100%</strong> في العربية RTL والإنجليزية والموبايل</td>
      </tr>
      <tr>
        <td><strong>التفاعل الحقيقي</strong></td>
        <td>أزرار شبه جامدة أو جافاسكربت معطوب</td>
        <td><strong>تفاعل فعلي كامل</strong>: تنقل، سلة، حجز مواعيد، فلاتر، وضع ليلي</td>
      </tr>
      <tr>
        <td><strong>الحماية ضد السرقة</strong></td>
        <td>كود HTML/Tailwind نظيف يسهل نسخه من DevTools</td>
        <td><strong>محرّك تشغيل خاص ومجمّع</strong> — نسخ الـ DOM لا يعمل خارج المنصة</td>
      </tr>
      <tr>
        <td><strong>التكلفة لكل 1,000 نموذج</strong></td>
        <td>120 – 350 دولار (استهلاك ضخم للتوكنز)</td>
        <td><strong>4 – 15 دولاراً فقط</strong> (مخطط JSON مختصر ودقيق)</td>
      </tr>
      <tr>
        <td><strong>دقة الأسعار</strong></td>
        <td>منفصل تماماً عن أسعار الشركة الحقيقية</td>
        <td>كل مكوّن يحمل <code>featureId</code> مربوطاً مباشرة بقاعدة أسعار KWD/AED</td>
      </tr>
    </tbody>
  </table>
</section>

<!-- ==================== الصفحة 5: عقد AST ووضع الأشعة X-Ray ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · التقرير التقني والمعماري الشامل</span>
  <span>القسم 03ب · عقد AST ووضع الأشعة الهندسية X-Ray</span>
</div>

<section class="section">
  <h3>هيكل عقد البيانات المولّدة (Structured AST Blueprint — Zod Validated)</h3>
  <pre class="avoid-break">{
  "prototypeId": "proto_9f82a1",
  "brand": { "name": "Saffron House Kuwait", "industry": "restaurants", "locale": "both",
             "palette": { "primary": "#D4AF37", "secondary": "#0EA5E9", "surface": "#090A0F" },
             "designStyle": "luxury", "fontTone": "editorial" },
  "pages": [
    { "slug": "home", "title": { "en": "Home", "ar": "الرئيسية" },
      "blocks": [
        { "type": "hero_cinematic", "featureId": "web-custom-ui", "props": { "headline": "...", "cta": "احجز طاولتك" } },
        { "type": "interactive_menu_grid", "featureId": "rest-qr-menu", "props": { "items": [ /* أطباق وأسعار KWD */ ] } },
        { "type": "booking_scheduler", "featureId": "web-booking", "props": { "slots": ["19:00","20:30","22:00"] } }
      ] },
    { "slug": "menu", "gated": false, "blocks": [ /* سلة تفاعلية وإضافات كاملة */ ] },
    { "slug": "pos",  "gated": true,  "blocks": [ /* يُفتح بعد إدخال واتساب أو الإيميل */ ] }
  ],
  "xrayMeta": { "stack": ["Next.js Edge", "PostgreSQL", "KNET Gateway"], "estimatedSetupKwd": 1850, "weeks": 4 }
}</pre>

  <div class="grid-2 avoid-break">
    <div class="box">
      <div class="box-title">ميزة فارقة: «وضع الأشعة الهندسية X-Ray Mode»</div>
      <p style="font-size:8.4pt;margin:0">
        زر متوهج داخل نافذة المعاينة يحوّل النموذج المولّد فوراً إلى مخطط هندسي شبكي (Wireframe Cyan) يعرض البنية الخلفية لكل قسم: قواعد البيانات، بوابات الدفع (KNET / Apple Pay)، الـ APIs، والتكلفة التقديرية لكل ميزة — مما يثبت للعميل أننا شركة هندسة برمجيات حقيقية وليس مجرد تصاميم AI سطحية.
      </p>
    </div>
    <div class="box">
      <div class="box-title">بوابة التحويل الذكية (بعد لحظة الانبهار)</div>
      <p style="font-size:8.4pt;margin:0">
        الصفحة الأولى والثانية (الرئيسية + المنيو/الخدمات التفاعلية) <strong>مجانيتان 100% بدون تسجيل</strong>. ولفتح عرض تطبيق الموبايل أو الكاشير POS أو رابط المشاركة أو عرض PDF الرسمي، يُطلب رقم واتساب أو البريد فقط — فيُسجّل تلقائياً كـ <strong>Hot Lead (+85/100)</strong> في CRM مع إرفاق نموذجه الكامل.
      </p>
    </div>
  </div>

  <div class="callout avoid-break" style="margin-top:12px">
    <strong>كيف نضمن عدم اختراع أسعار أو ميزات وهمية؟</strong> لا يُسمح للذكاء الاصطناعي أبداً بكتابة أرقام أسعار من عنده؛ بل يُرجع معرّفات الميزات (<code>featureId[]</code>) فقط من قاعدة البيانات المعتمدة، ويتولى محرّك التسعير البرمجي <code>pricing-engine.ts</code> حساب التكلفة التأسيسية والشهرية والأجهزة والمدة الزمنية بدقة 100%.
  </div>
</section>

<!-- ==================== الصفحة 6: الحماية الرباعية ضد السرقة ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · التقرير التقني والمعماري الشامل</span>
  <span>القسم 04 · الحماية ضد التحميل والسرقة</span>
</div>

<section class="section">
  <div class="section-tag">04 / هندسة حماية الملكية الفكرية ومنع السرقة</div>
  <h2>معمارية الحماية رباعية الطبقات («للمعاينة فقط — ممنوع التحميل»)</h2>
  <p>
    لتحقيق مطلب الإدارة بأن يتصفح العميل النموذج التفاعلي بحرية تامة داخل موقعنا <strong>دون أن يتمكن إطلاقاً من تحميله أو سرقته أو استخدامه خارج المنصة</strong>، نعتمد نظام دفاع متعمق من 4 طبقات متكاملة بدلاً من الاكتفاء بمنع الزر الأيمن فقط:
  </p>

  <div class="diagram-wrap avoid-break">
    <svg viewBox="0 0 760 190" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans Arabic, Segoe UI, Tahoma, sans-serif">
      <rect x="16" y="14" width="728" height="36" rx="8" fill="#172038" stroke="#00E5FF"/>
      <text x="380" y="30" fill="#00E5FF" font-size="8.8" font-weight="bold" text-anchor="middle">الطبقة 1 · جلسات خادم موقّعة ومنع التصدير الكامل</text>
      <text x="380" y="43" fill="#cbd5e1" font-size="7.8" text-anchor="middle">توكن HttpOnly JWT مؤقت (30 دقيقة) · لا توجد أي نقاط تصدير HTML/React/ZIP · قفل Origin و CORS · منع فهرسة noindex</text>

      <rect x="16" y="58" width="728" height="36" rx="8" fill="#1e1538" stroke="#751FFF"/>
      <text x="380" y="74" fill="#C084FC" font-size="8.8" font-weight="bold" text-anchor="middle">الطبقة 2 · محرّك تشغيل مجمّع خاص (مقاوم لـ DevTools)</text>
      <text x="380" y="87" fill="#cbd5e1" font-size="7.8" text-anchor="middle">يتلقى المتصفح مخطط AST مشفّر التشغيل عبر مكونات React مصغّرة · أي نسخ للـ DOM يفقد التفاعل والـ State والتجاوب والـ APIs</text>

      <rect x="16" y="102" width="728" height="36" rx="8" fill="#10242d" stroke="#0066FF"/>
      <text x="380" y="118" fill="#60A5FA" font-size="8.8" font-weight="bold" text-anchor="middle">الطبقة 3 · حواجز نافذة العرض والعلامة المائية الديناميكية</text>
      <text x="380" y="131" fill="#cbd5e1" font-size="7.8" text-anchor="middle">تعطيل الزر الأيمن واختصارات Ctrl+S / Ctrl+U وسحب الصور والطباعة · علامة مائية مائلة باسم الجلسة والوقت</text>

      <rect x="16" y="146" width="728" height="34" rx="8" fill="#261b10" stroke="#F59E0B" stroke-dasharray="4 3"/>
      <text x="380" y="161" fill="#FBBF24" font-size="8.8" font-weight="bold" text-anchor="middle">الطبقة 4 (اختيارية لصفقات VIP الكبرى) · بث متصفح سحابي Zero-DOM</text>
      <text x="380" y="173" fill="#fde68a" font-size="7.8" text-anchor="middle">تشغيل النموذج على خادم سحابي وبثه كفيديو تفاعلي عبر WebRTC ← يصل 0 بايت من HTML/CSS لجهاز الزائر</text>
    </svg>
  </div>
  <div class="diagram-caption">الشكل 3 — طبقات الحماية الأربع (الطبقات 1–3 مدمجة افتراضياً بأداء 0 Lag؛ الطبقة 4 اختيارية للعقود الكبرى)</div>

  <h3>حماية الأنظمة الداخلية الحقيقية (حوكمة نظام G Café POS)</h3>
  <div class="callout-warn avoid-break">
    <strong>سياسة العزل الإنتاجي الصارمة:</strong> الأنظمة التشغيلية الفعلية (مثل <strong>كاشير G Café الإنتاجي</strong>) لا تُربط أبداً بالواجهة العامة عبر iframe ولا يُكشف رابطها الحقيقي أو كلمات مرورها في الكود الأمامي إطلاقاً. يظهر للزوار نموذج <strong>للمشاهدة فقط (View-Only)</strong> برابط سري مقنّع <code>private://g-cafe-pos.internal</code>، بينما يتم توجيه أي اختبار طلبات إلى بيئة <strong>Sandbox المعزولة</strong>.
  </div>

  <h3>ضوابط حماية ميزانية الـ AI ومنع إساءة الاستخدام</h3>
  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:26%">نوع التهديد</th>
        <th style="width:74%">الحماية التقنية المنفّذة على السيرفر</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>استنزاف رصيد API / البوتات</strong></td>
        <td>حد أقصى عبر Upstash Redis: <strong>نموذجان مجانيان فقط لكل IP يومياً</strong>، مع حماية Cloudflare Turnstile الصامتة عند رصد نشاط غير طبيعي.</td>
      </tr>
      <tr>
        <td><strong>تلاعب الأوامر (Prompt Injection)</strong></td>
        <td>قواعد نظام صارمة + فحص مخرجات Zod + سقف أقصى للتوكنز (2,500 توكن) ورفض الطلبات خارج نطاق الأعمال قبل التجميع.</td>
      </tr>
      <tr>
        <td><strong>هلوسة الأسعار والميزات</strong></td>
        <td>لا يولّد النموذج أي سعر؛ كل الأسعار والمدد الزمنية تُحسب برمجياً حصراً من قاعدة البيانات المركزية.</td>
      </tr>
      <tr>
        <td><strong>الامتثال القانوني للشركات</strong></td>
        <td>جميع روابط المعاينة الشخصية <code>/preview/[slug]</code> تحمل <code>noindex, nofollow</code> وتنويهاً واضحاً بأنها تصور تجريبي غير رسمي.</td>
      </tr>
    </tbody>
  </table>
</section>

<!-- ==================== الصفحة 7: الوحدات الوظيفية و CRM ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · التقرير التقني والمعماري الشامل</span>
  <span>القسم 05–06 · الوحدات الوظيفية ونظام CRM</span>
</div>

<section class="section">
  <div class="section-tag">05 / التصور الوظيفي للوحدات الأساسية (المراحل 1–6)</div>
  <h2>تجربة المنصة، المتصفح المدمج، ومحرك المبيعات</h2>

  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:22%">الوحدة</th>
        <th style="width:14%">الحالة</th>
        <th style="width:64%">التصور الوظيفي والتفاصيل التقنية المعتمدة</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. الصفحة الرئيسية المتكيّفة</strong></td>
        <td><span class="badge b-green">مُنجز v1</span></td>
        <td>هوية VR Mania الرسمية (<code>#08090F / #751FFF / #0066FF / #00E5FF</code>)، 9 خدمات، و12 قطاعاً تُخصّص تلقائياً المعاينات والحلول والتسعير؛ دعم كامل لـ AR RTL / EN LTR والوضع الليلي/النهاري وعملتي KWD و AED.</td>
      </tr>
      <tr>
        <td><strong>2. المتصفح المدمج لأعمالنا (Site Vitrine)</strong></td>
        <td><span class="badge b-green">مُنجز v1</span></td>
        <td>يعرض 7 مشاريع حقيقية: <strong>منيو G Café 3D</strong>، <strong>كاشير G Café (عرض فقط / رابط سري)</strong>، <strong>Q8 Tech Store</strong>، <strong>VRTech</strong>، <strong>VR Mania</strong>، <strong>تطبيق Wafra (عرض حي 390px)</strong> و<strong>Wafra Shop للتجار</strong> بوضعي Snapshot السريع والتصفح الحي.</td>
      </tr>
      <tr>
        <td><strong>3. مصمم المشروع (9 خطوات) والمكتبة</strong></td>
        <td><span class="badge b-green">مُنجز v1</span></td>
        <td>تجربة بدون تسجيل إجباري: بيانات النشاط، اختيار متعدد للخدمات، رفع الشعار مع استخراج تلقائي لألوانه، 8 أنماط تصميم حية، مكتبة +40 ميزة مع حل التبعيات تلقائياً، تسعير الفروع والأجهزة، وحفظ ومشاركة وتصدير عرض سعر PDF.</td>
      </tr>
      <tr>
        <td><strong>4. مركز التجارب الحية المترابطة</strong></td>
        <td><span class="badge b-green">مُنجز v1</span></td>
        <td>محاكاة معزولة تثبت الترابط الكامل: <strong>طلب من منيو QR ← كاشير POS ← شاشة المطبخ KDS ← خصم تلقائي للمكونات من المخزون ← تحديث فوري لتقارير المبيعات</strong> + تجربة Q8 Tech Store.</td>
      </tr>
      <tr>
        <td><strong>5. المستشار الذكي للأعمال</strong></td>
        <td><span class="badge b-blue">v1 ← LLM v2</span></td>
        <td>يحلل احتياج العميل بالعربية أو الإنجليزية ويقترح 3 خطط مدروسة بأسعار حقيقية (<strong>الأساسي / النمو / المنظومة الشاملة</strong>) مع أسباب كل ميزة ونقلها بضغطة زر إلى Project Builder.</td>
      </tr>
      <tr>
        <td><strong>6. الأدوات الذكية (الفحص و ROI)</strong></td>
        <td><span class="badge b-green">مُنجز v1</span></td>
        <td><strong>فحص موقع فعلي</strong> عبر <code>POST /api/health-check</code> (قياس سرعة الاستجابة الحقيقية، HTTPS/HSTS/CSP، الموبايل، SEO والوصولية) + <strong>حاسبة التوفير ROI</strong> بافتراضات شفافة بدون وعود مضللة.</td>
      </tr>
    </tbody>
  </table>
</section>

<section class="section">
  <div class="section-tag">06 / محرك استقطاب العملاء، CRM وبوابة العميل (المراحل 7–9)</div>
  <h2>أتمتة المبيعات B2B وإدارة المشاريع بعد التعاقد</h2>

  <div class="grid-2 avoid-break">
    <div class="box">
      <div class="box-title">محرّك المعاينات الشخصية (<code>/preview/[slug]</code>)</div>
      <ul>
        <li>مسار ديناميكي واحد مرتبط بقاعدة البيانات المركزية لتوليد مئات وآلاف الروابط الشخصية للشركات المستهدفة دون تكرار الكود.</li>
        <li>يعرض اسم الشركة، فرص التطوير المرصودة، معاينات الأجهزة، وتعديل المميزات مع تحديث فوري للتسعير.</li>
        <li>يسجل تلقائياً كل تفاعل (زيارة، تجربة، طلب عرض سعر أو اجتماع) داخل CRM ويرسل تنبيهاً فورياً للمبيعات.</li>
      </ul>
    </div>
    <div class="box">
      <div class="box-title">التصنيف من 100 درجة والتواصل المنضبط</div>
      <ul>
        <li>أوزان قابلة للتعديل من الإدارة: <strong>الحاجة (30) + ضعف الحضور (25) + التوافق (20) + الحجم (15) + التواصل (10)</strong> ← Hot / Warm / Cold / Low.</li>
        <li>استيراد الشركات من Excel / CSV والمصادر المعتمدة مع حفظ المصدر وتاريخ الجمع.</li>
        <li>توليد رسائل تواصل مخصصة بالعربية والإنجليزية مع <strong>اعتماد بشري إلزامي</strong> وخيار إيقاف التواصل ومنع التكرار.</li>
      </ul>
    </div>
  </div>

  <div class="box avoid-break" style="margin-top:8px">
    <div class="box-title">بوابة العملاء بعد التعاقد (المرحلة 9) ومسار المبيعات من 10 مراحل</div>
    <p style="font-size:8.4pt;margin-bottom:4px">
      <strong>مراحل البيع:</strong> عميل جديد ← مؤهل ← معاينة مولّدة ← تم التواصل ← مهتم ← اجتماع محجوز ← عرض سعر مرسل ← تفاوض ← فوز / خسارة.
    </p>
    <p style="font-size:8.4pt;margin:0">
      عند توقيع العقد (<strong>Won</strong>)، يحصل العميل على حساب في <strong>بوابة العملاء</strong> لمتابعة: <strong>نسبة الإنجاز، المراحل (Milestones)، النسخ التجريبية، الموافقة على التصاميم أو طلب تعديلها، العقود والفواتير، تجديد الاستضافة والاشتراكات، فيديوهات التدريب، وتذاكر الدعم الفني.</strong>
    </p>
  </div>
</section>

<!-- ==================== الصفحة 8: قاعدة البيانات وعقود API ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · التقرير التقني والمعماري الشامل</span>
  <span>القسم 07 · قاعدة البيانات وعقود الـ API</span>
</div>

<section class="section">
  <div class="section-tag">07 / تصميم قاعدة البيانات (PostgreSQL + Drizzle ORM)</div>
  <h2>مخطط 25 جدولاً منظماً مع عزل الأمان RLS</h2>
  <p>
    تم تصميم قاعدة البيانات لفصل بيانات كل عميل عبر <strong>Row-Level Security (RLS)</strong>، مع فهارس سريعة للبحث والتصنيف وحقول <code>JSONB</code> مرنة لحفظ مخططات نماذج الذكاء الاصطناعي والترجمة الثنائية.
  </p>

  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:20%">النطاق الوظيفي</th>
        <th style="width:32%">الجداول الرئيسية</th>
        <th style="width:48%">أهم الأعمدة، القيود، واستراتيجية الفهرسة</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>1. الهوية والصلاحيات</strong></td>
        <td><code>users</code> <code>roles</code> <code>permissions</code> <code>audit_logs</code></td>
        <td>معرّفات UUID، أدوار المستخدمين الـ 7، وسجل عمليات غير قابل للتعديل <code>audit_logs</code> لكل تغيير إداري.</td>
      </tr>
      <tr>
        <td><strong>2. الكتالوج والتسعير</strong></td>
        <td><code>industries</code> <code>services</code> <code>features</code> <code>feature_dependencies</code> <code>pricing_rules</code> <code>templates</code> <code>components</code></td>
        <td>نصوص ثنائية اللغة <code>{en, ar}</code>، أسعار التأسيس والاشتراك بـ KWD، معامل التحويل لـ AED، حالة التوفر، وربط التبعيات بين الميزات.</td>
      </tr>
      <tr>
        <td><strong>3. المصمم ومحرّك AI</strong></td>
        <td><code>project_configurations</code> <code>ai_prototypes</code> <code>ai_usage_logs</code> <code>demo_sessions</code></td>
        <td>فهرس فريد لـ <code>share_token</code>، مخطط <code>ast_blueprint</code> بصيغة JSONB، مدة صلاحية الجلسة TTL، وتتبع تكلفة التوكنز.</td>
      </tr>
      <tr>
        <td><strong>4. الاستقطاب و CRM</strong></td>
        <td><code>businesses</code> <code>leads</code> <code>client_previews</code> <code>campaigns</code> <code>communications</code> <code>engagement_events</code></td>
        <td>فهرس فريد لـ <code>slug</code>، أوزان التقييم القابلة للتعديل، حقل <code>opt_out</code> لاحترام الخصوصية، وسجل تفاعلات زمني لكل عميل.</td>
      </tr>
      <tr>
        <td><strong>5. التنفيذ والمالية</strong></td>
        <td><code>customers</code> <code>quotations</code> <code>projects</code> <code>milestones</code> <code>invoices</code> <code>subscriptions</code> <code>support_tickets</code></td>
        <td>حالة اعتماد العرض الرسمي، طوابع زمنية لاعتماد التصاميم، ومراجع بوابات الدفع الخارجية (دون تخزين أي بيانات بطاقات بنكية).</td>
      </tr>
    </tbody>
  </table>

  <div class="avoid-break">
  <h3>عقود نقاط الاتصال الخلفية (Core API Endpoints)</h3>
  <table>
    <thead>
      <tr>
        <th style="width:11%">الطريقة</th>
        <th style="width:31%">نقطة الاتصال (Endpoint)</th>
        <th style="width:20%">الحماية والصلاحية</th>
        <th style="width:38%">المسؤولية والمخرجات</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><span class="badge b-purple">POST</span></td>
        <td><code>/api/ai/prototype/stream</code></td>
        <td>حصة Redis (2/يوم)</td>
        <td>بث مباشر SSE لمخطط UI/UX تفاعلي متحقق عبر Zod مع بيانات X-Ray.</td>
      </tr>
      <tr>
        <td><span class="badge b-purple">POST</span></td>
        <td><code>/api/ai/consultant</code></td>
        <td>Rate Limited</td>
        <td>توصية 3 خطط مرتبطة حصراً بقاعدة الأسعار والخدمات الفعلية.</td>
      </tr>
      <tr>
        <td><span class="badge b-blue">POST</span></td>
        <td><code>/api/pricing/calculate</code></td>
        <td>عام</td>
        <td>حل التبعيات وحساب التأسيس والاشتراك والأجهزة والمدة بـ KWD/AED.</td>
      </tr>
      <tr>
        <td><span class="badge b-blue">POST</span></td>
        <td><code>/api/health-check</code></td>
        <td>حماية SSRF + حصة</td>
        <td>فحص حقيقي للموقع: TTFB، رؤوس الأمان، الموبايل، SEO والوصولية.</td>
      </tr>
      <tr>
        <td><span class="badge b-green">POST</span></td>
        <td><code>/api/previews</code></td>
        <td>صلاحية مبيعات/إدارة</td>
        <td>توليد رابط معاينة شخصي <code>/preview/[slug]</code> أو استيراد جماعي CSV.</td>
      </tr>
      <tr>
        <td><span class="badge b-blue">POST</span></td>
        <td><code>/api/events/track</code></td>
        <td>جلسة موقّعة</td>
        <td>تسجيل تفاعلات العميل في CRM وإطلاق تنبيه فوري عبر n8n.</td>
      </tr>
      <tr>
        <td><span class="badge b-amber">POST</span></td>
        <td><code>/api/proposals/pdf</code></td>
        <td>جلسة / بوابة العميل</td>
        <td>توليد عرض مشروع رسمي PDF بشعار الشركة والشروط ومدة الصلاحية.</td>
      </tr>
      <tr>
        <td><span class="badge b-dark">PATCH</span></td>
        <td><code>/api/admin/catalog/[id]</code></td>
        <td>Super Admin</td>
        <td>تعديل أسعار وتوفر المميزات فورياً في كامل المنصة مع تسجيل Audit Log.</td>
      </tr>
    </tbody>
  </table>
  </div>
</section>

<!-- ==================== الصفحة 9: الأمان، التكاليف وخارطة التنفيذ ==================== -->
<div class="page-break"></div>
<div class="page-header">
  <span>VR MANIA LABS · التقرير التقني والمعماري الشامل</span>
  <span>القسم 08–09 · الأمان، التكاليف وخارطة التنفيذ</span>
</div>

<section class="section">
  <div class="section-tag">08 / مصفوفة الصلاحيات RBAC والأمان والتكاليف التشغيلية</div>
  <h2>الحوكمة المؤسسية وتوزيع الصلاحيات</h2>

  <table class="avoid-break">
    <thead>
      <tr>
        <th>الدور الوظيفي</th>
        <th>إدارة العملاء CRM</th>
        <th>الأسعار والمميزات</th>
        <th>الذكاء الاصطناعي والحملات</th>
        <th>المالية والعروض</th>
        <th>بوابة العميل</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Super Admin</strong></td><td>تحكم كامل</td><td>كامل + سجل تدقيق</td><td>كامل + حدود التكلفة</td><td>كامل</td><td>كامل</td></tr>
      <tr><td><strong>مدير المبيعات</strong></td><td>جميع الفريق</td><td>عرض فقط</td><td>اعتماد الحملات</td><td>اعتماد العروض</td><td>عرض فقط</td></tr>
      <tr><td><strong>موظف المبيعات</strong></td><td>عملاؤه فقط</td><td>عرض فقط</td><td>مسودات فقط</td><td>مسودات عروض</td><td>لا يوجد</td></tr>
      <tr><td><strong>مدير المشاريع</strong></td><td>العقود الموقعة</td><td>عرض فقط</td><td>لا يوجد</td><td>متابعة المراحل</td><td>إدارة كاملة</td></tr>
      <tr><td><strong>المطور</strong></td><td>لا يوجد</td><td>عرض فقط</td><td>بيئة الاختبار فقط</td><td>لا يوجد</td><td>رفع المخرجات</td></tr>
      <tr><td><strong>الدعم الفني</strong></td><td>لا يوجد</td><td>عرض فقط</td><td>لا يوجد</td><td>لا يوجد</td><td>التذاكر فقط</td></tr>
      <tr><td><strong>العميل</strong></td><td>لا يوجد</td><td>الأسعار العامة</td><td>لا يوجد</td><td>فواتيره فقط</td><td>مشروعه فقط (RLS)</td></tr>
    </tbody>
  </table>

  <div class="grid-2 avoid-break">
    <div class="box">
      <div class="box-title">المعايير الأمنية الإلزامية</div>
      <ul>
        <li>تشفير كامل HTTPS + رؤوس HSTS و CSP و <code>X-Content-Type-Options</code>.</li>
        <li>معالجة المدفوعات حصراً عبر <strong>UPayments / MyFatoorah / Tap / Stripe</strong> دون حفظ أي بيانات بطاقات.</li>
        <li>فحص أمني صارم لرفع الشعارات (نوع الملف + الحجم &lt; 2MB).</li>
        <li>فصل كامل بين بيئة الاختبار Staging وبيئة التجارب Sandbox وبيئة الإنتاج.</li>
      </ul>
    </div>
    <div class="box">
      <div class="box-title">التكلفة التشغيلية الشهرية المتوقعة (شفافة واقتصادية)</div>
      <ul>
        <li><strong>الاستضافة السحابية (Vercel / Cloudflare):</strong> ~20–40 دولار/شهر</li>
        <li><strong>قاعدة البيانات (Supabase Pro):</strong> ~25 دولار/شهر</li>
        <li><strong>حماية الحصص (Upstash Redis):</strong> ~0–10 دولار/شهر</li>
        <li><strong>استهلاك الذكاء الاصطناعي (5,000 نموذج Gemini Flash):</strong> ~15–45 دولار/شهر</li>
        <li><strong>الإجمالي الشهري المتوقع:</strong> <strong>~60 – 120 دولار/شهر فقط</strong> مع ملكية كاملة للكود.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="section-tag">09 / خارطة التنفيذ المرحلية وشروط قبول المشروع</div>
  <h2>الانتقال من النسخة الأولية الحالية v1 إلى الإطلاق التجاري الكامل</h2>

  <table class="avoid-break">
    <thead>
      <tr>
        <th style="width:20%">المرحلة</th>
        <th style="width:14%">المدة</th>
        <th style="width:66%">المخرجات الهندسية الملموسة</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>المرحلة 1: النواة الأساسية v1</strong></td>
        <td><span class="badge b-green">مُكتملة ✓</span></td>
        <td>هوية VR Mania الرسمية، الصفحة الرئيسية المتكيّفة (عربي/إنجليزي، KWD/AED، ليلي/نهاري)، المتصفح المدمج لـ 7 مشاريع حقيقية (بما فيها G Café POS السري، Wafra App و Wafra Shop)، مصمم المشروع + PDF، تجربة Sandbox المترابطة، الفحص الفعلي للمواقع، حاسبة ROI، روابط <code>/preview/[slug]</code> وواجهة CRM.</td>
      </tr>
      <tr>
        <td><strong>المرحلة 2: محرّك AI الحي وقاعدة البيانات</strong></td>
        <td><span class="badge b-purple">أسبوعان</span></td>
        <td>تشغيل Supabase PostgreSQL + جداول Drizzle (25 جدولاً) + نظام RBAC؛ بناء <strong>مُجمّع واجهات AI (+40 مكوّن)</strong> عبر Gemini 2.5 Flash/Pro؛ تفعيل <strong>وضع الأشعة X-Ray</strong>، وطبقات <strong>الحماية 1–3 ضد السرقة</strong> (جلسات موقّعة، علامة مائية، منع التحميل)، حدود Redis وبوابة تحويل العملاء.</td>
      </tr>
      <tr>
        <td><strong>المرحلة 3: الأتمتة وبوابة العملاء والإطلاق</strong></td>
        <td><span class="badge b-blue">3 أسابيع</span></td>
        <td>ربط تدفقات n8n (تنبيهات فورية للعملاء الساخنين ومتابعة ذكية)، تفعيل إرسال واتساب الأعمال والإيميل بعد الاعتماد، استكمال بوابة العملاء (رفع الملفات والاعتمادات والفواتير وروابط الدفع KNET)، اختبارات Playwright الشاملة، والإطلاق التجاري الرسمي.</td>
      </tr>
    </tbody>
  </table>

  <div class="callout-dark avoid-break">
    <strong>شروط قبول وتسليم المشروع (وفق البند 26 من الخطة الرئيسية):</strong>
    جميع الأزرار فعالة 100% (صفر صفحات فارغة أو أرقام وهمية) · دقة حساب الأسعار بـ KWD و AED · أداء 60 FPS بدون بطء على الموبايل والكمبيوتر · عزل تام لبيئة Sandbox وإخفاء رابط G Café POS · عارض نماذج AI غير قابل للتحميل مع علامة مائية و <code>noindex</code> · تسليم الكود المصدري كاملاً ووثائق التشغيل وبيئتي اختبار وإنتاج منفصلتين.
  </div>
</section>

</body>
</html>`;

const htmlPath = path.join(docsDir, "VR_Mania_Labs_Technical_Architecture_Report_AR.html");
fs.writeFileSync(htmlPath, html, "utf8");
console.log("Wrote Arabic HTML report:", htmlPath);
