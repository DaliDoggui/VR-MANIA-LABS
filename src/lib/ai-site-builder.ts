import crypto from "node:crypto";
import { INDUSTRIES } from "@/data/catalog";
import { analyzeBusinessPrompt } from "@/lib/ai-consultant";
import { calculatePricing } from "@/lib/pricing-engine";
import { parsePromptHints, researchOnlineInspiration } from "@/lib/web-research";
import type {
  FigmaConceptionSpec,
  OnlineInspirationRef,
} from "@/types/forge";
import type {
  DesignStyleId,
  IndustryId,
  PricingBreakdown,
  ServiceId,
  ThemeMode,
} from "@/types/platform";

export type SiteSectionType =
  | "hero"
  | "stats"
  | "catalog"
  | "features"
  | "pricing"
  | "testimonials"
  | "faq"
  | "cta";

export interface SiteCatalogItem {
  id: string;
  title: string;
  category: string;
  description: string;
  price: string;
  badge: string;
  meta: string;
}

export interface SitePricingTier {
  name: string;
  price: string;
  description: string;
  perks: string[];
  highlighted?: boolean;
}

export interface GeneratedSiteSpec {
  version: number;
  sessionId: string;
  brandName: string;
  industry: IndustryId;
  city: string;
  language: "en" | "ar";
  theme: ThemeMode;
  style: DesignStyleId;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: "sans" | "serif" | "mono";
  navLinks: string[];
  heroBadge: string;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCta: string;
  secondaryCta: string;
  promoBanner: string | null;
  interactiveMode: "cart" | "booking";
  stats: { value: string; label: string }[];
  catalogTitle: string;
  catalogSubtitle: string;
  items: SiteCatalogItem[];
  features: { title: string; desc: string; tag: string }[];
  pricingTiers: SitePricingTier[];
  testimonials: { quote: string; author: string; role: string }[];
  faqs: { q: string; a: string }[];
  sections: SiteSectionType[];
  bookingSlots: string[];
  recommendedServices: ServiceId[];
  recommendedFeatures: string[];
}

export interface BuildFileStep {
  path: string;
  action: "CREATE" | "UPDATE" | "INSPECT";
  summary: string;
  lines: number;
}

