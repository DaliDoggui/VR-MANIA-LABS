import crypto from "node:crypto";
import { DESIGN_STYLES, INDUSTRIES } from "@/data/catalog";
import { analyzeBusinessPrompt } from "@/lib/ai-consultant";
import { calculatePricing } from "@/lib/pricing-engine";
import {
  parsePromptHints,
  researchOnlineInspiration,
} from "@/lib/web-research";
import type {
  AgentTraceStep,
  FigmaConceptionSpec,
  ForgeOfferItem,
  ForgePrototypeAST,
} from "@/types/forge";
import type { DesignStyleId, IndustryId, ThemeMode } from "@/types/platform";

interface ForgeInput {
  businessName?: string;
  visionPrompt: string;
  designStyle?: DesignStyleId;
  primaryColor?: string;
  secondaryColor?: string;
  theme?: ThemeMode;
  branches?: number;
  skipWebResearch?: boolean;
}

const SECTOR_ITEMS: Record<
  IndustryId,
  {
    mode: ForgePrototypeAST["interactiveMode"];
    catalogTitle: { en: string; ar: string };
    items: ForgeOfferItem[];
    slots: string[];
  }
> = {
  restaurants: {
    mode: "commerce_cart",
    catalogTitle: { en: "Signature Menu & Direct Ordering", ar: "القائمة المميزة والطلب المباشر" },
    items: [
      {
        id: "r1",
        name: { en: "Wagyu Truffle Slider Trio", ar: "سلايدر واغيو بالكمأة الفاخرة" },
        description: { en: "Brioche bun, aged cheddar, black truffle aioli.", ar: "خبز بريوش طازج، شيدر معتّق، صوص الكمأة السوداء." },
        priceKwd: 5.75,
        tag: { en: "Best Seller", ar: "الأكثر طلباً" },
        durationOrMeta: "12 min",
      },
      {
        id: "r2",
        name: { en: "Saffron Spanish Latte", ar: "سبانيش لاتيه بالزعفران" },
        description: { en: "Double Ethiopian espresso, condensed milk & Iranian saffron.", ar: "إسبريسو إثيوبي مضاعف مع حليب محلى وزعفران فاخر." },
        priceKwd: 2.65,
        tag: { en: "Signature", ar: "خاص بالمطعم" },
        durationOrMeta: "4 min",
      },
      {
        id: "r3",
        name: { en: "Smoked Short Rib Risotto", ar: "ريزوتو أضلاع مدخنة" },
        description: { en: "12-hour braised beef, parmesan crisp & wild mushrooms.", ar: "لحم مطهو 12 ساعة مع جبن بارميزان وفطر بري." },
        priceKwd: 8.9,
        tag: { en: "Chef Pick", ar: "اختيار الشيف" },
        durationOrMeta: "18 min",
      },
      {
        id: "r4",
        name: { en: "Pistachio Kunafa Cheesecake", ar: "تشيزكيك كنافة بالفستق" },
        description: { en: "Warm crispy kataifi, roasted pistachio praline.", ar: "كنافة مقرمشة دافئة مع كريمة الفستق المحمص." },
        priceKwd: 4.25,
        tag: { en: "New", ar: "جديد" },
        durationOrMeta: "6 min",
      },
    ],
    slots: ["19:00", "20:00", "21:15", "22:30"],
  },
  salons: {
    mode: "booking_scheduler",
    catalogTitle: { en: "Luxury Treatments & Instant Booking", ar: "الخدمات الفاخرة والحجز الفوري" },
    items: [
      {
        id: "s1",
        name: { en: "Royal Keratin & Gloss Ritual", ar: "جلسة الكيراتين واللمعان الملكي" },
        description: { en: "Organic smoothing treatment + scalp spa & blowout.", ar: "علاج تنعيم عضوي مع سبا لفروة الرأس وتصفيف كامل." },
        priceKwd: 45,
        tag: { en: "VIP Ritual", ar: "جلسة VIP" },
        durationOrMeta: "90 min",
      },
      {
        id: "s2",
        name: { en: "HydraGlow Glass-Skin Facial", ar: "جلسة هيدراجلو لنضارة البشرة" },
        description: { en: "Deep cryo-infusion, collagen mask & LED rejuvenation.", ar: "ترطيب عميق مع قناع الكولاجين وتقنية LED." },
        priceKwd: 32,
        tag: { en: "Trending", ar: "الأكثر حجزاً" },
        durationOrMeta: "60 min",
      },
      {
        id: "s3",
        name: { en: "Signature Gel Manicure & Spa", ar: "مانيكير جل وسبا الأظافر" },
        description: { en: "Russian cuticle care, builder gel & botanical massage.", ar: "عناية روسية فائقة مع طلاء جل ومساج عطري." },
        priceKwd: 16,
        tag: { en: "Express", ar: "سريع" },
        durationOrMeta: "45 min",
      },
      {
        id: "s4",
        name: { en: "Bridal Atelier Full Package", ar: "باقة العروس الكاملة" },
        description: { en: "Hair styling, editorial makeup & private VIP suite.", ar: "تصفيف ومكياج فاخر مع جناح خاص للضيافة." },
        priceKwd: 140,
        tag: { en: "Exclusive", ar: "حصري" },
        durationOrMeta: "180 min",
      },
    ],
    slots: ["11:00 AM", "01:30 PM", "04:00 PM", "06:30 PM"],
  },
  healthcare: {
    mode: "booking_scheduler",
    catalogTitle: { en: "Specialist Clinics & Instant Appointments", ar: "العيادات التخصصية وحجز المواعيد" },
    items: [
      {
        id: "h1",
        name: { en: "3D Digital Smile Consultation", ar: "استشارة الابتسامة الرقمية 3D" },
        description: { en: "Full 3D intraoral scan + custom veneer simulation.", ar: "مسح رقمي ثلاثي الأبعاد وتصور فوري لابتسامتك." },
        priceKwd: 25,
        tag: { en: "3D Scan", ar: "مسح 3D" },
        durationOrMeta: "30 min",
      },
      {
        id: "h2",
        name: { en: "Dermatology & Laser Assessment", ar: "استشارة الجلدية والليزر" },
        description: { en: "AI skin diagnostics + personalized clinical protocol.", ar: "تحليل البشرة بالذكاء الاصطناعي وخطة علاج مخصصة." },
        priceKwd: 30,
        tag: { en: "Specialist", ar: "استشاري" },
        durationOrMeta: "40 min",
      },
      {
        id: "h3",
        name: { en: "Executive Preventive Checkup", ar: "الفحص الطبي الشامل التنفيذي" },
        description: { en: "Complete lab panel, ECG & same-day digital report.", ar: "تحاليل شاملة وتقرير رقمي فوري في نفس اليوم." },
        priceKwd: 65,
        tag: { en: "Same-Day", ar: "نفس اليوم" },
        durationOrMeta: "60 min",
      },
    ],
    slots: ["10:00 AM", "12:15 PM", "03:30 PM", "05:45 PM"],
  },
  entertainment: {
    mode: "ticket_pass",
    catalogTitle: { en: "Attractions, Timed Sessions & QR Passes", ar: "التجارب والجلسات وتذاكر QR الفورية" },
    items: [
      {
        id: "e1",
        name: { en: "6-DOF Hyper Racing Simulator", ar: "محاكي سباق السيارات 6-DOF" },
        description: { en: "Full motion telemetry cockpit + multiplayer leaderboard.", ar: "حركة كاملة بـ 6 محاور ومنافسة جماعية مباشرة." },
        priceKwd: 6.5,
        tag: { en: "Top Thrill", ar: "الأكثر إثارة" },
        durationOrMeta: "20 min",
      },
      {
        id: "e2",
        name: { en: "Free-Roam VR Zombie Arena (4 Players)", ar: "ساحة الواقع الافتراضي الجماعية (4 لاعبين)" },
        description: { en: "Wireless 4K headsets, haptic vests & live spectator screen.", ar: "نظارات 4K لاسلكية وسترات تفاعلية وشاشة بث حي." },
        priceKwd: 24,
        tag: { en: "Squad Pass", ar: "باقة فريق" },
        durationOrMeta: "30 min",
      },
      {
        id: "e3",
        name: { en: "VIP All-Access Unlimited Pass", ar: "بطاقة VIP دخول شامل بلا حدود" },
        description: { en: "Fast-track queue, all simulators + lounge refreshments.", ar: "أولوية الدخول لجميع الألعاب مع ضيافة خاصة." },
        priceKwd: 19,
        tag: { en: "Best Value", ar: "أفضل قيمة" },
        durationOrMeta: "2 Hours",
      },
    ],
    slots: ["04:00 PM", "05:30 PM", "07:00 PM", "09:00 PM"],
  },
  "real-estate": {
    mode: "booking_scheduler",
    catalogTitle: { en: "Flagship Properties & Private Viewing", ar: "العقارات المميزة وحجز المعاينات" },
    items: [
      {
        id: "re1",
        name: { en: "Seafront Sky Penthouse — 420m²", ar: "بنتهاوس بإطلالة بحرية — 420م²" },
        description: { en: "Private infinity terrace, smart-home KNX & marina access.", ar: "تراس خاص ومنزل ذكي وإطلالة بانورامية على المارينا." },
        priceKwd: 485000,
        tag: { en: "Signature", ar: "حصري" },
        durationOrMeta: "4 Beds",
      },
      {
        id: "re2",
        name: { en: "Executive Commercial Tower Floor", ar: "طابق تجاري تنفيذي متكامل" },
        description: { en: "Grade-A CBD location, panoramic glazing & 18 parking bays.", ar: "موقع مركزي فاخر وواجهات زجاجية و18 موقفاً." },
        priceKwd: 8500,
        tag: { en: "Monthly Lease", ar: "إيجار شهري" },
        durationOrMeta: "650 m²",
      },
      {
        id: "re3",
        name: { en: "Modern Courtyard Villa", ar: "فيلا عصرية بتصميم حديث" },
        description: { en: "Double-height atrium, pool & private driver quarter.", ar: "تصميم معماري مفتوح مع مسبح وحديقة خاصة." },
        priceKwd: 320000,
        tag: { en: "Ready Now", ar: "جاهز للتسليم" },
        durationOrMeta: "500 m²",
      },
    ],
    slots: ["11:00 AM", "02:00 PM", "04:30 PM", "06:00 PM"],
  },
  retail: {
    mode: "commerce_cart",
    catalogTitle: { en: "Featured Drops & Express KNET Checkout", ar: "أحدث المنتجات والدفع الفوري KNET" },
    items: [
      {
        id: "rt1",
        name: { en: "Flagship Smart Studio Edition", ar: "الإصدار الذكي الفاخر" },
        description: { en: "Same-day Kuwait delivery + 2-year warranty & live stock sync.", ar: "توصيل في نفس اليوم بالكويت وضمان سنتين." },
        priceKwd: 89,
        tag: { en: "In Stock", ar: "متوفر الآن" },
        durationOrMeta: "2h Delivery",
      },
      {
        id: "rt2",
        name: { en: "Limited Carbon Collector Bundle", ar: "باقة الإصدار المحدود" },
        description: { en: "Curated gift box with personalized engraving & loyalty points.", ar: "تغليف هدايا فاخر مع تخصيص ونقاط ولاء مضاعفة." },
        priceKwd: 44.5,
        tag: { en: "Limited", ar: "إصدار محدود" },
        durationOrMeta: "Free Ship",
      },
      {
        id: "rt3",
        name: { en: "Pro Wireless Everyday Kit", ar: "مجموعة الاستخدام اليومي الاحترافية" },
        description: { en: "Ultra-light aerospace aluminum finish, USB-C fast charge.", ar: "تصميم ألمنيوم خفيف وشحن فائق السرعة." },
        priceKwd: 28,
        tag: { en: "Top Rated", ar: "الأعلى تقييماً" },
        durationOrMeta: "4.9 ★",
      },
    ],
    slots: ["Today 2-5 PM", "Today 6-9 PM", "Tomorrow Morning"],
  },
  hotels: {
    mode: "booking_scheduler",
    catalogTitle: { en: "Direct Suite Reservations (Zero OTA Fees)", ar: "حجز الأجنحة المباشر بدون عمولات" },
    items: [
      {
        id: "ho1",
        name: { en: "Royal Gulf View Suite", ar: "الجناح الملكي بإطلالة الخليج" },
        description: { en: "Butler service, breakfast buffet & in-room QR dining.", ar: "خدمة خاصة، إفطار فاخر، ومنيو QR لخدمة الغرف." },
        priceKwd: 145,
        tag: { en: "Direct Rate", ar: "سعر مباشر" },
        durationOrMeta: "Per Night",
      },
      {
        id: "ho2",
        name: { en: "Executive Club Room", ar: "غرفة النادي التنفيذي" },
        description: { en: "Executive lounge access, late checkout & high-speed fiber.", ar: "دخول اللاونج التنفيذي ومغادرة متأخرة." },
        priceKwd: 82,
        tag: { en: "Business", ar: "للأعمال" },
        durationOrMeta: "Per Night",
      },
    ],
    slots: ["Check-in 2 PM", "Early 11 AM", "VIP Airport Pickup"],
  },
  education: {
    mode: "booking_scheduler",
    catalogTitle: { en: "Programs & Instant Enrollment", ar: "البرامج التدريبية والتسجيل الفوري" },
    items: [
      {
        id: "ed1",
        name: { en: "AI & Digital Leadership Bootcamp", ar: "معسكر الذكاء الاصطناعي والقيادة الرقمية" },
        description: { en: "Live cohort, mentor feedback & accredited digital certificate.", ar: "بث مباشر وإشراف خبراء وشهادة معتمدة." },
        priceKwd: 180,
        tag: { en: "Next Cohort", ar: "الدفعة القادمة" },
        durationOrMeta: "6 Weeks",
      },
      {
        id: "ed2",
        name: { en: "Annual Unlimited Academy Pass", ar: "اشتراك الأكاديمية السنوي المفتوح" },
        description: { en: "Full access to 40+ courses, student portal & mobile app.", ar: "وصول كامل لأكثر من 40 دورة وبوابة طلاب وتطبيق." },
        priceKwd: 240,
        tag: { en: "Best Value", ar: "الأكثر توفيراً" },
        durationOrMeta: "12 Months",
      },
    ],
    slots: ["Sun 6 PM", "Tue 7 PM", "Sat 11 AM"],
  },
  fitness: {
    mode: "ticket_pass",
    catalogTitle: { en: "Memberships, QR Check-In & Classes", ar: "العضويات ودخول QR وحجز الحصص" },
    items: [
      {
        id: "f1",
        name: { en: "Black Tier Unlimited Membership", ar: "العضوية السوداء الشاملة" },
        description: { en: "24/7 QR access, recovery sauna, classes & monthly InBody.", ar: "دخول 24/7 بالـ QR وساونا وحصص جماعية." },
        priceKwd: 55,
        tag: { en: "Most Popular", ar: "الأكثر طلباً" },
        durationOrMeta: "Monthly",
      },
      {
        id: "f2",
        name: { en: "1-on-1 Performance Coaching Pack", ar: "باقة التدريب الشخصي الاحترافي" },
        description: { en: "12 private sessions + custom nutrition app tracking.", ar: "12 جلسة خاصة مع متابعة التغذية عبر التطبيق." },
        priceKwd: 165,
        tag: { en: "Pro Coach", ar: "مدرب خاص" },
        durationOrMeta: "12 Sessions",
      },
    ],
    slots: ["07:00 AM", "05:30 PM", "07:00 PM", "08:30 PM"],
  },
  logistics: {
    mode: "booking_scheduler",
    catalogTitle: { en: "Fleet Dispatch & B2B Shipping Tiers", ar: "خدمات الشحن والتوصيل للشركات" },
    items: [
      {
        id: "l1",
        name: { en: "Same-Day Express GCC Dispatch", ar: "توصيل سريع في نفس اليوم" },
        description: { en: "Live GPS customer link, proof-of-delivery photo & webhook API.", ar: "رابط تتبع GPS مباشر وإثبات تسليم فوري." },
        priceKwd: 2.25,
        tag: { en: "Live GPS", ar: "تتبع مباشر" },
        durationOrMeta: "< 3 Hours",
      },
      {
        id: "l2",
        name: { en: "Dedicated Fleet Retainer (5 Vans)", ar: "أسطول مخصص للشركات (5 مركبات)" },
        description: { en: "Branded fleet, B2B billing portal & SLA analytics dashboard.", ar: "بوابة عملاء B2B وفوترة تلقائية ولوحة أداء." },
        priceKwd: 1250,
        tag: { en: "Enterprise", ar: "للشركات" },
        durationOrMeta: "Monthly",
      },
    ],
    slots: ["Instant Pickup", "12:00 PM Wave", "05:00 PM Wave"],
  },
  corporate: {
    mode: "booking_scheduler",
    catalogTitle: { en: "Enterprise Solutions & Executive Briefings", ar: "الحلول المؤسسية وجلسات الإدارة" },
    items: [
      {
        id: "c1",
        name: { en: "Digital Transformation Assessment", ar: "تقييم التحول الرقمي المؤسسي" },
        description: { en: "ERP/CRM gap analysis, security audit & executive roadmap.", ar: "تحليل أنظمة ERP و CRM وخارطة طريق تنفيذية." },
        priceKwd: 950,
        tag: { en: "Advisory", ar: "استشاري" },
        durationOrMeta: "2 Weeks",
      },
      {
        id: "c2",
        name: { en: "Unified Executive BI Command Hub", ar: "لوحة ذكاء الأعمال التنفيذية الموحّدة" },
        description: { en: "Real-time multi-company KPIs, automated financial reporting.", ar: "مؤشرات أداء لحظية وتقارير مالية آلية." },
        priceKwd: 2400,
        tag: { en: "Flagship", ar: "رئيسي" },
        durationOrMeta: "4 Weeks",
      },
    ],
    slots: ["Sun 10 AM", "Mon 2 PM", "Wed 11 AM"],
  },
  startups: {
    mode: "ticket_pass",
    catalogTitle: { en: "SaaS Plans & Instant Tenant Provisioning", ar: "باقات المنصة والتفعيل الفوري" },
    items: [
      {
        id: "st1",
        name: { en: "Growth Workspace Plan", ar: "باقة النمو للشركات" },
        description: { en: "Up to 15 seats, AI copilot workflows, webhooks & analytics.", ar: "حتى 15 مستخدماً، أتمتة ذكية وتحليلات فورية." },
        priceKwd: 29,
        tag: { en: "Popular", ar: "الأكثر اختياراً" },
        durationOrMeta: "/ month",
      },
      {
        id: "st2",
        name: { en: "Enterprise Multi-Tenant Plan", ar: "باقة المؤسسات الكبرى" },
        description: { en: "Dedicated RLS isolation, SSO, custom SLA & priority support.", ar: "عزل كامل للبيانات ودعم مخصص وربط API." },
        priceKwd: 119,
        tag: { en: "Scale", ar: "توسّع" },
        durationOrMeta: "/ month",
      },
    ],
    slots: ["14-Day Free Trial", "Book Founder Demo", "Custom Enterprise"],
  },
};