export interface AiSiteBuildResponse {
  spec: GeneratedSiteSpec;
  previewHtml: string;
  assistantReply: string;
  changedSummary: string[];
  fileSteps: BuildFileStep[];
  onlineReferences: OnlineInspirationRef[];
  searchQuery: string;
  figmaConception: FigmaConceptionSpec;
  pricingKwd: PricingBreakdown;
  pricingAed: PricingBreakdown;
  generationMs: number;
  generatedBy: "gemini-2.5-flash" | "vrmania-site-compiler";
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isArabicText(text: string): boolean {
  const arMatches = text.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  return arMatches > Math.max(4, text.length * 0.2);
}

const SECTOR_PRESETS: Record<
  IndustryId,
  {
    interactiveMode: "cart" | "booking";
    catalogTitle: { en: string; ar: string };
    catalogSubtitle: { en: string; ar: string };
    items: { en: SiteCatalogItem[]; ar: SiteCatalogItem[] };
    features: { en: { title: string; desc: string; tag: string }[]; ar: { title: string; desc: string; tag: string }[] };
    slots: string[];
  }
> = {
  restaurants: {
    interactiveMode: "cart",
    catalogTitle: { en: "Signature Menu & Direct Orders", ar: "القائمة المميزة والطلب المباشر" },
    catalogSubtitle: { en: "Zero delivery commissions — synced live with kitchen display & POS.", ar: "بدون عمولات منصات التوصيل — مربوطة مباشرة بالمطبخ والكاشير." },
    items: {
      en: [
        { id: "m1", title: "Otoro Truffle Nigiri Flight", category: "Signature", description: "4 pieces seared bluefin belly, black truffle tare & aged yuzu.", price: "9.50 KWD", badge: "Chef Signature", meta: "12 min" },
        { id: "m2", title: "Wagyu A5 Crispy Rice", category: "Starters", description: "Charcoal-seared Miyazaki wagyu, spicy ponzu glaze & micro shiso.", price: "7.25 KWD", badge: "Best Seller", meta: "10 min" },
        { id: "m3", title: "Saffron Ceremonial Matcha", category: "Drinks", description: "Uji ceremonial matcha whisked cold with oat milk & saffron cream.", price: "2.95 KWD", badge: "House Special", meta: "4 min" },
        { id: "m4", title: "Smoked Miso Black Cod", category: "Mains", description: "48-hour saikyo miso glaze, charred broccolini & citrus dashi.", price: "14.00 KWD", badge: "Top Rated", meta: "18 min" },
        { id: "m5", title: "Yuzu Pistachio Mille-Feuille", category: "Dessert", description: "Caramelized puff pastry, roasted Iranian pistachio cream.", price: "4.75 KWD", badge: "New", meta: "6 min" },
        { id: "m6", title: "Omakase Tasting Box (16 pcs)", category: "Sharing", description: "Curated chef selection packed in chilled magnetic keepsake box.", price: "24.50 KWD", badge: "VIP Box", meta: "20 min" },
      ],
      ar: [
        { id: "m1", title: "نيغيري أوتورو بالكمأة السوداء", category: "مميز", description: "4 قطع فاخرة مع صوص الكمأة واليوزو الياباني.", price: "9.50 د.ك", badge: "اختيار الشيف", meta: "12 دقيقة" },
        { id: "m2", title: "أرز مقرمش بلحم واغيو A5", category: "مقبلات", description: "واغيو مشوي على الفحم مع صوص بونزو حار.", price: "7.25 د.ك", badge: "الأكثر طلباً", meta: "10 دقائق" },
        { id: "m3", title: "ماتشا بالزعفران الفاخر", category: "مشروبات", description: "ماتشا يابانية أصلية مع كريمة الزعفران الباردة.", price: "2.95 د.ك", badge: "خاص", meta: "4 دقائق" },
        { id: "m4", title: "سمك القد الأسود بالميسو", category: "أطباق رئيسية", description: "متبل 48 ساعة ويقدم مع الخضار المشوية.", price: "14.00 د.ك", badge: "الأعلى تقييماً", meta: "18 دقيقة" },
        { id: "m5", title: "ميل فوي الفستق واليوزو", category: "حلويات", description: "طبقات مقرمشة مع كريمة الفستق المحمص.", price: "4.75 د.ك", badge: "جديد", meta: "6 دقائق" },
        { id: "m6", title: "بوكس أوماكاسي الفاخر (16 قطعة)", category: "مشاركة", description: "تشكيلة الشيف الخاصة في علبة فاخرة مبردة.", price: "24.50 د.ك", badge: "VIP", meta: "20 دقيقة" },
      ],
    },
    features: {
      en: [
        { title: "Instant Table QR Ordering", desc: "Guests scan, customize modifiers, and pay via Apple Pay / KNET in 12 seconds.", tag: "0% Commission" },
        { title: "Live Kitchen Display Sync", desc: "Orders fire directly to prep stations with real-time cook timers.", tag: "Cloud KDS" },
        { title: "VIP Loyalty & Repeat Rewards", desc: "Automatic points on every dine-in or pickup order to drive retention.", tag: "+34% Repeat" },
      ],
      ar: [
        { title: "طلب فوري عبر QR الطاولة", desc: "يمسح العميل الكود ويطلب ويدفع عبر KNET و Apple Pay في ثوانٍ.", tag: "0% عمولة" },
        { title: "ربط مباشر بشاشة المطبخ", desc: "تصل الطلبات فوراً لمحطات التحضير مع مؤقت دقيق لكل طبق.", tag: "KDS سحابي" },
        { title: "برنامج ولاء ونقاط VIP", desc: "نقاط تلقائية مع كل طلب لزيادة عودة العملاء والمبيعات المباشرة.", tag: "+34% عودة" },
      ],
    },
    slots: ["07:00 PM", "08:15 PM", "09:30 PM", "10:45 PM"],
  },
  retail: {
    interactiveMode: "cart",
    catalogTitle: { en: "Featured Drops & Express Store", ar: "أحدث المنتجات والمتجر السريع" },
    catalogSubtitle: { en: "Live inventory sync across branches with same-day GCC courier dispatch.", ar: "مزامنة فورية للمخزون عبر الفروع مع توصيل في نفس اليوم." },
    items: {
      en: [
        { id: "p1", title: "Carbon Pro Wireless Studio", category: "Flagship", description: "Aerospace matte finish, 48h battery & instant multi-device switch.", price: "68.00 KWD", badge: "Best Seller", meta: "In Stock" },
        { id: "p2", title: "Minimalist Titanium Watch", category: "Wearables", description: "Sapphire glass, sapphire bezel, 100m water resistance.", price: "125.00 KWD", badge: "Limited Drop", meta: "2h Delivery" },
        { id: "p3", title: "MagCharge 3-in-1 Dock", category: "Accessories", description: "Machined aluminum travel charger with braided USB-C cable.", price: "29.50 KWD", badge: "New", meta: "Free Ship" },
        { id: "p4", title: "HyperSlim Mechanical Deck", category: "Workspace", description: "Hot-swap tactile switches, per-key glow & macOS/Win toggle.", price: "54.00 KWD", badge: "Editor Pick", meta: "4.9 ★" },
        { id: "p5", title: "Nomad Waterproof Tech Sling", category: "Carry", description: "Ballistic nylon, magnetic Fidlock clasp & padded tablet sleeve.", price: "34.00 KWD", badge: "Trending", meta: "In Stock" },
        { id: "p6", title: "Studio Desk Lighting Bar", category: "Workspace", description: "Zero-glare asymmetric LED optics with wireless puck dimmer.", price: "22.00 KWD", badge: "Top Rated", meta: "Same Day" },
      ],
      ar: [
        { id: "p1", title: "سماعات كاربون برو اللاسلكية", category: "الأكثر مبيعاً", description: "تصميم فاخر، بطارية 48 ساعة، وعزل ضوضاء احترافي.", price: "68.00 د.ك", badge: "الأكثر مبيعاً", meta: "متوفر" },
        { id: "p2", title: "ساعة تيتانيوم ذكية", category: "ساعات", description: "زجاج ياقوتي مقاوم للخدش ومقاومة ماء 100 متر.", price: "125.00 د.ك", badge: "إصدار محدود", meta: "توصيل ساعتين" },
        { id: "p3", title: "قاعدة شحن مغناطيسية 3×1", category: "إكسسوارات", description: "ألمنيوم فاخر مع شحن سريع لجميع أجهزتك.", price: "29.50 د.ك", badge: "جديد", meta: "شحن مجاني" },
        { id: "p4", title: "لوحة مفاتيح ميكانيكية نحيفة", category: "مكتب", description: "مفاتيح فائقة الاستجابة وإضاءة احترافية.", price: "54.00 د.ك", badge: "اختيار الخبراء", meta: "4.9 ★" },
        { id: "p5", title: "حقيبة تقنية مقاومة للماء", category: "حقائب", description: "قماش مقوّى وقفل مغناطيسي سريع وجيب مبطن.", price: "34.00 د.ك", badge: "رائج", meta: "متوفر" },
        { id: "p6", title: "إضاءة مكتب احترافية بدون وهج", category: "مكتب", description: "تحكم لاسلكي بدرجة الإضاءة ومريحة للعين.", price: "22.00 د.ك", badge: "الأعلى تقييماً", meta: "نفس اليوم" },
      ],
    },
    features: {
      en: [
        { title: "1-Tap KNET & Apple Pay", desc: "Frictionless checkout engineered for maximum GCC mobile conversion.", tag: "< 8s Checkout" },
        { title: "Realtime Branch Stock Sync", desc: "Online store and physical retail POS share one live inventory ledger.", tag: "Zero Oversell" },
        { title: "Automated WhatsApp Tracking", desc: "Customers receive live courier status updates without calling support.", tag: "Smart Notify" },
      ],
      ar: [
        { title: "دفع فوري عبر KNET و Apple Pay", desc: "إتمام الشراء في أقل من 8 ثوانٍ لرفع نسبة التحويل.", tag: "دفع فوري" },
        { title: "مزامنة حية مع مخزون الفروع", desc: "ربط المتجر الإلكتروني مباشرة مع الكاشير لمنع نفاد المخزون.", tag: "مخزون موحد" },
        { title: "تتبع الطلبات عبر واتساب", desc: "إشعارات تلقائية للعميل بحالة الشحن والتوصيل لحظياً.", tag: "تتبع ذكي" },
      ],
    },
    slots: ["Today 2-5 PM", "Today 6-9 PM", "Tomorrow Morning"],
  },
  "real-estate": {
    interactiveMode: "booking",
    catalogTitle: { en: "Exclusive Portfolio & Private Viewings", ar: "العقارات الحصرية وحجز المعاينة" },
    catalogSubtitle: { en: "Verified architectural residences with direct advisor scheduling.", ar: "عقارات معمارية مختارة مع جدولة معاينة خاصة مباشرة." },
    items: {
      en: [
        { id: "re1", title: "Skyline Seafront Penthouse", category: "Penthouse", description: "420m² duplex, private infinity deck, smart KNX & 3 marina berths.", price: "485,000 KWD", badge: "Exclusive", meta: "4 Beds" },
        { id: "re2", title: "Palm Horizon Architectural Villa", category: "Villas", description: "680m² plot, double-height courtyard, heated pool & private cinema.", price: "620,000 KWD", badge: "Ready Now", meta: "6 Beds" },
        { id: "re3", title: "Grade-A CBD Executive Floor", category: "Commercial", description: "Full panoramic floor, 18 parking bays & private elevator lobby.", price: "8,500 KWD/mo", badge: "Commercial", meta: "650 m²" },
        { id: "re4", title: "Waterfront Loft Residence", category: "Apartments", description: "Floor-to-ceiling glass, Italian marble kitchen & concierge valet.", price: "195,000 KWD", badge: "New Launch", meta: "3 Beds" },
      ],
      ar: [
        { id: "re1", title: "بنتهاوس بإطلالة بحرية بانورامية", category: "بنتهاوس", description: "مساحة 420م² مع تراس خاص ونظام منزل ذكي كامل.", price: "485,000 د.ك", badge: "حصري", meta: "4 غرف" },
        { id: "re2", title: "فيلا معمارية حديثة بمسبح خاص", category: "فلل", description: "مساحة 680م² مع فناء مفتوح وسينما منزلية خاصة.", price: "620,000 د.ك", badge: "جاهزة", meta: "6 غرف" },
        { id: "re3", title: "طابق تجاري تنفيذي فاخر", category: "تجاري", description: "واجهات زجاجية كاملة مع 18 موقفاً ومصعد خاص.", price: "8,500 د.ك/شهر", badge: "تجاري", meta: "650 م²" },
        { id: "re4", title: "شقة لوفت على الواجهة البحرية", category: "شقق", description: "تشطيب رخام إيطالي وخدمة كونسيرج على مدار الساعة.", price: "195,000 د.ك", badge: "إطلاق جديد", meta: "3 غرف" },
      ],
    },
    features: {
      en: [
        { title: "Interactive 3D & Floorplan Explorer", desc: "Buyers inspect unit orientations, specs, and ROI projections seamlessly.", tag: "Immersive" },
        { title: "Private Advisor Scheduling", desc: "Instant VIP viewing bookings synced with your sales team calendar.", tag: "CRM Synced" },
        { title: "Bilingual Investor Dossiers", desc: "Switch seamlessly between Arabic RTL & English LTR with live currency.", tag: "KWD / AED" },
      ],
      ar: [
        { title: "استعراض المخططات والمواصفات", desc: "تصفح دقيق للمساحات والتفاصيل وعوائد الاستثمار بسهولة.", tag: "تفاعلي" },
        { title: "حجز معاينة خاصة فورية", desc: "ربط مباشر مع جدول المستشارين وتأكيد فوري عبر واتساب.", tag: "مربوط بـ CRM" },
        { title: "عرض ثنائي اللغة والعملات", desc: "تبديل سلس بين العربية والإنجليزية مع الدينار والدرهم.", tag: "KWD / AED" },
      ],
    },
    slots: ["11:00 AM", "01:30 PM", "04:00 PM", "06:00 PM"],
  },
  salons: {
    interactiveMode: "booking",
    catalogTitle: { en: "Signature Rituals & Instant Booking", ar: "الجلسات الفاخرة والحجز الفوري" },
    catalogSubtitle: { en: "Choose your treatment, pick your specialist, and confirm in 15 seconds.", ar: "اختر جلستك والأخصائية وأكد موعدك في 15 ثانية." },
    items: {
      en: [
        { id: "s1", title: "HydraGlow Glass-Skin Ritual", category: "Facial", description: "Deep cryo-infusion, medical collagen mask & LED light therapy.", price: "35.00 KWD", badge: "Most Booked", meta: "60 min" },
        { id: "s2", title: "Royal Organic Keratin Gloss", category: "Hair", description: "Botanical smoothing ritual, scalp detox spa & signature blowout.", price: "48.00 KWD", badge: "VIP Favorite", meta: "90 min" },
        { id: "s3", title: "Russian Builder Gel Spa", category: "Nails", description: "Precision Russian manicure, strengthening gel & aromatherapy.", price: "18.00 KWD", badge: "Express", meta: "45 min" },
        { id: "s4", title: "Bridal Private Suite Experience", category: "Bridal", description: "Full hair, editorial makeup & private VIP hospitality suite.", price: "145.00 KWD", badge: "Exclusive", meta: "180 min" },
      ],
      ar: [
        { id: "s1", title: "جلسة هيدراجلو لنضارة البشرة", category: "بشرة", description: "ترطيب عميق مع قناع الكولاجين وتقنية LED.", price: "35.00 د.ك", badge: "الأكثر حجزاً", meta: "60 دقيقة" },
        { id: "s2", title: "كيراتين عضوي ولمعان ملكي", category: "شعر", description: "تنعيم طبيعي مع سبا لفروة الرأس وتصفيف كامل.", price: "48.00 د.ك", badge: "مفضل VIP", meta: "90 دقيقة" },
        { id: "s3", title: "مانيكير روسي وسبا الأظافر", category: "أظافر", description: "عناية دقيقة مع طلاء جل مقوّي ومساج عطري.", price: "18.00 د.ك", badge: "سريع", meta: "45 دقيقة" },
        { id: "s4", title: "باقة العروس في الجناح الخاص", category: "عرائس", description: "تصفيف ومكياج فاخر مع ضيافة خاصة كاملة.", price: "145.00 د.ك", badge: "حصري", meta: "180 دقيقة" },
      ],
    },
    features: {
      en: [
        { title: "Zero-Conflict Specialist Calendar", desc: "Real-time staff availability prevents double bookings automatically.", tag: "Smart Slots" },
        { title: "WhatsApp Reminders & Deposit", desc: "Cuts no-shows by 62% with automated 24h confirmations.", tag: "-62% No-Show" },
        { title: "Client History & VIP Packages", desc: "Track preferred formulas, visits, and prepaid session bundles.", tag: "Client CRM" },
      ],
      ar: [
        { title: "جدولة ذكية بدون تعارض", desc: "عرض أوقات الأخصائيات الحقيقية لمنع تضارب المواعيد نهائياً.", tag: "مواعيد دقيقة" },
        { title: "تذكير واتساب وتأكيد الحجز", desc: "يقلل عدم الحضور بنسبة 62% مع رسائل تذكير تلقائية.", tag: "تذكير آلي" },
        { title: "ملفات العميلات وباقات VIP", desc: "تتبع الجلسات المفضلة ورصيد الباقات ونقاط الولاء.", tag: "CRM متكامل" },
      ],
    },
    slots: ["11:00 AM", "01:00 PM", "03:30 PM", "06:00 PM"],
  },
  healthcare: {
    interactiveMode: "booking",
    catalogTitle: { en: "Specialist Clinics & Same-Day Slots", ar: "العيادات التخصصية ومواعيد اليوم" },
    catalogSubtitle: { en: "Book directly with board-certified doctors and receive instant digital intake.", ar: "احجز مباشرة مع نخبة الأطباء مع ملف رقمي فوري." },
    items: {
      en: [
        { id: "h1", title: "3D Digital Smile Assessment", category: "Dental", description: "Full 3D intraoral scan with instant veneer & alignment preview.", price: "25.00 KWD", badge: "3D Scan", meta: "30 min" },
        { id: "h2", title: "Dermatology & AI Skin Mapping", category: "Derma", description: "Clinical skin diagnostics & customized laser treatment plan.", price: "30.00 KWD", badge: "Specialist", meta: "40 min" },
        { id: "h3", title: "Executive Preventive Checkup", category: "Wellness", description: "Complete blood panel, ECG & same-day digital lab dashboard.", price: "65.00 KWD", badge: "Same-Day", meta: "60 min" },
        { id: "h4", title: "Orthopedic & Sports Rehab", category: "Therapy", description: "Biomechanics evaluation & tailored recovery protocol.", price: "35.00 KWD", badge: "Popular", meta: "45 min" },
      ],
      ar: [
        { id: "h1", title: "تقييم الابتسامة الرقمية 3D", category: "أسنان", description: "مسح ثلاثي الأبعاد وتصور فوري للنتيجة النهائية.", price: "25.00 د.ك", badge: "مسح 3D", meta: "30 دقيقة" },
        { id: "h2", title: "الجلدية وتحليل البشرة بالـ AI", category: "جلدية", description: "تشخيص دقيق وخطة علاج مخصصة بالليزر.", price: "30.00 د.ك", badge: "استشاري", meta: "40 دقيقة" },
        { id: "h3", title: "الفحص الطبي الشامل التنفيذي", category: "وقائي", description: "تحاليل شاملة وتقرير رقمي فوري في نفس اليوم.", price: "65.00 د.ك", badge: "نفس اليوم", meta: "60 دقيقة" },
        { id: "h4", title: "العلاج الطبيعي والإصابات الرياضية", category: "تأهيل", description: "تقييم شامل وخطة استشفاء متخصصة.", price: "35.00 د.ك", badge: "مطلوب", meta: "45 دقيقة" },
      ],
    },
    features: {
      en: [
        { title: "Instant Doctor Slot Booking", desc: "Patients pick department, specialist, and time in under 20 seconds.", tag: "24/7 Booking" },
        { title: "Encrypted Digital Patient Portal", desc: "Secure lab reports, prescriptions, and follow-up schedules.", tag: "HIPAA-Ready" },
        { title: "Automated SMS & WhatsApp Alerts", desc: "Zero missed appointments with smart arrival instructions.", tag: "Auto Remind" },
      ],
      ar: [
        { title: "حجز فوري مع الأطباء", desc: "اختيار القسم والطبيب والوقت المناسب خلال ثوانٍ.", tag: "حجز 24/7" },
        { title: "بوابة مرضى رقمية آمنة", desc: "تقارير التحاليل والوصفات الطبية مشفرة ومحمية بالكامل.", tag: "أمان عالٍ" },
        { title: "تنبيهات واتساب التلقائية", desc: "تذكير بالمواعيد وإرشادات ما قبل الزيارة تلقائياً.", tag: "تذكير فوري" },
      ],
    },
    slots: ["09:30 AM", "11:45 AM", "02:30 PM", "05:15 PM"],
  },
  entertainment: {
    interactiveMode: "cart",
    catalogTitle: { en: "Attractions, VR Arenas & Instant QR Passes", ar: "التجارب التفاعلية وتذاكر QR الفورية" },
    catalogSubtitle: { en: "Skip the desk queue — buy timed sessions and scan straight into the arena.", ar: "تخطّ الطوابير — احجز جلستك وادخل مباشرة برمز QR." },
    items: {
      en: [
        { id: "e1", title: "Free-Roam VR Arena (4 Players)", category: "VR Arena", description: "Wireless 4K headsets, haptic vests & live spectator leaderboard.", price: "24.00 KWD", badge: "Squad Pass", meta: "30 min" },
        { id: "e2", title: "6-DOF F1 Motion Simulator", category: "Simulators", description: "Full hydraulic telemetry cockpit with multiplayer lap battles.", price: "6.50 KWD", badge: "Top Thrill", meta: "20 min" },
        { id: "e3", title: "VIP Unlimited All-Access Pass", category: "VIP Passes", description: "Fast-track entry to every ride, simulator + lounge drinks.", price: "19.00 KWD", badge: "Best Value", meta: "2 Hours" },
        { id: "e4", title: "Private Birthday & Corporate Buyout", category: "Events", description: "Dedicated host, custom tournament screen & catering lounge.", price: "180.00 KWD", badge: "Groups", meta: "Up to 20" },
      ],
      ar: [
        { id: "e1", title: "ساحة VR الحرة (4 لاعبين)", category: "VR", description: "نظارات 4K لاسلكية وسترات تفاعلية ولوحة نتائج حية.", price: "24.00 د.ك", badge: "للفرق", meta: "30 دقيقة" },
        { id: "e2", title: "محاكي سباقات F1 بـ 6 محاور", category: "محاكيات", description: "حركة هيدروليكية كاملة وتحديات جماعية مباشرة.", price: "6.50 د.ك", badge: "الأكثر إثارة", meta: "20 دقيقة" },
        { id: "e3", title: "تذكرة VIP دخول شامل بلا حدود", category: "VIP", description: "أولوية الدخول لجميع الألعاب مع ضيافة مجانية.", price: "19.00 د.ك", badge: "أفضل قيمة", meta: "ساعتان" },
        { id: "e4", title: "حجز حفلات أعياد ميلاد وشركات", category: "فعاليات", description: "منظم خاص وبطولة حية ومنطقة ضيافة مغلقة.", price: "180.00 د.ك", badge: "مجموعات", meta: "حتى 20 شخص" },
      ],
    },
    features: {
      en: [
        { title: "Instant QR Gate Ticketing", desc: "Automated timed capacity control prevents arena overcrowding.", tag: "Zero Queue" },
        { title: "Digital Waivers Before Arrival", desc: "Guests sign safety waivers on mobile before walking in.", tag: "Fast Check-in" },
        { title: "Live Leaderboards & Replays", desc: "Shareable session scores drive organic social media buzz.", tag: "Viral Loop" },
      ],
      ar: [
        { title: "تذاكر QR فورية للبوابات", desc: "إدارة تلقائية للطاقة الاستيعابية بدون انتظار.", tag: "دخول فوري" },
        { title: "توقيع الإقرار الرقمي مسبقاً", desc: "يوقع الزوار من هواتفهم قبل الوصول لتسريع الدخول.", tag: "إجراء سريع" },
        { title: "لوحات نتائج مباشرة", desc: "نتائج حية قابلة للمشاركة لتعزيز الحماس والتسويق.", tag: "تجربة حماسية" },
      ],
    },
    slots: ["04:00 PM", "06:00 PM", "08:00 PM", "10:00 PM"],
  },
  hotels: {
    interactiveMode: "booking",
    catalogTitle: { en: "Direct Suites & Exclusive Member Rates", ar: "الأجنحة الفاخرة والحجز المباشر" },
    catalogSubtitle: { en: "Best-rate guarantee with complimentary late checkout when booking direct.", ar: "ضمان أفضل سعر مع مغادرة متأخرة مجانية عند الحجز المباشر." },
    items: {
      en: [
        { id: "ho1", title: "Royal Gulf View Suite", category: "Suites", description: "Panoramic sea terrace, private butler & breakfast for two.", price: "145.00 KWD", badge: "Direct Rate", meta: "Per Night" },
        { id: "ho2", title: "Executive Club Sky Room", category: "Rooms", description: "Club lounge access, express fiber & complimentary airport car.", price: "84.00 KWD", badge: "Business", meta: "Per Night" },
        { id: "ho3", title: "Two-Bedroom Family Residence", category: "Residences", description: "Full kitchen, private dining area & kids club access.", price: "190.00 KWD", badge: "Families", meta: "Per Night" },
      ],
      ar: [
        { id: "ho1", title: "الجناح الملكي بإطلالة الخليج", category: "أجنحة", description: "تراس بحري بانورامي وخدمة خاصة وإفطار فاخر.", price: "145.00 د.ك", badge: "سعر مباشر", meta: "لليلة" },
        { id: "ho2", title: "غرفة النادي التنفيذي", category: "غرف", description: "دخول اللاونج التنفيذي وتوصيل مجاني للمطار.", price: "84.00 د.ك", badge: "أعمال", meta: "لليلة" },
        { id: "ho3", title: "إقامة عائلية بغرفتين نوم", category: "عائلات", description: "مطبخ متكامل وصالة واسعة ونادي أطفال.", price: "190.00 د.ك", badge: "للعائلات", meta: "لليلة" },
      ],
    },
    features: {
      en: [
        { title: "Zero-OTA Direct Booking Engine", desc: "Save 15-22% commission on every direct room reservation.", tag: "Save 20%" },
        { title: "In-Room QR Dining & Concierge", desc: "Guests order room service or spa bookings from their phone.", tag: "+28% Upsell" },
        { title: "VIP Loyalty Member Portal", desc: "Instant tier upgrades, room preferences & digital check-in.", tag: "Direct Loyalty" },
      ],
      ar: [
        { title: "محرك حجز مباشر بدون عمولات", desc: "وفر 15-22% من عمولات مواقع الحجز العالمية.", tag: "توفير 20%" },
        { title: "خدمة غرف وكونسيرج عبر QR", desc: "طلب الطعام والسبا مباشرة من هاتف النزيل.", tag: "+28% مبيعات" },
        { title: "بوابة ولاء كبار الشخصيات", desc: "ترقيات فورية وتسجيل دخول رقمي قبل الوصول.", tag: "ولاء مباشر" },
      ],
    },
    slots: ["Check-in 2 PM", "Early 11 AM", "VIP Airport Car"],
  },
  education: {
    interactiveMode: "booking",
    catalogTitle: { en: "Programs, Cohorts & Instant Enrollment", ar: "البرامج الأكاديمية والتسجيل الفوري" },
    catalogSubtitle: { en: "Accredited live tracks with interactive student portal and certificates.", ar: "مسارات معتمدة مع بوابة طلاب تفاعلية وشهادات رقمية." },
    items: {
      en: [
        { id: "ed1", title: "AI Product & Leadership Bootcamp", category: "Bootcamps", description: "6-week live mentor cohort with real capstone portfolio.", price: "180.00 KWD", badge: "Next Cohort", meta: "6 Weeks" },
        { id: "ed2", title: "Executive Digital Mastery Pass", category: "All-Access", description: "Unlimited access to 40+ courses, live workshops & community.", price: "240.00 KWD", badge: "Best Value", meta: "12 Months" },
        { id: "ed3", title: "Private Corporate Team Training", category: "Enterprise", description: "Tailored curriculum for 15+ team members with progress analytics.", price: "950.00 KWD", badge: "Teams", meta: "Custom" },
      ],
      ar: [
        { id: "ed1", title: "معسكر الذكاء الاصطناعي والقيادة", category: "معسكرات", description: "6 أسابيع بث مباشر ومشروع تخرج عملي وشهادة معتمدة.", price: "180.00 د.ك", badge: "الدفعة القادمة", meta: "6 أسابيع" },
        { id: "ed2", title: "اشتراك الأكاديمية السنوي الشامل", category: "اشتراك مفتوح", description: "وصول لأكثر من 40 دورة وورش عمل حية.", price: "240.00 د.ك", badge: "أفضل قيمة", meta: "12 شهراً" },
        { id: "ed3", title: "تدريب فرق الشركات والمؤسسات", category: "للشركات", description: "منهج مخصص لـ 15+ موظفاً مع تقارير أداء.", price: "950.00 د.ك", badge: "مؤسسي", meta: "مخصص" },
      ],
    },
    features: {
      en: [
        { title: "Interactive Student Dashboard", desc: "Video lessons, live assignments, and verified QR certificates.", tag: "Full LMS" },
        { title: "Instant Online Enrollment", desc: "Installment & KNET checkout with automated seat confirmation.", tag: "Fast Enroll" },
        { title: "Live Mentor Sessions", desc: "Built-in calendar sync and automated attendance tracking.", tag: "Live Cohorts" },
      ],
      ar: [
        { title: "لوحة طلاب تفاعلية", desc: "دروس مرئية ومهام عملية وشهادات معتمدة برمز QR.", tag: "LMS متكامل" },
        { title: "تسجيل ودفع إلكتروني فوري", desc: "دفع مباشر وتأكيد فوري للمقعد والجدول الدراسي.", tag: "تسجيل سريع" },
        { title: "جلسات حية مع الخبراء", desc: "مزامنة التقويم ومتابعة الحضور والتقييم تلقائياً.", tag: "بث مباشر" },
      ],
    },
    slots: ["Sun 6:00 PM", "Tue 7:30 PM", "Sat 11:00 AM"],
  },
  fitness: {
    interactiveMode: "cart",
    catalogTitle: { en: "Memberships, Classes & Personal Coaching", ar: "العضويات والحصص والتدريب الشخصي" },
    catalogSubtitle: { en: "24/7 QR turnstile access, biometric tracking & instant class booking.", ar: "دخول 24/7 بالـ QR ومتابعة الأداء وحجز الحصص فوراً." },
    items: {
      en: [
        { id: "f1", title: "Black Tier Unlimited Access", category: "Membership", description: "24/7 QR access, recovery sauna, unlimited classes & InBody.", price: "55.00 KWD/mo", badge: "Most Popular", meta: "Monthly" },
        { id: "f2", title: "1-on-1 Performance Coaching (12x)", category: "Coaching", description: "Dedicated elite trainer + custom meal & progress app.", price: "165.00 KWD", badge: "Pro Coach", meta: "12 Sessions" },
        { id: "f3", title: "HIIT & Recovery 10-Class Pack", category: "Classes", description: "Flexible pack valid 90 days across all studio branches.", price: "42.00 KWD", badge: "Flexible", meta: "10 Classes" },
      ],
      ar: [
        { id: "f1", title: "العضوية السوداء الشاملة", category: "عضويات", description: "دخول 24/7 وساونا وحصص جماعية وفحص InBody شهري.", price: "55.00 د.ك/شهر", badge: "الأكثر طلباً", meta: "شهري" },
        { id: "f2", title: "باقة التدريب الشخصي (12 جلسة)", category: "تدريب خاص", description: "مدرب محترف وخطة تغذية ومتابعة عبر التطبيق.", price: "165.00 د.ك", badge: "مدرب خاص", meta: "12 جلسة" },
        { id: "f3", title: "باقة 10 حصص لياقة واستشفاء", category: "حصص", description: "صالحة لمدة 90 يوماً في جميع فروع النادي.", price: "42.00 د.ك", badge: "مرنة", meta: "10 حصص" },
      ],
    },
    features: {
      en: [
        { title: "Mobile QR Gate Access", desc: "Members scan their phone at the club gate with auto renewal alerts.", tag: "Smart Entry" },
        { title: "Live Class Capacity & Waitlist", desc: "Instant spot reservation with automated waitlist promotion.", tag: "Zero Friction" },
        { title: "Coach & Member Progress App", desc: "Workout logs, body scans, and recurring subscriptions.", tag: "Retention+" },
      ],
      ar: [
        { title: "دخول ذكي بالـ QR", desc: "دخول فوري من الهاتف مع تنبيهات تجديد الاشتراك تلقائياً.", tag: "دخول ذكي" },
        { title: "حجز الحصص وقائمة الانتظار", desc: "تأكيد فوري للمقاعد وإشعار تلقائي عند توفر مكان.", tag: "حجز سريع" },
        { title: "متابعة التقدم والقياسات", desc: "سجل التمارين والفحوصات والاشتراكات المتجددة.", tag: "تطبيق متكامل" },
      ],
    },
    slots: ["07:00 AM", "05:30 PM", "07:00 PM", "08:30 PM"],
  },
  logistics: {
    interactiveMode: "booking",
    catalogTitle: { en: "Fleet Dispatch & Express B2B Shipping", ar: "الشحن السريع وإدارة الأساطيل" },
    catalogSubtitle: { en: "Live GPS tracking links, instant API webhooks & same-day GCC waves.", ar: "روابط تتبع GPS لحظية وربط API وتوصيل في نفس اليوم." },
    items: {
      en: [
        { id: "l1", title: "Same-Day Express Dispatch", category: "Express", description: "Live GPS link, photo proof-of-delivery & COD settlement.", price: "2.25 KWD", badge: "Live GPS", meta: "< 3 Hours" },
        { id: "l2", title: "Dedicated B2B Fleet (5 Vans)", category: "Enterprise", description: "Branded vehicles, SLA telemetry & monthly corporate billing.", price: "1,250 KWD/mo", badge: "Corporate", meta: "Monthly" },
        { id: "l3", title: "Cold-Chain Controlled Delivery", category: "Specialized", description: "Temperature-logged vans for F&B and pharma compliance.", price: "3.90 KWD", badge: "Temp-Logged", meta: "2-8°C" },
      ],
      ar: [
        { id: "l1", title: "توصيل سريع في نفس اليوم", category: "سريع", description: "رابط GPS مباشر وإثبات تسليم بالصورة وتحصيل فوري.", price: "2.25 د.ك", badge: "تتبع حي", meta: "أقل من 3 ساعات" },
        { id: "l2", title: "أسطول مخصص للشركات (5 مركبات)", category: "للشركات", description: "مركبات بهوية شركتك ولوحة تقارير أداء وفوترة شهرية.", price: "1,250 د.ك/شهر", badge: "مؤسسي", meta: "شهري" },
        { id: "l3", title: "توصيل مبرد بدرجة حرارة مضبوطة", category: "مبرد", description: "مراقبة حرارية لحظية للأغذية والمستحضرات الطبية.", price: "3.90 د.ك", badge: "مراقب حرارياً", meta: "2-8°C" },
      ],
    },
    features: {
      en: [
        { title: "Real-Time GPS Tracking Portal", desc: "Share branded live driver maps directly with every recipient.", tag: "Live Map" },
        { title: "REST & Webhook Store Sync", desc: "Auto-create waybills from Shopify, WooCommerce or custom POS.", tag: "API Ready" },
        { title: "Automated COD Reconciliation", desc: "Instant driver cash-out ledger and merchant settlement reports.", tag: "Zero Errors" },
      ],
      ar: [
        { title: "بوابة تتبع GPS لحظية", desc: "خريطة حية لموقع السائق بهوية شركتك لكل عميل.", tag: "خريطة حية" },
        { title: "ربط API فوري مع المتاجر", desc: "إصدار بوالص الشحن تلقائياً من المتاجر وأنظمة POS.", tag: "ربط API" },
        { title: "تسوية تلقائية للدفع عند الاستلام", desc: "تقارير دقيقة للمبالغ المحصلة وتسويات التجار.", tag: "دقة 100%" },
      ],
    },
    slots: ["Instant Pickup", "12:00 PM Wave", "05:00 PM Wave"],
  },
  corporate: {
    interactiveMode: "booking",
    catalogTitle: { en: "Enterprise Solutions & Executive Advisory", ar: "الحلول المؤسسية والاستشارات التنفيذية" },
    catalogSubtitle: { en: "Custom software, ERP integrations & executive BI command centers.", ar: "أنظمة مخصصة وربط ERP ولوحات ذكاء أعمال تنفيذية." },
    items: {
      en: [
        { id: "c1", title: "Digital Transformation Blueprint", category: "Advisory", description: "Architecture audit, security review & 90-day rollout plan.", price: "950 KWD", badge: "Executive", meta: "2 Weeks" },
        { id: "c2", title: "Unified Executive BI Command Hub", category: "Platforms", description: "Live multi-entity KPIs, automated finance reports & RBAC.", price: "2,400 KWD", badge: "Flagship", meta: "4 Weeks" },
        { id: "c3", title: "AI Workflow & ERP Automation", category: "AI & ERP", description: "Eliminate manual reporting with custom AI agents & n8n flows.", price: "1,650 KWD", badge: "High ROI", meta: "3 Weeks" },
      ],
      ar: [
        { id: "c1", title: "خارطة التحول الرقمي المؤسسي", category: "استشارات", description: "تقييم معماري وأمني وخطة تنفيذ واضحة لـ 90 يوماً.", price: "950 د.ك", badge: "تنفيذي", meta: "أسبوعان" },
        { id: "c2", title: "لوحة ذكاء الأعمال الموحّدة", category: "منصات", description: "مؤشرات أداء لحظية وتقارير مالية آلية وصلاحيات دقيقة.", price: "2,400 د.ك", badge: "رئيسي", meta: "4 أسابيع" },
        { id: "c3", title: "أتمتة العمليات والذكاء الاصطناعي", category: "أتمتة AI", description: "تقليل العمل اليدوي بربط ERP ووكلاء ذكاء اصطناعي.", price: "1,650 د.ك", badge: "عائد مرتفع", meta: "3 أسابيع" },
      ],
    },
    features: {
      en: [
        { title: "Role-Based Enterprise Security", desc: "SSO, audit trails, row-level isolation & zero-downtime cloud.", tag: "SOC-Ready" },
        { title: "Real-Time Financial Telemetry", desc: "Executive dashboards updated live across branches & units.", tag: "Live BI" },
        { title: "Bespoke ERP / CRM Bridges", desc: "Clean API connectors to SAP, Odoo, Zoho & legacy databases.", tag: "Unified Data" },
      ],
      ar: [
        { title: "أمان مؤسسي وصلاحيات متقدمة", desc: "سجلات تدقيق كاملة وعزل بيانات وأعلى معايير الحماية.", tag: "أمان متقدم" },
        { title: "مؤشرات مالية لحظية", desc: "لوحات تنفيذية محدثة فورياً لجميع الفروع والوحدات.", tag: "BI لحظي" },
        { title: "تكامل مع أنظمة ERP و CRM", desc: "ربط مرن مع SAP و Odoo والأنظمة القائمة.", tag: "بيانات موحدة" },
      ],
    },
    slots: ["Sun 10:00 AM", "Tue 02:00 PM", "Thu 11:00 AM"],
  },
  startups: {
    interactiveMode: "booking",
    catalogTitle: { en: "Product Modules & Launch Packages", ar: "وحدات المنصة وباقات الإطلاق" },
    catalogSubtitle: { en: "Built for speed, scalability, and instant investor-ready demos.", ar: "مصممة للسرعة والتوسع وعرض مبهر أمام المستثمرين." },
    items: {
      en: [
        { id: "st1", title: "AI Copilot Workspace Engine", category: "Core", description: "Multi-tenant workspaces, streaming AI actions & smart memory.", price: "29 KWD/mo", badge: "Popular", meta: "15 Seats" },
        { id: "st2", title: "Automated Billing & Subscriptions", category: "Monetization", description: "KNET, Apple Pay, Stripe & automated renewal invoicing.", price: "49 KWD/mo", badge: "Growth", meta: "Unlimited" },
        { id: "st3", title: "Enterprise API & SSO Suite", category: "Scale", description: "Custom webhooks, SLA guarantees & dedicated isolation.", price: "119 KWD/mo", badge: "Enterprise", meta: "Custom SLA" },
      ],
      ar: [
        { id: "st1", title: "مساحة عمل ذكية بالـ AI", category: "أساسي", description: "متعددة المستأجرين مع أوامر ذكاء اصطناعي فورية.", price: "29 د.ك/شهر", badge: "الأكثر طلباً", meta: "15 مقعداً" },
        { id: "st2", title: "الاشتراكات والفوترة التلقائية", category: "نمو", description: "دعم KNET و Apple Pay و Stripe وتجديد تلقائي.", price: "49 د.ك/شهر", badge: "نمو", meta: "غير محدود" },
        { id: "st3", title: "حزمة API والمؤسسات الكبرى", category: "توسع", description: "ربط متقدم وعزل بيانات كامل ودعم فني مخصص.", price: "119 د.ك/شهر", badge: "مؤسسات", meta: "SLA مخصص" },
      ],
    },
    features: {
      en: [
        { title: "Sub-Second Edge Performance", desc: "Engineered for 60 FPS mobile fluency and instant interaction.", tag: "< 0.6s Load" },
        { title: "Multi-Tenant Ready Day 1", desc: "Clean database isolation, roles, and API keys built in.", tag: "Scale Ready" },
        { title: "Built-In Growth Analytics", desc: "Track activation funnels, retention, and revenue in real time.", tag: "Live Metrics" },
      ],
      ar: [
        { title: "سرعة فائقة أقل من ثانية", desc: "أداء 60 إطار بالثانية وسلاسة كاملة على الموبايل.", tag: "سرعة فائقة" },
        { title: "بنية قابلة للتوسع العالمي", desc: "عزل بيانات وصلاحيات وربط API جاهز من اليوم الأول.", tag: "جاهز للتوسع" },
        { title: "تحليلات نمو مدمجة", desc: "قياس التحويلات والاحتفاظ بالعملاء والإيرادات لحظياً.", tag: "تحليلات حية" },
      ],
    },
    slots: ["14-Day Free Trial", "Founder Demo Call", "Architecture Review"],
  },
};

function buildDefaultPricingTiers(lang: "en" | "ar", brandName: string): SitePricingTier[] {
  if (lang === "ar") {
    return [
      {
        name: "الباقة الأساسية",
        price: "29 د.ك / شهر",
        description: `مثالية للبداية السريعة مع ${brandName}.`,
        perks: ["تجربة ويب وموبايل سريعة", "دعم العربية والإنجليزية", "تنبيهات واتساب فورية"],
      },
      {
        name: "باقة النمو (الأكثر طلباً)",
        price: "79 د.ك / شهر",
        description: "الأفضل للفرق والعلامات سريعة النمو.",
        perks: ["كل مميزات الباقة الأساسية", "ربط الدفع KNET و Apple Pay", "لوحة تحكم وتقارير حية", "برنامج ولاء ونقاط VIP"],
        highlighted: true,
      },
      {
        name: "باقة المؤسسات",
        price: "189 د.ك / شهر",
        description: "حلول مخصصة متعددة الفروع مع ربط API.",
        perks: ["فروع غير محدودة", "أتمتة بالذكاء الاصطناعي", "مدير حساب ودعم 24/7"],
      },
    ];
  }
  return [
    {
      name: "Starter",
      price: "29 KWD / mo",
      description: `Everything needed to launch ${brandName} fast.`,
      perks: ["Sub-second web & mobile UX", "Bilingual EN & AR ready", "Instant WhatsApp alerts"],
    },
    {
      name: "Growth",
      price: "79 KWD / mo",
      description: "Built for ambitious brands scaling direct revenue.",
      perks: ["Everything in Starter", "KNET & Apple Pay checkout", "Live owner analytics hub", "VIP loyalty & repeat engine"],
      highlighted: true,
    },
    {
      name: "Enterprise",
      price: "189 KWD / mo",
      description: "Multi-branch operations, custom API & priority SLA.",
      perks: ["Unlimited branches & staff", "AI workflow automation", "Dedicated 24/7 engineering SLA"],
    },
  ];
}

function buildDefaultTestimonials(lang: "en" | "ar", brandName: string, city: string) {
  if (lang === "ar") {
    return [
      { quote: `تجربة ${brandName} الرقمية اختصرت علينا نصف الوقت ورفعت الطلبات المباشرة بشكل مذهل.`, author: "فهد العتيبي", role: `عميل مميز · ${city}` },
      { quote: "التصميم سلس جداً على الموبايل، والدفع والتأكيد يتم في ثوانٍ بدون أي تعقيد.", author: "نورة المنصور", role: `عضوة VIP · ${city}` },
      { quote: "أفضل تجربة مستخدم جربتها في هذا المجال — سرعة وأناقة واحترافية عالية.", author: "أحمد الكندري", role: "رائد أعمال" },
    ];
  }
  return [
    { quote: `${brandName} feels effortlessly fast. Ordering and booking takes seconds on mobile.`, author: "Fahad Al-Otaibi", role: `VIP Client · ${city}` },
    { quote: "Cleanest interface in the region — zero clutter, instant confirmation, and luxury polish.", author: "Noura Al-Mansoor", role: `Member · ${city}` },
    { quote: "Switched completely to direct booking through their platform. Night and day difference.", author: "Tariq Al-Kandari", role: "Founder & Advisor" },
  ];
}

function buildDefaultFaqs(lang: "en" | "ar", brandName: string) {
  if (lang === "ar") {
    return [
      { q: `كيف أبدأ الطلب أو الحجز عبر ${brandName}؟`, a: "اختر الخدمة أو المنتج من القائمة التفاعلية أعلاه واضغط للتأكيد الفوري خلال ثوانٍ." },
      { q: "ما هي طرق الدفع المتاحة؟", a: "ندعم KNET و Apple Pay والبطاقات البنكية بتشفير كامل وآمن 100%." },
      { q: "هل تتوفر خدمة فورية عبر واتساب؟", a: "نعم، تصلك تفاصيل طلبك أو حجزك وتحديثاته تلقائياً عبر واتساب." },
    ];
  }
  return [
    { q: `How fast is booking or ordering on ${brandName}?`, a: "Select any item or slot above and complete checkout or confirmation in under 15 seconds." },
    { q: "Which payment methods are supported?", a: "KNET, Apple Pay, Visa/Mastercard, and corporate invoicing with zero card data stored." },
    { q: "Do I receive instant confirmation?", a: "Yes — every order or appointment triggers an instant digital receipt and WhatsApp update." },
  ];
}

function buildFigmaFromSiteSpec(spec: GeneratedSiteSpec): FigmaConceptionSpec {
  const isLight = spec.theme === "light";
  const radiusToken =
    spec.style === "minimalist" || spec.style === "corporate" ? "12px / 16px" : "20px / 28px";

  return {
    documentName: `${spec.brandName} v${spec.version} — Live Architecture.fig`,
    gridSystem: "12-Col Fluid · 8pt Auto-Layout",
    radiusToken,
    componentCount: 14 + spec.sections.length * 2,
    colorTokens: [
      { name: "brand/primary", role: "Primary CTA & Active State", hex: spec.primaryColor },
      { name: "brand/secondary", role: "Secondary Accent & Glow", hex: spec.secondaryColor },
      { name: "surface/canvas", role: "Page Background", hex: isLight ? "#F8FAFC" : "#07090F" },
      { name: "surface/card", role: "Elevated Card Surface", hex: isLight ? "#FFFFFF" : "#0F1320" },
      { name: "text/primary", role: "Primary Typography", hex: isLight ? "#0F172A" : "#F8FAFC" },
      { name: "status/live", role: "Live Sync Badge", hex: "#10B981" },
    ],
    typographyScale: [
      { style: "Display / Hero", font: spec.fontFamily === "serif" ? "Playfair / Cairo" : "Space Grotesk / Cairo", size: "52px", weight: "700 Bold", lineHeight: "1.06" },
      { style: "H1 / Section", font: "Space Grotesk / Cairo", size: "32px", weight: "700 Bold", lineHeight: "1.18" },
      { style: "H2 / Card", font: "Inter / Cairo", size: "18px", weight: "600 SemiBold", lineHeight: "1.32" },
      { style: "Body / UI", font: "Inter / Cairo", size: "15px", weight: "400 Regular", lineHeight: "1.60" },
      { style: "Mono / Badges", font: "JetBrains Mono", size: "12px", weight: "500 Medium", lineHeight: "1.40" },
    ],
    artboards: [
      {
        id: "ab-desktop",
        code: "01",
        name: "Desktop Flagship",
        viewport: "1440 × 900",
        width: 1440,
        height: 900,
        autoLayout: "Vertical · Gap 56px · Padding 64px",
        layers: spec.sections.slice(0, 5).map((sec) => ({
          name: `Section / ${sec.toUpperCase()}`,
          type: sec === "hero" ? "FRAME" : "COMPONENT",
          spec: `Auto-Layout · Responsive 12-Col · ${spec.theme.toUpperCase()}`,
        })),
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
          { name: "Header / Sticky Mobile Nav", type: "COMPONENT", spec: "H 56px · Safe Area" },
          { name: "Hero / Conversion Focus", type: "FRAME", spec: "1-Col · Thumb CTA" },
          { name: "Catalog / Filterable Cards", type: "INSTANCE", spec: "Swipe & Tap Add" },
          { name: "Drawer / Express Checkout", type: "COMPONENT", spec: "Bottom Sheet · KNET" },
        ],
      },
      {
        id: "ab-ops",
        code: "03",
        name: "Owner & POS Command",
        viewport: "1024 × 768",
        width: 1024,
        height: 768,
        autoLayout: "Sidebar 220px + Live Metrics Grid",
        layers: [
          { name: "KPI Strip / Revenue & Orders", type: "COMPONENT", spec: "3 Live Telemetry Cards" },
          { name: "Queue / Incoming Orders & Slots", type: "FRAME", spec: "Realtime Sync < 120ms" },
          { name: "CRM / VIP Customers & Loyalty", type: "INSTANCE", spec: "Automated Retention" },
        ],
      },
    ],
    userFlow: [
      { from: "01 Desktop / 02 Mobile", to: spec.interactiveMode === "cart" ? "Slide-Over Cart Drawer" : "Instant Booking Modal", trigger: "CTA / Item Click" },
      { from: "Checkout / Booking", to: "Instant Receipt & WhatsApp", trigger: "Confirm Action" },
      { from: "Instant Receipt", to: "03 Owner & POS Command", trigger: "Realtime Sync" },
    ],
  };
}

/**
 * Compiles a COMPLETE, self-contained, scrollable, interactive live website HTML document
 * rendered inside a sandboxed inspect-only iframe (zero download, zero right-click, real UX).
 */
export function renderSiteSpecToHtml(spec: GeneratedSiteSpec): string {
  const isLight = spec.theme === "light";
  const isAr = spec.language === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const bg = isLight ? "#F8FAFC" : "#07090F";
  const surface = isLight ? "#FFFFFF" : "#0F1320";
  const surfaceAlt = isLight ? "#F1F5F9" : "#14192B";
  const text = isLight ? "#0F172A" : "#F8FAFC";
  const muted = isLight ? "#475569" : "#94A3B8";
  const border = isLight ? "rgba(15,23,42,0.10)" : "rgba(255,255,255,0.10)";
  const radius =
    spec.style === "minimalist" || spec.style === "corporate" ? "14px" : "22px";
  const fontStack =
    spec.fontFamily === "serif"
      ? "'Georgia', 'Times New Roman', serif"
      : spec.fontFamily === "mono"
      ? "ui-monospace, SFMono-Regular, Menlo, monospace"
      : "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

  const categories = Array.from(new Set(spec.items.map((i) => i.category)));
  const allLabel = isAr ? "الكل" : "All";
  const actionBtnLabel =
    spec.interactiveMode === "cart"
      ? isAr
        ? "أضف للسلة +"
        : "Add to Bag +"
      : isAr
      ? "احجز الآن"
      : "Book Slot";

  const itemsJson = JSON.stringify(spec.items).replace(/</g, "\\u003c");
  const slotsJson = JSON.stringify(spec.bookingSlots).replace(/</g, "\\u003c");

  const hasSection = (s: SiteSectionType) => spec.sections.includes(s);

  return `<!DOCTYPE html>
<html lang="${spec.language}" dir="${dir}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(spec.brandName)} — Live Prototype</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    font-family: ${fontStack};
    background: ${bg};
    color: ${text};
    line-height: 1.55;
    -webkit-user-select: none;
    user-select: none;
    overflow-x: hidden;
  }
  a { color: inherit; text-decoration: none; }
  button { font-family: inherit; cursor: pointer; }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 0 22px; }

  /* Subtle non-intrusive inspect-only watermark */
  .wm {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 90;
    opacity: 0.045;
    background-image: repeating-linear-gradient(
      -28deg,
      transparent 0 110px,
      ${spec.primaryColor} 110px 111px
    );
  }
  .wm-pill {
    position: fixed;
    bottom: 12px;
    ${isAr ? "left" : "right"}: 14px;
    z-index: 95;
    background: rgba(8, 10, 18, 0.86);
    color: #94A3B8;
    border: 1px solid rgba(255,255,255,0.14);
    backdrop-filter: blur(10px);
    padding: 5px 11px;
    border-radius: 999px;
    font-size: 10px;
    font-family: ui-monospace, monospace;
    letter-spacing: 0.08em;
    pointer-events: none;
  }

  /* Promo bar */
  .promo {
    background: linear-gradient(90deg, ${spec.primaryColor}, ${spec.secondaryColor});
    color: #07090F;
    text-align: center;
    padding: 8px 14px;
    font-size: 12px;
    font-weight: 700;
  }

  /* Sticky Glass Navbar */
  header {
    position: sticky;
    top: 0;
    z-index: 50;
    background: ${isLight ? "rgba(248,250,252,0.86)" : "rgba(7,9,15,0.82)"};
    backdrop-filter: blur(16px);
    border-bottom: 1px solid ${border};
  }
  .nav-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    height: 66px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 800;
    font-size: 16px;
    letter-spacing: -0.02em;
  }
  .brand-mark {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: linear-gradient(135deg, ${spec.primaryColor}, ${spec.secondaryColor});
    display: grid;
    place-items: center;
    color: #07090F;
    font-weight: 900;
    font-size: 14px;
  }
  .nav-links {
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: 13px;
    color: ${muted};
    font-weight: 500;
  }
  .nav-links a:hover { color: ${text}; }
  .nav-cta {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: ${spec.primaryColor};
    color: #07090F;
    border: 0;
    padding: 9px 16px;
    border-radius: 999px;
    font-weight: 700;
    font-size: 12px;
    transition: transform .18s ease, filter .18s ease;
  }
  .nav-cta:hover { transform: translateY(-1px); filter: brightness(1.08); }
  .badge-count {
    background: #07090F;
    color: ${spec.primaryColor};
    border-radius: 999px;
    padding: 1px 7px;
    font-size: 11px;
    font-weight: 800;
  }

  /* Hero */
  .hero {
    position: relative;
    padding: 68px 0 54px;
    overflow: hidden;
  }
  .hero-glow {
    position: absolute;
    top: -120px;
    left: 50%;
    transform: translateX(-50%);
    width: 760px;
    height: 360px;
    background: radial-gradient(circle, ${spec.primaryColor}33 0%, ${spec.secondaryColor}18 45%, transparent 72%);
    filter: blur(24px);
    pointer-events: none;
  }
  .hero-grid {
    position: relative;
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 36px;
    align-items: center;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 13px;
    border-radius: 999px;
    border: 1px solid ${spec.primaryColor}55;
    background: ${spec.primaryColor}14;
    color: ${isLight ? text : spec.primaryColor};
    font-size: 12px;
    font-weight: 600;
    margin-bottom: 18px;
  }
  .hero h1 {
    margin: 0;
    font-size: clamp(32px, 4.4vw, 54px);
    line-height: 1.08;
    letter-spacing: -0.03em;
    font-weight: 800;
  }
  .hero p {
    margin: 18px 0 28px;
    font-size: 16px;
    color: ${muted};
    max-width: 540px;
  }
  .cta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  .btn-primary {
    background: linear-gradient(135deg, ${spec.primaryColor}, ${spec.secondaryColor});
    color: #07090F;
    border: 0;
    padding: 13px 24px;
    border-radius: 999px;
    font-weight: 800;
    font-size: 14px;
    box-shadow: 0 12px 32px ${spec.primaryColor}35;
    transition: transform .18s ease, filter .18s ease;
  }
  .btn-primary:hover { transform: translateY(-2px); filter: brightness(1.06); }
  .btn-ghost {
    background: ${surface};
    color: ${text};
    border: 1px solid ${border};
    padding: 13px 22px;
    border-radius: 999px;
    font-weight: 600;
    font-size: 14px;
    transition: border-color .18s ease;
  }
  .btn-ghost:hover { border-color: ${spec.primaryColor}; }

  /* Hero Interactive Preview Card */
  .hero-stage {
    background: ${surface};
    border: 1px solid ${border};
    border-radius: ${radius};
    padding: 20px;
    box-shadow: 0 26px 70px rgba(0,0,0,${isLight ? "0.08" : "0.45"});
  }
  .stage-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: ${muted};
    padding-bottom: 12px;
    margin-bottom: 14px;
    border-bottom: 1px solid ${border};
  }
  .live-dot {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #10B981;
    font-weight: 700;
  }
  .live-dot::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #10B981;
    box-shadow: 0 0 10px #10B981;
  }
  .mini-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px;
    border-radius: 14px;
    background: ${surfaceAlt};
    border: 1px solid ${border};
    margin-bottom: 10px;
  }
  .mini-card strong { display: block; font-size: 13px; }
  .mini-card span { font-size: 11px; color: ${muted}; }
  .mini-price {
    color: ${isLight ? text : spec.primaryColor};
    font-weight: 800;
    font-size: 13px;
    white-space: nowrap;
  }

  /* Stats Strip */
  .stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    margin: 12px 0 54px;
  }
  .stat-box {
    background: ${surface};
    border: 1px solid ${border};
    border-radius: ${radius};
    padding: 20px;
    text-align: center;
  }
  .stat-val {
    font-size: 28px;
    font-weight: 800;
    color: ${isLight ? text : spec.primaryColor};
    letter-spacing: -0.02em;
  }
  .stat-lbl { font-size: 12px; color: ${muted}; margin-top: 4px; }

  /* Section Headings */
  section.block { padding: 48px 0; }
  .sec-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 24px;
  }
  .sec-head h2 {
    margin: 0;
    font-size: clamp(24px, 3vw, 34px);
    letter-spacing: -0.02em;
  }
  .sec-head p { margin: 6px 0 0; color: ${muted}; font-size: 14px; }

  /* Filter Pills */
  .filters { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip {
    background: ${surface};
    color: ${muted};
    border: 1px solid ${border};
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    transition: all .15s ease;
  }
  .chip.active, .chip:hover {
    background: ${spec.primaryColor};
    color: #07090F;
    border-color: ${spec.primaryColor};
  }

  /* Catalog Cards */
  .grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
  }
  .card {
    background: ${surface};
    border: 1px solid ${border};
    border-radius: ${radius};
    padding: 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 16px;
    transition: transform .18s ease, border-color .18s ease;
  }
  .card:hover {
    transform: translateY(-3px);
    border-color: ${spec.primaryColor}88;
  }
  .card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }
  .tag {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 4px 9px;
    border-radius: 999px;
    background: ${spec.primaryColor}1A;
    color: ${isLight ? text : spec.primaryColor};
  }
  .meta { font-size: 11px; color: ${muted}; }
  .card h3 { margin: 0 0 6px; font-size: 17px; line-height: 1.25; }
  .card p { margin: 0; font-size: 13px; color: ${muted}; }
  .card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-top: 14px;
    border-top: 1px solid ${border};
  }
  .price { font-size: 16px; font-weight: 800; }
  .card-btn {
    background: ${surfaceAlt};
    color: ${text};
    border: 1px solid ${border};
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    transition: all .15s ease;
  }
  .card-btn:hover {
    background: ${spec.primaryColor};
    color: #07090F;
    border-color: ${spec.primaryColor};
  }

  /* Pricing */
  .tier.hl {
    border-color: ${spec.primaryColor};
    box-shadow: 0 18px 46px ${spec.primaryColor}22;
  }
  .perks { list-style: none; padding: 0; margin: 14px 0 0; display: grid; gap: 8px; font-size: 13px; color: ${muted}; }
  .perks li::before { content: "✓ "; color: ${spec.primaryColor}; font-weight: 800; }

  /* FAQ */
  .faq-item {
    background: ${surface};
    border: 1px solid ${border};
    border-radius: 16px;
    margin-bottom: 10px;
    overflow: hidden;
  }
  .faq-q {
    width: 100%;
    text-align: inherit;
    background: transparent;
    border: 0;
    color: ${text};
    padding: 16px 20px;
    font-size: 14px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .faq-a {
    display: none;
    padding: 0 20px 16px;
    font-size: 13px;
    color: ${muted};
  }
  .faq-item.open .faq-a { display: block; }

  /* CTA Banner */
  .cta-box {
    background: linear-gradient(135deg, ${spec.primaryColor}24, ${spec.secondaryColor}18);
    border: 1px solid ${spec.primaryColor}55;
    border-radius: 28px;
    padding: 44px 28px;
    text-align: center;
  }
  .cta-box h2 { margin: 0 0 10px; font-size: clamp(24px, 3.2vw, 36px); }
  .cta-box p { margin: 0 auto 24px; max-width: 520px; color: ${muted}; font-size: 14px; }

  footer {
    border-top: 1px solid ${border};
    padding: 28px 0 44px;
    margin-top: 32px;
    font-size: 12px;
    color: ${muted};
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 12px;
  }

  /* Interactive Drawer / Modal */
  .overlay {
    position: fixed;
    inset: 0;
    z-index: 80;
    background: rgba(0,0,0,0.68);
    backdrop-filter: blur(6px);
    display: none;
    align-items: center;
    justify-content: center;
    padding: 18px;
  }
  .overlay.open { display: flex; }
  .modal {
    width: 100%;
    max-width: 440px;
    background: ${surface};
    border: 1px solid ${border};
    border-radius: 24px;
    padding: 22px;
    box-shadow: 0 28px 80px rgba(0,0,0,0.55);
  }
  .modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .modal-close {
    background: ${surfaceAlt};
    color: ${text};
    border: 1px solid ${border};
    width: 30px;
    height: 30px;
    border-radius: 999px;
    font-weight: 700;
  }
  .slot-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin: 12px 0; }
  .slot-btn {
    padding: 9px;
    border-radius: 12px;
    border: 1px solid ${border};
    background: ${surfaceAlt};
    color: ${text};
    font-weight: 600;
    font-size: 12px;
  }
  .slot-btn.active {
    background: ${spec.primaryColor};
    color: #07090F;
    border-color: ${spec.primaryColor};
  }
  .toast {
    position: fixed;
    top: 78px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 99;
    background: #10B981;
    color: #04130D;
    padding: 10px 18px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 800;
    box-shadow: 0 12px 32px rgba(16,185,129,0.35);
    display: none;
  }
  .toast.show { display: block; }

  @media (max-width: 860px) {
    .hero-grid, .grid-3 { grid-template-columns: 1fr; }
    .stats { grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .nav-links { display: none; }
    .hero { padding: 40px 0 32px; }
  }
</style>
</head>
<body oncontextmenu="return false">
  <div class="wm"></div>
  <div class="wm-pill">VR MANIA AI STUDIO · v${spec.version} · INSPECT ONLY</div>
  <div id="toast" class="toast"></div>

  ${spec.promoBanner ? `<div class="promo">${escapeHtml(spec.promoBanner)}</div>` : ""}

  <header>
    <div class="wrap nav-inner">
      <a href="#top" class="brand">
        <span class="brand-mark">${escapeHtml(spec.brandName.slice(0, 1).toUpperCase())}</span>
        <span>${escapeHtml(spec.brandName)}</span>
      </a>
      <nav class="nav-links">
        ${spec.navLinks
          .map((lnk, idx) => `<a href="#sec-${idx}">${escapeHtml(lnk)}</a>`)
          .join("")}
      </nav>
      <button class="nav-cta" onclick="openDrawer()">
        <span>${escapeHtml(spec.primaryCta)}</span>
        <span id="bagCount" class="badge-count">0</span>
      </button>
    </div>
  </header>

  <main id="top">
    ${
      hasSection("hero")
        ? `<section class="hero">
      <div class="hero-glow"></div>
      <div class="wrap hero-grid">
        <div>
          <div class="pill">✦ ${escapeHtml(spec.heroBadge)}</div>
          <h1>${escapeHtml(spec.heroHeadline)}</h1>
          <p>${escapeHtml(spec.heroSubheadline)}</p>
          <div class="cta-row">
            <a href="#catalog" class="btn-primary">${escapeHtml(spec.primaryCta)}</a>
            <button class="btn-ghost" onclick="openDrawer()">${escapeHtml(spec.secondaryCta)}</button>
          </div>
        </div>
        <div class="hero-stage">
          <div class="stage-head">
            <span class="live-dot">${isAr ? "متاح الآن مباشرة" : "LIVE IN " + escapeHtml(spec.city.toUpperCase())}</span>
            <span>${escapeHtml(spec.brandName)}</span>
          </div>
          ${spec.items
            .slice(0, 3)
            .map(
              (item) => `<div class="mini-card">
            <div>
              <strong>${escapeHtml(item.title)}</strong>
              <span>${escapeHtml(item.badge)} · ${escapeHtml(item.meta)}</span>
            </div>
            <div class="mini-price">${escapeHtml(item.price)}</div>
          </div>`
            )
            .join("")}
        </div>
      </div>
    </section>`
        : ""
    }

    ${
      hasSection("stats")
        ? `<div class="wrap">
      <div class="stats">
        ${spec.stats
          .map(
            (st) => `<div class="stat-box">
          <div class="stat-val">${escapeHtml(st.value)}</div>
          <div class="stat-lbl">${escapeHtml(st.label)}</div>
        </div>`
          )
          .join("")}
      </div>
    </div>`
        : ""
    }

    ${
      hasSection("catalog")
        ? `<section id="catalog" class="block">
      <div class="wrap" id="sec-0">
        <div class="sec-head">
          <div>
            <h2>${escapeHtml(spec.catalogTitle)}</h2>
            <p>${escapeHtml(spec.catalogSubtitle)}</p>
          </div>
          <div class="filters" id="filterBar">
            <button class="chip active" onclick="filterCat('ALL', this)">${escapeHtml(allLabel)}</button>
            ${categories
              .map(
                (c) =>
                  `<button class="chip" onclick="filterCat('${escapeHtml(c)}', this)">${escapeHtml(c)}</button>`
              )
              .join("")}
          </div>
        </div>
        <div class="grid-3" id="catalogGrid"></div>
      </div>
    </section>`
        : ""
    }

    ${
      hasSection("features")
        ? `<section id="sec-1" class="block">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <h2>${isAr ? `لماذا ${escapeHtml(spec.brandName)}؟` : `Engineered for ${escapeHtml(spec.brandName)}`}</h2>
            <p>${isAr ? "مبنية بسرعة فائقة وتجربة مستخدم لا مثيل لها." : "Zero-friction experience designed to convert every mobile visitor."}</p>
          </div>
        </div>
        <div class="grid-3">
          ${spec.features
            .map(
              (f) => `<div class="card">
            <div>
              <div class="card-top"><span class="tag">${escapeHtml(f.tag)}</span></div>
              <h3>${escapeHtml(f.title)}</h3>
              <p>${escapeHtml(f.desc)}</p>
            </div>
          </div>`
            )
            .join("")}
        </div>
      </div>
    </section>`
        : ""
    }

    ${
      hasSection("pricing")
        ? `<section id="sec-2" class="block">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <h2>${isAr ? "الباقات والأسعار الواضحة" : "Simple, Transparent Plans"}</h2>
            <p>${isAr ? "اختر الخطة المناسبة وابدأ فوراً بدون رسوم مخفية." : "Pick a plan and launch with zero hidden fees."}</p>
          </div>
        </div>
        <div class="grid-3">
          ${spec.pricingTiers
            .map(
              (t) => `<div class="card tier ${t.highlighted ? "hl" : ""}">
            <div>
              <div class="card-top">
                <span class="tag">${escapeHtml(t.name)}</span>
                ${t.highlighted ? `<span class="meta">${isAr ? "الأكثر اختياراً" : "Recommended"}</span>` : ""}
              </div>
              <div class="price" style="font-size:26px;margin:8px 0">${escapeHtml(t.price)}</div>
              <p>${escapeHtml(t.description)}</p>
              <ul class="perks">
                ${t.perks.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
              </ul>
            </div>
            <button class="btn-primary" style="width:100%" onclick="selectAction('${escapeHtml(t.name)}', '${escapeHtml(t.price)}')">
              ${isAr ? "اختيار الباقة" : "Select Plan"}
            </button>
          </div>`
            )
            .join("")}
        </div>
      </div>
    </section>`
        : ""
    }

    ${
      hasSection("testimonials")
        ? `<section class="block">
      <div class="wrap">
        <div class="sec-head">
          <div>
            <h2>${isAr ? "آراء عملائنا" : "Loved by Customers"}</h2>
          </div>
        </div>
        <div class="grid-3">
          ${spec.testimonials
            .map(
              (t) => `<div class="card">
            <p style="font-size:14px;color:${text}">&ldquo;${escapeHtml(t.quote)}&rdquo;</p>
            <div style="margin-top:12px">
              <strong style="font-size:13px;display:block">${escapeHtml(t.author)}</strong>
              <span class="meta">${escapeHtml(t.role)}</span>
            </div>
          </div>`
            )
            .join("")}
        </div>
      </div>
    </section>`
        : ""
    }

    ${
      hasSection("faq")
        ? `<section class="block">
      <div class="wrap" style="max-width:780px">
        <div class="sec-head">
          <div><h2>${isAr ? "الأسئلة الشائعة" : "Frequently Asked Questions"}</h2></div>
        </div>
        ${spec.faqs
          .map(
            (f, idx) => `<div class="faq-item ${idx === 0 ? "open" : ""}">
          <button class="faq-q" onclick="this.parentElement.classList.toggle('open')">
            <span>${escapeHtml(f.q)}</span><span>+</span>
          </button>
          <div class="faq-a">${escapeHtml(f.a)}</div>
        </div>`
          )
          .join("")}
      </div>
    </section>`
        : ""
    }

    ${
      hasSection("cta")
        ? `<section id="sec-3" class="block">
      <div class="wrap">
        <div class="cta-box">
          <h2>${isAr ? `اختبر تجربة ${escapeHtml(spec.brandName)} اليوم` : `Experience ${escapeHtml(spec.brandName)} Today`}</h2>
          <p>${escapeHtml(spec.heroSubheadline)}</p>
          <button class="btn-primary" onclick="openDrawer()">${escapeHtml(spec.primaryCta)}</button>
        </div>
      </div>
    </section>`
        : ""
    }
  </main>

  <div class="wrap">
    <footer>
      <span>© ${new Date().getFullYear()} ${escapeHtml(spec.brandName)} · ${escapeHtml(spec.city)}</span>
      <span>Interactive Concept Built in VR Mania Labs AI Studio</span>
    </footer>
  </div>

  <!-- Interactive Cart / Booking Modal -->
  <div id="drawer" class="overlay" onclick="if(event.target===this)closeDrawer()">
    <div class="modal">
      <div class="modal-head">
        <strong style="font-size:16px">${
          spec.interactiveMode === "cart"
            ? isAr
              ? "سلة الطلب المباشر"
              : "Direct Order Bag"
            : isAr
            ? "تأكيد الحجز الفوري"
            : "Instant Booking"
        }</strong>
        <button class="modal-close" onclick="closeDrawer()">×</button>
      </div>
      <div id="drawerBody" style="font-size:13px;color:${muted};margin-bottom:14px"></div>
      <div class="slot-grid" id="slotGrid"></div>
      <button class="btn-primary" style="width:100%" onclick="confirmCheckout()">
        ${isAr ? "تأكيد فوري (محاكاة حية)" : "Confirm Now (Live Demo)"}
      </button>
    </div>
  </div>

<script>
  const ITEMS = ${itemsJson};
  const SLOTS = ${slotsJson};
  const MODE = ${JSON.stringify(spec.interactiveMode)};
  const IS_AR = ${isAr ? "true" : "false"};
  const ACTION_LABEL = ${JSON.stringify(actionBtnLabel)};
  let bag = [];
  let selectedSlot = SLOTS[0] || "Now";

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__tt);
    window.__tt = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function renderCatalog(cat) {
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;
    const list = cat === "ALL" ? ITEMS : ITEMS.filter(i => i.category === cat);
    grid.innerHTML = list.map(item => \`
      <div class="card">
        <div>
          <div class="card-top">
            <span class="tag">\${item.badge}</span>
            <span class="meta">\${item.meta}</span>
          </div>
          <h3>\${item.title}</h3>
          <p>\${item.description}</p>
        </div>
        <div class="card-foot">
          <span class="price">\${item.price}</span>
          <button class="card-btn" onclick="selectAction('\${item.title.replace(/'/g, "")}', '\${item.price.replace(/'/g, "")}')">\${ACTION_LABEL}</button>
        </div>
      </div>
    \`).join("");
  }

  function filterCat(cat, btn) {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderCatalog(cat);
  }

  function selectAction(title, price) {
    bag.push({ title, price });
    document.getElementById("bagCount").textContent = String(bag.length);
    showToast(IS_AR ? ("تمت الإضافة: " + title) : ("Added: " + title));
    if (MODE === "booking") openDrawer();
  }

  function openDrawer() {
    const body = document.getElementById("drawerBody");
    const slotGrid = document.getElementById("slotGrid");
    if (bag.length === 0) {
      body.innerHTML = IS_AR ? "اختر منتجاً أو خدمة من القائمة ثم حدد الوقت المفضل:" : "Select any item or pick your preferred time slot below:";
    } else {
      body.innerHTML = bag.map(b => '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid ${border}"><span>' + b.title + '</span><strong>' + b.price + '</strong></div>').join("");
    }
    slotGrid.innerHTML = SLOTS.map(s => \`<button class="slot-btn \${s===selectedSlot?'active':''}" onclick="pickSlot('\${s}')">\${s}</button>\`).join("");
    document.getElementById("drawer").classList.add("open");
  }

  function pickSlot(s) {
    selectedSlot = s;
    openDrawer();
  }

  function closeDrawer() {
    document.getElementById("drawer").classList.remove("open");
  }

  function confirmCheckout() {
    closeDrawer();
    bag = [];
    document.getElementById("bagCount").textContent = "0";
    showToast(IS_AR ? ("تم التأكيد بنجاح · " + selectedSlot) : ("Confirmed · " + selectedSlot + " (Sandbox Demo)"));
  }

  document.addEventListener("keydown", function(e) {
    if ((e.ctrlKey || e.metaKey) && ["s","u","p","c"].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  });

  renderCatalog("ALL");
</script>
</body>
</html>`;
}