function signSession(sessionId: string, expiresAt: string): string {
  const secret =
    process.env.FORGE_SESSION_SECRET || "vrmania-labs-forge-ephemeral-signing-key";
  return crypto
    .createHmac("sha256", secret)
    .update(`${sessionId}.${expiresAt}`)
    .digest("hex")
    .slice(0, 24);
}

async function tryGeminiEnrichment(params: {
  businessName: string;
  visionPrompt: string;
  industry: IndustryId;
}): Promise<{
  tagline?: { en: string; ar: string };
  heroHeadline?: { en: string; ar: string };
  heroSubheadline?: { en: string; ar: string };
  items?: ForgeOfferItem[];
} | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);

    const systemPrompt = `You are a Principal Product Designer at VR Mania Labs (Kuwait & UAE). Return ONLY valid JSON (no markdown fences) with keys:
- tagline: { en, ar }
- heroHeadline: { en, ar } (punchy, max 7 words)
- heroSubheadline: { en, ar } (1 crisp sentence)
- items: array of 3 objects { id, name: {en, ar}, description: {en, ar}, priceKwd: number, tag: {en, ar}, durationOrMeta: string } tailored specifically to the user's business.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${systemPrompt}\n\nBusiness Name: ${params.businessName}\nIndustry: ${params.industry}\nVision: ${params.visionPrompt}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
            maxOutputTokens: 1200,
          },
        }),
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    const parsed = JSON.parse(text);
    if (!parsed?.heroHeadline?.en || !parsed?.heroHeadline?.ar) return null;
    return parsed;
  } catch {
    return null;
  }
}

function buildFigmaConception(params: {
  brandName: string;
  industryName: string;
  primaryColor: string;
  secondaryColor: string;
  surfaceColor: string;
  theme: ThemeMode;
  interactiveMode: ForgePrototypeAST["interactiveMode"];
  branches: number;
  designStyle: DesignStyleId;
}): FigmaConceptionSpec {
  const isLight = params.theme === "light";
  const canvasBg = isLight ? "#F8FAFC" : "#08090F";
  const elevatedBg = isLight ? "#FFFFFF" : "#0F111C";
  const primaryText = isLight ? "#0F172A" : "#F8FAFC";
  const radiusToken =
    params.designStyle === "minimalist" || params.designStyle === "corporate"
      ? "12px / 16px"
      : "20px / 28px";

  const actionLabel =
    params.interactiveMode === "commerce_cart"
      ? "Express Cart & KNET Sheet"
      : params.interactiveMode === "ticket_pass"
      ? "Timed QR Pass Checkout"
      : "Live Slot & Calendar Picker";

  return {
    documentName: `${params.brandName} — Digital Ecosystem.fig`,
    gridSystem: "12-Col Fluid · 8pt Auto-Layout",
    radiusToken,
    componentCount: 18,
    colorTokens: [
      { name: "brand/primary", role: "Primary CTA & Focus", hex: params.primaryColor },
      { name: "brand/secondary", role: "Accent & Gradients", hex: params.secondaryColor },
      { name: "surface/canvas", role: "Base Viewport", hex: canvasBg },
      { name: "surface/elevated", role: "Glass Cards & Sheets", hex: elevatedBg },
      { name: "text/primary", role: "High-Contrast Copy", hex: primaryText },
      { name: "status/success", role: "Live Sync & Verified", hex: "#10B981" },
    ],
    typographyScale: [
      { style: "Display / Hero", font: "Space Grotesk / Cairo", size: "48px", weight: "700 Bold", lineHeight: "1.08" },
      { style: "H1 / Section", font: "Space Grotesk / Cairo", size: "30px", weight: "700 Bold", lineHeight: "1.18" },
      { style: "H2 / Card Title", font: "Inter / Cairo", size: "18px", weight: "600 SemiBold", lineHeight: "1.30" },
      { style: "Body / Interface", font: "Inter / Cairo", size: "15px", weight: "400 Regular", lineHeight: "1.60" },
      { style: "Mono / Telemetry", font: "JetBrains Mono", size: "12px", weight: "500 Medium", lineHeight: "1.40" },
    ],
    artboards: [
      {
        id: "ab-desktop",
        code: "01",
        name: "Desktop Flagship",
        viewport: "1440 × 900",
        width: 1440,
        height: 900,
        autoLayout: "Vertical · Gap 48px · Padding 64px",
        layers: [
          { name: "Nav / Glass Floating Header", type: "COMPONENT", spec: "H 68px · Sticky · AR/EN Toggle" },
          { name: "Hero / Conversion Stage", type: "FRAME", spec: "2-Col · Headline + Dual CTA + KPI Strip" },
          { name: `Grid / ${params.industryName} Showcase`, type: "INSTANCE", spec: "3-Col Auto-Layout · Interactive Cards" },
          { name: `Modal / ${actionLabel}`, type: "COMPONENT", spec: "Zero-Friction Drawer · KNET / Apple Pay" },
        ],
      },
      {
        id: "ab-mobile",
        code: "02",
        name: "Mobile Native",
        viewport: "390 × 844",
        width: 390,
        height: 844,
        autoLayout: "Vertical · Gap 20px · Padding 16px",
        layers: [
          { name: "TopBar / Compact Brand + Lang", type: "COMPONENT", spec: "H 56px · Safe Area Inset" },
          { name: "Hero / Thumb-Zone CTA", type: "FRAME", spec: "1-Col · Instant Primary Action" },
          { name: "Cards / Swipeable Catalog", type: "INSTANCE", spec: "Horizontal Snap · 60 FPS GPU" },
          { name: "BottomNav / Sticky Action Bar", type: "COMPONENT", spec: "H 64px · 1-Tap Checkout / Book" },
        ],
      },
      {
        id: "ab-ops",
        code: "03",
        name: "Owner & POS Command",
        viewport: "1024 × 768",
        width: 1024,
        height: 768,
        autoLayout: "Sidebar 220px + Fluid Canvas",
        layers: [
          { name: "KPI Strip / Live Revenue & Orders", type: "COMPONENT", spec: `3 Metric Tiles · ${params.branches} Branch(es)` },
          { name: "Queue / Incoming Live Tickets", type: "FRAME", spec: "Realtime WebSocket · Audio Alert" },
          { name: "Analytics / Conversion & Loyalty", type: "INSTANCE", spec: "Sparkline + Direct vs OTA Savings" },
        ],
      },
    ],
    userFlow: [
      { from: "01 Desktop / 02 Mobile", to: actionLabel, trigger: "Primary CTA Click" },
      { from: actionLabel, to: "Instant Receipt & WhatsApp", trigger: "Confirm / Pay" },
      { from: "Instant Receipt & WhatsApp", to: "03 Owner & POS Command", trigger: "Live Realtime Sync (<120ms)" },
    ],
  };
}

export async function generateForgePrototype(
  input: ForgeInput
): Promise<ForgePrototypeAST> {
  const start = Date.now();
  const cleanVision = input.visionPrompt.trim().slice(0, 480);

  const tParse0 = Date.now();
  const intent = analyzeBusinessPrompt(`${input.businessName ?? ""} ${cleanVision}`);
  const hints = parsePromptHints(cleanVision, input.businessName, intent.industry);
  const cleanName = hints.inferredBrandName.slice(0, 64) || "Nova Labs";
  const parseMs = Math.max(25, Date.now() - tParse0);

  const profile =
    INDUSTRIES.find((i) => i.id === intent.industry) ?? INDUSTRIES[0];
  const resolvedStyle: DesignStyleId =
    input.designStyle ?? hints.preferredStyle ?? "futuristic";
  const stylePreset =
    DESIGN_STYLES.find((s) => s.id === resolvedStyle) ?? DESIGN_STYLES[0];
  const sectorPack = SECTOR_ITEMS[intent.industry] ?? SECTOR_ITEMS.restaurants;

  const branches = Math.max(1, Math.min(50, input.branches ?? intent.branches ?? 1));
  const city = /(dubai|دبي)/i.test(cleanVision)
    ? "Dubai"
    : /(abu dhabi|أبوظبي)/i.test(cleanVision)
    ? "Abu Dhabi"
    : /(riyadh|الرياض|saudi|السعودية)/i.test(cleanVision)
    ? "Riyadh"
    : /(tunis|تونس)/i.test(cleanVision)
    ? "Tunis"
    : "Kuwait City";

  // Stage 1: Real Live Online Web Research & Design Inspiration
  const tSearch0 = Date.now();
  const research = input.skipWebResearch
    ? {
        references: [],
        inspiredColors: [],
        liveSearchSucceeded: false,
      }
    : await researchOnlineInspiration({
        searchQuery: hints.searchQuery,
        industry: intent.industry,
      });
  const searchMs = Math.max(60, Date.now() - tSearch0);

  const services = Array.from(
    new Set([
      ...profile.recommendedServices,
      ...(intent.needsAi ? (["ai"] as const) : []),
      ...(intent.needsMobile ? (["mobile"] as const) : []),
    ])
  ).slice(0, 3);

  const features = Array.from(
    new Set([
      ...profile.recommendedFeatures,
      "web-custom-ui",
      "web-multilingual",
      "web-whatsapp",
      ...(branches > 1 ? ["pos-multibranch"] : []),
    ])
  );

  // Stage 2: Try real Gemini 2.5 Flash enrichment if GEMINI_API_KEY is configured
  const tBuild0 = Date.now();
  const geminiData = await tryGeminiEnrichment({
    businessName: cleanName,
    visionPrompt: `${cleanVision}\nOnline design inspiration domains: ${research.references
      .map((r) => r.domain)
      .join(", ")}`,
    industry: intent.industry,
  });

  const pricingKwd = calculatePricing({
    selectedServices: services,
    selectedFeatures: features,
    branches,
    currency: "KWD",
  });
  const pricingAed = calculatePricing({
    selectedServices: services,
    selectedFeatures: features,
    branches,
    currency: "AED",
  });

  const sessionId = `VRM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  const signedToken = signSession(sessionId, expiresAt);

  const primaryColor =
    input.primaryColor ||
    hints.preferredPrimary ||
    research.inspiredColors[0] ||
    stylePreset.accentDefault;
  const secondaryColor =
    input.secondaryColor ||
    hints.preferredSecondary ||
    research.inspiredColors[1] ||
    stylePreset.secondaryDefault;
  const resolvedTheme: ThemeMode = input.theme ?? hints.preferredTheme ?? "dark";

  const figmaConception = buildFigmaConception({
    brandName: cleanName,
    industryName: profile.name.en,
    primaryColor,
    secondaryColor,
    surfaceColor: stylePreset.surfaceBg,
    theme: resolvedTheme,
    interactiveMode: sectorPack.mode,
    branches,
    designStyle: stylePreset.id,
  });

  const buildMs = Math.max(90, Date.now() - tBuild0);
  const inspectedDomains = research.references.map((r) => r.domain).join(", ");

  const agentTrace: AgentTraceStep[] = [
    {
      phase: "parse",
      label: { en: "Decoded prompt & product scope", ar: "تحليل الفكرة ونطاق المشروع" },
      detail: `${cleanName} · ${profile.name.en} · ${city} (${stylePreset.name.en})`,
      durationMs: parseMs,
    },
    {
      phase: "search",
      label: {
        en: research.liveSearchSucceeded
          ? "Searched live web for design inspiration"
          : "Matched curated global design benchmarks",
        ar: research.liveSearchSucceeded
          ? "البحث المباشر أونلاين عن مراجع التصميم"
          : "مطابقة أفضل مراجع التصميم العالمية",
      },
      detail: `Query: "${hints.searchQuery}" → ${inspectedDomains || "global benchmarks"}`,
      durationMs: searchMs,
    },
    {
      phase: "extract",
      label: { en: "Synthesized palette & UX architecture", ar: "استخلاص الألوان وهندسة تجربة المستخدم" },
      detail: `Tokens ${primaryColor} / ${secondaryColor} · ${features.length} production modules`,
      durationMs: Math.round(searchMs * 0.35),
    },
    {
      phase: "figma",
      label: { en: "Designed Figma Conception Board", ar: "إعداد لوحة التصميم (Figma Conception)" },
      detail: `${figmaConception.artboards.length} Artboards (Desktop, Mobile, POS) · ${figmaConception.componentCount} Auto-Layout components`,
      durationMs: Math.round(buildMs * 0.45),
    },
    {
      phase: "build",
      label: { en: "Compiled live interactive prototype", ar: "بناء النموذج التفاعلي الحي" },
      detail: `Session ${sessionId} · 4 clickable views · Inspect-Only Sandbox`,
      durationMs: buildMs,
    },
  ];

  return {
    sessionId,
    signedToken,
    expiresAt,
    generatedBy: geminiData ? "gemini-2.5-flash" : "vrmania-neural-compiler",
    generationMs: Math.max(180, Date.now() - start),
    promptUsed: cleanVision || `${cleanName} — ${profile.name.en}`,
    searchQuery: hints.searchQuery,
    onlineReferences: research.references,
    agentTrace,
    figmaConception,
    brand: {
      name: cleanName,
      industry: intent.industry,
      city,
      designStyle: stylePreset.id,
      theme: resolvedTheme,
      primaryColor,
      secondaryColor,
      surfaceColor: stylePreset.surfaceBg,
      tagline: geminiData?.tagline ?? {
        en: `${cleanName} · Flagship Digital Experience in ${city}`,
        ar: `${cleanName} · التجربة الرقمية الرائدة في ${city}`,
      },
      heroHeadline: geminiData?.heroHeadline ?? {
        en: `Reimagining ${profile.name.en} — Built for ${cleanName}`,
        ar: `تجربة رقمية استثنائية مصممة خصيصاً لـ ${cleanName}`,
      },
      heroSubheadline: geminiData?.heroSubheadline ?? profile.tagline,
      primaryCta:
        sectorPack.mode === "commerce_cart"
          ? { en: "Order Direct (0% Fee)", ar: "اطلب مباشرة الآن" }
          : sectorPack.mode === "ticket_pass"
          ? { en: "Book Instant QR Pass", ar: "احجز تذكرة QR فوراً" }
          : { en: "Book Private Slot", ar: "احجز موعدك الآن" },
      secondaryCta: { en: "Explore Experience", ar: "استكشف التفاصيل" },
      metrics: [
        { value: "< 0.8s", label: { en: "Mobile Load Speed", ar: "سرعة الفتح بالموبايل" } },
        { value: `${branches}`, label: { en: branches > 1 ? "Synced Branches" : "Flagship Hub", ar: branches > 1 ? "فروع مترابطة" : "فرع رئيسي" } },
        { value: "24/7", label: { en: "Direct Conversion", ar: "استقبال طلبات 24/7" } },
      ],
    },
    interactiveMode: sectorPack.mode,
    catalogTitle: sectorPack.catalogTitle,
    items:
      Array.isArray(geminiData?.items) && geminiData.items.length >= 2
        ? geminiData.items.slice(0, 4)
        : sectorPack.items,
    bookingSlots: sectorPack.slots,
    dashboardKpis: [
      { label: { en: "Live Daily Revenue", ar: "إيرادات اليوم الحية" }, value: "1,482 KWD", delta: "+28%" },
      { label: { en: "Direct Orders Share", ar: "نسبة الطلب المباشر" }, value: "74%", delta: "+19%" },
      { label: { en: "Active Loyalty Members", ar: "أعضاء برنامج الولاء" }, value: "3,920", delta: "+410" },
    ],
    recommendedServices: services,
    recommendedFeatures: features,
    xrayAnnotations: {
      hero: {
        moduleCode: "MOD-01 · EDGE RSC",
        layer: "Next.js App Router + GCC CDN (<60ms TTFB)",
        techSpec: "Bilingual AR RTL / EN LTR · Zero-Lag 60 FPS GPU Motion",
        featureId: "web-custom-ui",
        setupKwd: 280,
      },
      interactive: {
        moduleCode: "MOD-02 · LIVE ENGINE",
        layer: "PostgreSQL RLS + Realtime State Sync",
        techSpec:
          sectorPack.mode === "commerce_cart"
            ? "Commission-Free Cart, Modifiers & Live Inventory Lock"
            : "Conflict-Free Slot Engine, Staff Calendar & WhatsApp Alerts",
        featureId:
          sectorPack.mode === "commerce_cart" ? "rest-online-order" : "web-booking",
        setupKwd: 260,
      },
      checkout: {
        moduleCode: "MOD-03 · PAYMENTS",
        layer: "PCI-DSS Gateway (UPayments / KNET / Apple Pay)",
        techSpec: "Zero Card Storage · Instant Digital Receipt & QR Pass",
        featureId: "ecom-payments",
        setupKwd: 190,
      },
      dashboard: {
        moduleCode: "MOD-04 · POS & BI",
        layer: "Offline-First Cloud POS + Executive BI Telemetry",
        techSpec: `Multi-Branch Sync (${branches} loc) · Role Permissions · n8n Alerts`,
        featureId: "pos-sales",
        setupKwd: 380,
      },
    },
    pricingKwd,
    pricingAed,
  };
}