/**
 * Applies natural-language follow-up chat edits directly to an existing GeneratedSiteSpec
 * so the customer experiences real conversational AI iteration (v1 -> v2 -> v3...).
 */
function applyFollowUpMutation(
  current: GeneratedSiteSpec,
  prompt: string
): { next: GeneratedSiteSpec; changes: string[]; touchedFiles: BuildFileStep[] } {
  const next: GeneratedSiteSpec = JSON.parse(JSON.stringify(current));
  next.version = current.version + 1;

  const changes: string[] = [];
  const touchedFiles: BuildFileStep[] = [];
  const p = prompt.trim();

  // 1. Theme switch (Light / Dark)
  if (/(light mode|white theme|light theme|bright|نهاري|فاتح|أبيض)/i.test(p)) {
    next.theme = "light";
    changes.push("Switched full design system to crisp Light Mode");
    touchedFiles.push({ path: "src/styles/tokens.css", action: "UPDATE", summary: "Light surface tokens & contrast curve", lines: 34 });
  } else if (/(dark mode|black theme|dark theme|داكن|أسود|ليلي)/i.test(p)) {
    next.theme = "dark";
    changes.push("Switched full design system to Deep Dark Mode");
    touchedFiles.push({ path: "src/styles/tokens.css", action: "UPDATE", summary: "Obsidian dark canvas & neon borders", lines: 34 });
  }

  // 2. Language switch (AR / EN)
  if (/(arabic|عربي|بالعربية|rtl)/i.test(p) || (isArabicText(p) && !/english|انجليزي/i.test(p))) {
    if (next.language !== "ar") {
      next.language = "ar";
      const pack = SECTOR_PRESETS[next.industry] ?? SECTOR_PRESETS.restaurants;
      next.catalogTitle = pack.catalogTitle.ar;
      next.catalogSubtitle = pack.catalogSubtitle.ar;
      next.items = pack.items.ar;
      next.features = pack.features.ar;
      next.pricingTiers = buildDefaultPricingTiers("ar", next.brandName);
      next.testimonials = buildDefaultTestimonials("ar", next.brandName, next.city);
      next.faqs = buildDefaultFaqs("ar", next.brandName);
      next.navLinks = ["القائمة", "المميزات", "الباقات", "تواصل"];
      next.heroHeadline = `تجربة رقمية فائقة مصممة لـ ${next.brandName}`;
      next.heroSubheadline = pack.catalogSubtitle.ar;
      next.primaryCta = next.interactiveMode === "cart" ? "اطلب الآن مباشرة" : "احجز موعدك الآن";
      next.secondaryCta = "استعراض سريع";
      changes.push("Converted entire website layout & copy to native Arabic (RTL)");
      touchedFiles.push({ path: "src/i18n/ar-RTL.json", action: "UPDATE", summary: "Full Arabic RTL localization & typography", lines: 68 });
    }
  } else if (/(english|انجليزي|ltr)/i.test(p) && next.language !== "en") {
    next.language = "en";
    const pack = SECTOR_PRESETS[next.industry] ?? SECTOR_PRESETS.restaurants;
    next.catalogTitle = pack.catalogTitle.en;
    next.catalogSubtitle = pack.catalogSubtitle.en;
    next.items = pack.items.en;
    next.features = pack.features.en;
    next.pricingTiers = buildDefaultPricingTiers("en", next.brandName);
    next.testimonials = buildDefaultTestimonials("en", next.brandName, next.city);
    next.faqs = buildDefaultFaqs("en", next.brandName);
    next.navLinks = ["Explore", "Features", "Pricing", "Contact"];
    next.heroHeadline = `Next-Generation Digital Experience for ${next.brandName}`;
    next.heroSubheadline = pack.catalogSubtitle.en;
    next.primaryCta = next.interactiveMode === "cart" ? "Order Direct" : "Book Instant Slot";
    next.secondaryCta = "Quick Preview";
    changes.push("Converted entire website layout & copy to English (LTR)");
    touchedFiles.push({ path: "src/i18n/en-LTR.json", action: "UPDATE", summary: "English LTR localization", lines: 64 });
  }

  // 3. Color palette edits
  const colorMap: [RegExp, string, string, string][] = [
    [/(crimson|red|أحمر)/i, "#EF4444", "#F97316", "Crimson Red"],
    [/(gold|amber|yellow|ذهبي)/i, "#EAB308", "#F59E0B", "Luxury Gold"],
    [/(emerald|green|mint|أخضر|زمردي)/i, "#10B981", "#06B6D4", "Emerald Green"],
    [/(rose|pink|magenta|وردي)/i, "#F43F5E", "#EC4899", "Rose Quartz"],
    [/(purple|violet|بنفسجي)/i, "#751FFF", "#00E5FF", "Electric Violet"],
    [/(cyan|teal|turquoise|سماوي)/i, "#00E5FF", "#0066FF", "Neon Cyan"],
    [/(blue|cobalt|navy|أزرق)/i, "#3B82F6", "#00E5FF", "Electric Blue"],
    [/(orange|sunset|برتقالي)/i, "#F97316", "#FBBF24", "Sunset Orange"],
    [/(lime|neon green|فسفوري)/i, "#A3E635", "#22D3EE", "Hyper Lime"],
  ];
  for (const [regex, pri, sec, label] of colorMap) {
    if (regex.test(p)) {
      next.primaryColor = pri;
      next.secondaryColor = sec;
      changes.push(`Updated brand accent palette to ${label} (${pri})`);
      touchedFiles.push({ path: "src/styles/theme.ts", action: "UPDATE", summary: `Accent palette -> ${pri} / ${sec}`, lines: 22 });
      break;
    }
  }

  // 4. Typography / Aesthetic style
  if (/(serif|luxury|editorial|فاخر|كلاسيك)/i.test(p)) {
    next.style = "luxury";
    next.fontFamily = "serif";
    changes.push("Applied Luxury Editorial typography & spacing");
  } else if (/(minimal|clean|apple|بسيط)/i.test(p)) {
    next.style = "minimalist";
    next.fontFamily = "sans";
    changes.push("Applied Minimalist precision radii & clean hierarchy");
  } else if (/(tech|mono|cyber|futuristic|مستقبلي)/i.test(p)) {
    next.style = "futuristic";
    next.fontFamily = "mono";
    changes.push("Applied Futuristic technical typography");
  }

  // 5. Rename brand
  const renameMatch = p.match(
    /(?:rename(?:\s+it)?\s+to|change\s+(?:the\s+)?(?:brand|name)\s+to|call\s+it)\s+["']?([A-Za-z0-9\s&'\-\u0600-\u06FF]{2,32})["']?/i
  );
  if (renameMatch?.[1]) {
    const newBrand = renameMatch[1].trim();
    next.brandName = newBrand;
    next.heroHeadline =
      next.language === "ar"
        ? `تجربة استثنائية مصممة خصيصاً لـ ${newBrand}`
        : `Reimagining Digital Craft — ${newBrand}`;
    changes.push(`Renamed brand across navbar, hero & footer to "${newBrand}"`);
    touchedFiles.push({ path: "src/components/HeroSection.tsx", action: "UPDATE", summary: `Brand identity -> ${newBrand}`, lines: 18 });
  }

  // 6. Add / remove sections
  if (/(pricing|plans|packages|الأسعار|باقات)/i.test(p) && !next.sections.includes("pricing")) {
    next.sections.splice(Math.max(2, next.sections.length - 1), 0, "pricing");
    changes.push("Added interactive 3-tier Pricing & Plans section");
    touchedFiles.push({ path: "src/components/PricingTiers.tsx", action: "CREATE", summary: "3-tier interactive pricing cards", lines: 76 });
  }
  if (/(faq|questions|الأسئلة)/i.test(p) && !next.sections.includes("faq")) {
    next.sections.splice(Math.max(2, next.sections.length - 1), 0, "faq");
    changes.push("Added interactive expandable FAQ Accordion section");
    touchedFiles.push({ path: "src/components/FaqAccordion.tsx", action: "CREATE", summary: "Expandable FAQ accordion", lines: 48 });
  }
  if (/(testimonial|review|آراء|تقييمات)/i.test(p) && !next.sections.includes("testimonials")) {
    next.sections.splice(Math.max(2, next.sections.length - 1), 0, "testimonials");
    changes.push("Added Customer Reviews & Social Proof section");
    touchedFiles.push({ path: "src/components/Testimonials.tsx", action: "CREATE", summary: "Verified customer testimonials grid", lines: 54 });
  }
  if (/(promo|banner|discount|offer|خصم|عرض)/i.test(p)) {
    next.promoBanner =
      next.language === "ar"
        ? `✦ عرض الإطلاق الحصري: خصم 20% على أول طلب مباشر في ${next.brandName} ✦`
        : `✦ LAUNCH EXCLUSIVE: 20% OFF YOUR FIRST DIRECT ORDER AT ${next.brandName.toUpperCase()} ✦`;
    changes.push("Added high-conversion top Launch Promo Banner");
    touchedFiles.push({ path: "src/components/PromoBar.tsx", action: "CREATE", summary: "Top announcement promo strip", lines: 19 });
  }

  // 7. Add custom catalog item from prompt
  const addItemMatch = p.match(
    /add\s+(?:a\s+)?(?:new\s+)?(?:item|product|dish|service|property)\s+(?:called\s+)?["']?([A-Za-z0-9\s&'\-]{3,36})["']?(?:\s+for\s+([0-9.,]+\s*(?:KWD|AED|\$)?))?/i
  );
  if (addItemMatch?.[1]) {
    const itemName = addItemMatch[1].trim();
    const itemPrice = addItemMatch[2]?.trim() || "19.00 KWD";
    next.items.unshift({
      id: `custom-${Date.now()}`,
      title: itemName,
      category: next.items[0]?.category || "Featured",
      description: `Custom-added signature offering tailored directly from your prompt for ${next.brandName}.`,
      price: itemPrice,
      badge: "Just Added",
      meta: "Featured",
    });
    changes.push(`Added "${itemName}" (${itemPrice}) to live interactive catalog`);
    touchedFiles.push({ path: "src/data/catalog.ts", action: "UPDATE", summary: `Inserted "${itemName}"`, lines: 14 });
  }

  // Fallback smart polish if prompt was freeform creative direction
  if (changes.length === 0) {
    next.heroSubheadline =
      next.language === "ar"
        ? `${next.heroSubheadline} — تحديث مخصص وفق رؤيتك الجديدة.`
        : `${next.brandName}: tailored live based on "${p.slice(0, 80)}".`;
    if (!next.sections.includes("pricing")) {
      next.sections.splice(Math.max(2, next.sections.length - 1), 0, "pricing");
    }
    changes.push(`Refined layout hierarchy & hero direction for "${p.slice(0, 64)}"`);
    touchedFiles.push({ path: "src/app/page.tsx", action: "UPDATE", summary: "Refined layout & hero messaging", lines: 42 });
  }

  touchedFiles.push({
    path: `figma/${next.brandName.replace(/\s+/g, "_")}_v${next.version}.fig`,
    action: "UPDATE",
    summary: `Synced Figma Conception Board (${next.sections.length} sections)`,
    lines: 120,
  });

  return { next, changes, touchedFiles };
}

export async function buildOrIterateSite(params: {
  prompt: string;
  currentSpec?: GeneratedSiteSpec | null;
  explicitBrandName?: string;
  explicitPrimary?: string;
  explicitSecondary?: string;
}): Promise<AiSiteBuildResponse> {
  const start = Date.now();
  const cleanPrompt = params.prompt.trim().slice(0, 600);

  // FOLLOW-UP ITERATION MODE (Real conversational AI editing!)
  if (params.currentSpec) {
    const { next, changes, touchedFiles } = applyFollowUpMutation(
      params.currentSpec,
      cleanPrompt
    );
    const previewHtml = renderSiteSpecToHtml(next);
    const figmaConception = buildFigmaFromSiteSpec(next);
    const pricingKwd = calculatePricing({
      selectedServices: next.recommendedServices,
      selectedFeatures: next.recommendedFeatures,
      branches: 1,
      currency: "KWD",
    });
    const pricingAed = calculatePricing({
      selectedServices: next.recommendedServices,
      selectedFeatures: next.recommendedFeatures,
      branches: 1,
      currency: "AED",
    });

    const assistantReply =
      next.language === "ar"
        ? `تم التحديث فوراً إلى الإصدار v${next.version}:\n• ${changes.join("\n• ")}`
        : `Updated live to v${next.version}:\n• ${changes.join("\n• ")}`;

    return {
      spec: next,
      previewHtml,
      assistantReply,
      changedSummary: changes,
      fileSteps: touchedFiles,
      onlineReferences: [],
      searchQuery: cleanPrompt,
      figmaConception,
      pricingKwd,
      pricingAed,
      generationMs: Math.max(120, Date.now() - start),
      generatedBy: "vrmania-site-compiler",
    };
  }

  // INITIAL CREATION MODE (Prompt -> Online Research -> Full Interactive Site + Figma)
  const intent = analyzeBusinessPrompt(cleanPrompt);
  const hints = parsePromptHints(cleanPrompt, params.explicitBrandName, intent.industry);
  const profile = INDUSTRIES.find((i) => i.id === intent.industry) ?? INDUSTRIES[0];
  const sectorPack = SECTOR_PRESETS[intent.industry] ?? SECTOR_PRESETS.restaurants;
  const lang: "en" | "ar" = isArabicText(cleanPrompt) ? "ar" : "en";

  const research = await researchOnlineInspiration({
    searchQuery: hints.searchQuery,
    industry: intent.industry,
  });

  const city = /(dubai|دبي)/i.test(cleanPrompt)
    ? "Dubai"
    : /(abu dhabi|أبوظبي)/i.test(cleanPrompt)
    ? "Abu Dhabi"
    : /(riyadh|الرياض|saudi|السعودية)/i.test(cleanPrompt)
    ? "Riyadh"
    : /(tunis|تونس)/i.test(cleanPrompt)
    ? "Tunis"
    : "Kuwait City";

  const primaryColor =
    params.explicitPrimary ||
    hints.preferredPrimary ||
    research.inspiredColors[0] ||
    "#00E5FF";
  const secondaryColor =
    params.explicitSecondary ||
    hints.preferredSecondary ||
    research.inspiredColors[1] ||
    "#751FFF";

  const style: DesignStyleId = hints.preferredStyle ?? "futuristic";
  const theme: ThemeMode = hints.preferredTheme ?? "dark";
  const brandName = hints.inferredBrandName || "Nova Labs";

  const sections: SiteSectionType[] = [
    "hero",
    "stats",
    "catalog",
    "features",
    ...(/(pricing|plan|package|سعر|باقات)/i.test(cleanPrompt) ? (["pricing"] as const) : []),
    "testimonials",
    ...(/(faq|أسئلة)/i.test(cleanPrompt) ? (["faq"] as const) : []),
    "cta",
  ];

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
    ])
  );

  const spec: GeneratedSiteSpec = {
    version: 1,
    sessionId: `VRM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    brandName,
    industry: intent.industry,
    city,
    language: lang,
    theme,
    style,
    primaryColor,
    secondaryColor,
    fontFamily: style === "luxury" || style === "elegant" ? "serif" : "sans",
    navLinks:
      lang === "ar"
        ? ["القائمة", "المميزات", "الباقات", "تواصل"]
        : ["Explore", "Features", "Plans", "Contact"],
    heroBadge:
      lang === "ar"
        ? `${brandName} · ${city}`
        : `${brandName} · Flagship Experience in ${city}`,
    heroHeadline:
      lang === "ar"
        ? `تجربة رقمية متكاملة مصممة خصيصاً لـ ${brandName}`
        : `The Future of ${profile.name.en} — Built for ${brandName}`,
    heroSubheadline:
      lang === "ar"
        ? sectorPack.catalogSubtitle.ar
        : sectorPack.catalogSubtitle.en,
    primaryCta:
      sectorPack.interactiveMode === "cart"
        ? lang === "ar"
          ? "اطلب الآن مباشرة"
          : "Order Direct"
        : lang === "ar"
        ? "احجز موعدك الآن"
        : "Book Instant Slot",
    secondaryCta: lang === "ar" ? "استعراض سريع" : "Quick Preview",
    promoBanner: /(promo|discount|offer|خصم|عرض)/i.test(cleanPrompt)
      ? lang === "ar"
        ? `✦ عرض خاص: خصم 20% على أول طلب مباشر في ${brandName} ✦`
        : `✦ LAUNCH OFFER: 20% OFF FIRST DIRECT ORDER AT ${brandName.toUpperCase()} ✦`
      : null,
    interactiveMode: sectorPack.interactiveMode,
    stats:
      lang === "ar"
        ? [
            { value: "< 0.6s", label: "سرعة التصفح" },
            { value: "4.9 ★", label: "تقييم العملاء" },
            { value: "24/7", label: "حجز وطلب فوري" },
          ]
        : [
            { value: "< 0.6s", label: "Mobile Load Time" },
            { value: "4.9 ★", label: "Client Rating" },
            { value: "24/7", label: "Direct Conversion" },
          ],
    catalogTitle: sectorPack.catalogTitle[lang],
    catalogSubtitle: sectorPack.catalogSubtitle[lang],
    items: sectorPack.items[lang],
    features: sectorPack.features[lang],
    pricingTiers: buildDefaultPricingTiers(lang, brandName),
    testimonials: buildDefaultTestimonials(lang, brandName, city),
    faqs: buildDefaultFaqs(lang, brandName),
    sections,
    bookingSlots: sectorPack.slots,
    recommendedServices: services,
    recommendedFeatures: features,
  };

  const previewHtml = renderSiteSpecToHtml(spec);
  const figmaConception = buildFigmaFromSiteSpec(spec);
  const pricingKwd = calculatePricing({
    selectedServices: services,
    selectedFeatures: features,
    branches: 1,
    currency: "KWD",
  });
  const pricingAed = calculatePricing({
    selectedServices: services,
    selectedFeatures: features,
    branches: 1,
    currency: "AED",
  });

  const domains = research.references.map((r) => r.domain).join(", ");
  const fileSteps: BuildFileStep[] = [
    {
      path: "research/online-inspiration.json",
      action: "INSPECT",
      summary: `Analyzed ${domains || "top live design references"}`,
      lines: 42,
    },
    {
      path: "src/styles/design-tokens.css",
      action: "CREATE",
      summary: `${theme.toUpperCase()} system · ${primaryColor} / ${secondaryColor}`,
      lines: 64,
    },
    {
      path: "src/components/HeroAndNav.tsx",
      action: "CREATE",
      summary: `${brandName} glass navbar + conversion hero`,
      lines: 96,
    },
    {
      path: "src/components/InteractiveCatalog.tsx",
      action: "CREATE",
      summary: `Live category filter + ${sectorPack.interactiveMode} drawer`,
      lines: 138,
    },
    {
      path: `figma/${brandName.replace(/\s+/g, "_")}_v1.fig`,
      action: "CREATE",
      summary: `3 Artboards (Desktop, Mobile, POS) + ${figmaConception.componentCount} components`,
      lines: 185,
    },
  ];

  const assistantReply =
    lang === "ar"
      ? `بنيت لك موقع ${brandName} التفاعلي بالكامل + لوحة Figma Conception مستوحاة أونلاين من (${domains}).\n\nجرّب تتصفح الموقع، تفلتر الأقسام، وتضيف للسلة أو تحجز! وتقدر تكتبلي أي تعديل مثل: "خليه Light Mode"، "بدل اللون للأحمر"، أو "زيد قسم الباقات والأسعار".`
      : `Built ${brandName} live with interactive filtering, ${sectorPack.interactiveMode} flow & a full Figma Conception Board inspired online by (${domains}).\n\nTry clicking around the preview — then chat back to iterate live (e.g. "switch to light mode", "change color to emerald", "add pricing section", or "switch to Arabic").`;

  return {
    spec,
    previewHtml,
    assistantReply,
    changedSummary: [
      `Inspired online by ${domains}`,
      `Built ${sections.length} live interactive sections`,
      `Compiled Figma Conception Board (Desktop, Mobile, POS)`,
    ],
    fileSteps,
    onlineReferences: research.references,
    searchQuery: hints.searchQuery,
    figmaConception,
    pricingKwd,
    pricingAed,
    generationMs: Math.max(180, Date.now() - start),
    generatedBy: "vrmania-site-compiler",
  };
}
