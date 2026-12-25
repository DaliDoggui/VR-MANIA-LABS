import type { OnlineInspirationRef } from "@/types/forge";
import type { DesignStyleId, IndustryId, ThemeMode } from "@/types/platform";

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  if (/^10\./.test(lower) || /^192\.168\./.test(lower) || /^172\.(1[6-9]|2\d|3[01])\./.test(lower)) {
    return true;
  }
  return false;
}

function isVibrantHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const spread = max - min;
  if (max < 42 || (min > 225 && spread < 20)) return false;
  return spread >= 26;
}

function extractVibrantColorsFromHtml(html: string): string[] {
  const candidates: string[] = [];

  const themeMatch = html.match(
    /<meta[^>]+name=["']theme-color["'][^>]+content=["']([^"']+)["']/i
  );
  if (themeMatch?.[1]) {
    const m = themeMatch[1].trim().match(/^#([0-9a-f]{6})$/i);
    if (m) candidates.push(`#${m[1].toUpperCase()}`);
  }

  const hexMatches = html.match(/#[0-9a-fA-F]{6}\b/g) ?? [];
  const counts = new Map<string, number>();
  for (const raw of hexMatches.slice(0, 1200)) {
    const up = raw.toUpperCase();
    if (isVibrantHex(up)) {
      counts.set(up, (counts.get(up) ?? 0) + 1);
    }
  }
  const ranked = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([h]) => h);

  return Array.from(new Set([...candidates, ...ranked])).slice(0, 4);
}

function stripTags(str: string): string {
  return str
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface ParsedPromptHints {
  inferredBrandName: string;
  preferredStyle?: DesignStyleId;
  preferredTheme?: ThemeMode;
  preferredPrimary?: string;
  preferredSecondary?: string;
  searchQuery: string;
}

const DEFAULT_BRAND_BY_INDUSTRY: Record<IndustryId, string> = {
  restaurants: "Saffron Table",
  salons: "Maison Aura",
  healthcare: "MedCore Clinic",
  entertainment: "Pulse VR Arena",
  "real-estate": "Horizon Estates",
  retail: "Veloce Store",
  hotels: "Azure Grand",
  education: "Nova Academy",
  fitness: "Apex Athletics",
  logistics: "SwiftLink GCC",
  corporate: "Vanguard Group",
  startups: "LaunchOS",
};

const CURATED_BENCHMARKS: Record<IndustryId, OnlineInspirationRef[]> = {
  restaurants: [
    {
      title: "Nobu Hospitality — Fine Dining Experience",
      domain: "noburestaurants.com",
      url: "https://noburestaurants.com",
      snippet: "Atmospheric dark culinary hero, reservation-first flow, and tactile menu typography.",
      extractedColors: ["#C89B54", "#1A1817", "#F59E0B"],
      designTakeaway: {
        en: "High-contrast dark culinary canvas with immediate menu & booking CTA.",
        ar: "واجهة داكنة فاخرة مع تركيز مباشر على القائمة والحجز الفوري.",
      },
      liveFetched: false,
    },
    {
      title: "Blue Bottle Coffee — Specialty Ordering UX",
      domain: "bluebottlecoffee.com",
      url: "https://bluebottlecoffee.com",
      snippet: "Clean product cards, frictionless subscription checkout, and minimal spacing.",
      extractedColors: ["#00A3E0", "#1E293B", "#38BDF8"],
      designTakeaway: {
        en: "Frictionless 2-tap item cards with crisp micro-copy and clean nutrition/prep tags.",
        ar: "بطاقات طلب سريعة بلمستين مع تفاصيل واضحة وسلة جانبية فورية.",
      },
      liveFetched: false,
    },
    {
      title: "G Café — Direct QR Menu & Cloud POS Flow",
      domain: "g-cafe-hazel.vercel.app",
      url: "https://g-cafe-hazel.vercel.app",
      snippet: "Zero-commission interactive menu linked directly to kitchen & POS operations.",
      extractedColors: ["#FF6B00", "#14141B", "#FFB703"],
      designTakeaway: {
        en: "Commission-free direct ordering built specifically for GCC hospitality speed.",
        ar: "طلب مباشر بدون عمولات ومصمم لسرعة المطاعم والكافيهات في الخليج.",
      },
      liveFetched: false,
    },
  ],
  retail: [
    {
      title: "Apple Store — Spatial Product Showcase",
      domain: "apple.com",
      url: "https://www.apple.com",
      snippet: "Ultra-minimal product framing, clear spec hierarchy, and effortless checkout.",
      extractedColors: ["#0071E3", "#1D1D1F", "#00E5FF"],
      designTakeaway: {
        en: "Generous negative space paired with bold product cards and instant buy flow.",
        ar: "مساحات نقية مريحة للعين مع عرض بارز للمنتجات ودفع فوري.",
      },
      liveFetched: false,
    },
    {
      title: "Q8 Tech Store — Kuwait Direct Commerce",
      domain: "q8techstore.com",
      url: "https://q8techstore.com",
      snippet: "Neon-dark high-conversion electronics storefront with KNET express delivery.",
      extractedColors: ["#00E5D4", "#0066FF", "#751FFF"],
      designTakeaway: {
        en: "High-trust GCC retail UX with live stock badges and same-day shipping cues.",
        ar: "تجربة متجر خليجي عالية الثقة مع حالة المخزون الفورية والتوصيل السريع.",
      },
      liveFetched: false,
    },
    {
      title: "Nothing Tech — Modular Industrial UI",
      domain: "nothing.tech",
      url: "https://nothing.tech",
      snippet: "Technical dot-matrix badges, clean monochrome contrast, and tactile hover states.",
      extractedColors: ["#E11D48", "#0F172A", "#38BDF8"],
      designTakeaway: {
        en: "Distinctive technical badges and grid clarity that elevates product value.",
        ar: "تفاصيل تقنية وهندسية نظيفة ترفع من قيمة العلامة التجارية.",
      },
      liveFetched: false,
    },
  ],
  salons: [
    {
      title: "Aesop — Editorial Beauty & Ritual UX",
      domain: "aesop.com",
      url: "https://www.aesop.com",
      snippet: "Refined editorial spacing, calm neutral rhythm, and curated service storytelling.",
      extractedColors: ["#D97706", "#B45309", "#F43F5E"],
      designTakeaway: {
        en: "Editorial luxury spacing with serene treatment cards and transparent duration/pricing.",
        ar: "توازن بصري فاخر مع عرض هادئ للخدمات والمدة والسعر بوضوح.",
      },
      liveFetched: false,
    },
    {
      title: "Fresha — Seamless Beauty Booking Flow",
      domain: "fresha.com",
      url: "https://www.fresha.com",
      snippet: "Zero-friction time slot selection, specialist cards, and instant confirmation.",
      extractedColors: ["#751FFF", "#EC4899", "#00E5FF"],
      designTakeaway: {
        en: "3-step appointment picker designed to convert mobile visitors in under 20 seconds.",
        ar: "اختيار الموعد والأخصائية في 3 خطوات لتحويل زوار الموبايل في ثوانٍ.",
      },
      liveFetched: false,
    },
    {
      title: "Glossier — Modern Lifestyle Commerce",
      domain: "glossier.com",
      url: "https://www.glossier.com",
      snippet: "Playful tactile buttons, high readability, and membership-first checkout.",
      extractedColors: ["#F472B6", "#FB7185", "#A855F7"],
      designTakeaway: {
        en: "Clean pill controls and social proof cues that boost repeat bookings.",
        ar: "أزرار ناعمة وعناصر ثقة تعزز تكرار الحجوزات وبرامج الولاء.",
      },
      liveFetched: false,
    },
  ],
  "real-estate": [
    {
      title: "Sotheby's International Realty — Luxury Listings",
      domain: "sothebysrealty.com",
      url: "https://www.sothebysrealty.com",
      snippet: "Architectural typography, high-impact property cards, and private viewing CTAs.",
      extractedColors: ["#C8A45D", "#0F2942", "#0066FF"],
      designTakeaway: {
        en: "Architectural luxury typography paired with instant private viewing scheduling.",
        ar: "خطوط معمارية راقية مع جدولة فورية لمعاينة العقارات الخاصة.",
      },
      liveFetched: false,
    },
    {
      title: "Emaar Properties — GCC Flagship Developments",
      domain: "emaar.com",
      url: "https://www.emaar.com",
      snippet: "Bilingual GCC showcase with clear ROI stats, unit specs, and WhatsApp concierge.",
      extractedColors: ["#EAB308", "#0284C7", "#1E293B"],
      designTakeaway: {
        en: "Bilingual GCC investor metrics and direct private concierge booking.",
        ar: "مؤشرات استثمارية واضحة بالعربية والإنجليزية مع تواصل مباشر فوري.",
      },
      liveFetched: false,
    },
    {
      title: "Airbnb — Effortless Map & Listing Discovery",
      domain: "airbnb.com",
      url: "https://www.airbnb.com",
      snippet: "Scannable spec pills, transparent pricing cards, and fast mobile filtering.",
      extractedColors: ["#FF385C", "#0EA5E9", "#6366F1"],
      designTakeaway: {
        en: "Clean spec badges (sqm, rooms, delivery) for instant scanning on mobile.",
        ar: "بطاقات واضحة للمساحة والغرف والسعر لتسهيل التصفح على الموبايل.",
      },
      liveFetched: false,
    },
  ],
  healthcare: [
    {
      title: "One Medical — Modern Patient Portal UX",
      domain: "onemedical.com",
      url: "https://www.onemedical.com",
      snippet: "Calm clinical trust, instant same-day booking, and mobile-first patient intake.",
      extractedColors: ["#0EA5E9", "#10B981", "#0066FF"],
      designTakeaway: {
        en: "High-trust clinical hierarchy with zero-friction same-day specialist slots.",
        ar: "تصميم طبي مريح وعالي الثقة مع حجز فوري للمواعيد في نفس اليوم.",
      },
      liveFetched: false,
    },
    {
      title: "Zocdoc — Instant Doctor Discovery",
      domain: "zocdoc.com",
      url: "https://www.zocdoc.com",
      snippet: "Live availability chips directly on service cards for instant booking.",
      extractedColors: ["#06B6D4", "#3B82F6", "#F59E0B"],
      designTakeaway: {
        en: "Visible live slot pills right on the landing view to maximize appointment bookings.",
        ar: "إظهار الأوقات المتاحة مباشرة في الصفحة لرفع نسبة حجز المواعيد.",
      },
      liveFetched: false,
    },
    {
      title: "Cleveland Clinic — Structured Specialty Architecture",
      domain: "clevelandclinic.org",
      url: "https://my.clevelandclinic.org",
      snippet: "Clear specialty taxonomy, bilingual accessibility, and transparent care pathways.",
      extractedColors: ["#0077C8", "#00A859", "#0EA5E9"],
      designTakeaway: {
        en: "Accessible contrast ratios and structured care paths built for all ages.",
        ar: "تباين لوني مريح وتقسيم واضح للعيادات والتخصصات لجميع الأعمار.",
      },
      liveFetched: false,
    },
  ],
  entertainment: [
    {
      title: "VR Mania Flagship — Immersive Ticket & Arena UX",
      domain: "vrmaniaq8.com",
      url: "https://vrmaniaq8.com",
      snippet: "Electric violet/cyan dark stage, timed session passes, and instant QR check-in.",
      extractedColors: ["#751FFF", "#00E5FF", "#0066FF"],
      designTakeaway: {
        en: "Cinematic dark arena vibe with instant squad pass selection & QR ticketing.",
        ar: "أجواء سينمائية داكنة مع حجز سريع لتذاكر المجموعات ودخول QR فوري.",
      },
      liveFetched: false,
    },
    {
      title: "Active Theory — Fluid Interactive Storytelling",
      domain: "activetheory.net",
      url: "https://activetheory.net",
      snippet: "60 FPS lightweight motion language, atmospheric lighting, and tactile UI.",
      extractedColors: ["#00E5FF", "#751FFF", "#38BDF8"],
      designTakeaway: {
        en: "Smooth 60 FPS GPU choreography that feels alive without slowing down mobile.",
        ar: "حركة سلسة بسرعة 60 إطار بالثانية بدون أي ثقل على الموبايل.",
      },
      liveFetched: false,
    },
    {
      title: "Meow Wolf — Timed Attraction Booking",
      domain: "meowwolf.com",
      url: "https://meowwolf.com",
      snippet: "Bold visual cards with clear group pricing and express mobile tickets.",
      extractedColors: ["#EC4899", "#8B5CF6", "#06B6D4"],
      designTakeaway: {
        en: "High-energy pass cards designed for quick group & weekend bookings.",
        ar: "بطاقات باقات واضحة مصممة لحجوزات العائلات والأصدقاء السريعة.",
      },
      liveFetched: false,
    },
  ],
  hotels: [
    {
      title: "Four Seasons — Direct Suite Booking Experience",
      domain: "fourseasons.com",
      url: "https://www.fourseasons.com",
      snippet: "Serene luxury typography, direct-rate advantages, and concierge booking flow.",
      extractedColors: ["#C8A45D", "#0F172A", "#0EA5E9"],
      designTakeaway: {
        en: "Direct-booking incentives and luxury suite hierarchy that bypass OTA commissions.",
        ar: "تصميم فندقي فاخر يشجع الحجز المباشر ويوفر عمولات منصات الحجز.",
      },
      liveFetched: false,
    },
    {
      title: "Aman Resorts — Minimalist Hospitality Craft",
      domain: "aman.com",
      url: "https://www.aman.com",
      snippet: "Ultra-quiet layout rhythm letting photography and suite details breathe.",
      extractedColors: ["#D4AF37", "#334155", "#94A3B8"],
      designTakeaway: {
        en: "Effortless minimalism with clear suite inclusions and private arrival perks.",
        ar: "بساطة راقية تبرز تفاصيل الأجنحة والخدمات الخاصة بوضوح.",
      },
      liveFetched: false,
    },
    {
      title: "Marriott Bonvoy — Fast Mobile Loyalty Booking",
      domain: "marriott.com",
      url: "https://www.marriott.com",
      snippet: "Clear nightly rates, loyalty perks, and 1-tap check-in preferences.",
      extractedColors: ["#F97316", "#0066FF", "#0EA5E9"],
      designTakeaway: {
        en: "Integrated loyalty tiers and transparent nightly rate comparisons.",
        ar: "دمج واضح لبرنامج الولاء ومزايا الأعضاء مع الأسعار المباشرة.",
      },
      liveFetched: false,
    },
  ],
  education: [
    {
      title: "MasterClass — High-Impact Cohort & Academy UX",
      domain: "masterclass.com",
      url: "https://www.masterclass.com",
      snippet: "Cinematic dark course cards, clear syllabus previews, and instant enrollment.",
      extractedColors: ["#E11D48", "#751FFF", "#00E5FF"],
      designTakeaway: {
        en: "Premium dark academy layout with crystal-clear duration and outcome metrics.",
        ar: "عرض سينمائي للدورات مع توضيح المدة والمخرجات والتسجيل السريع.",
      },
      liveFetched: false,
    },
    {
      title: "Linear — Crisp Modern SaaS & Portal Clarity",
      domain: "linear.app",
      url: "https://linear.app",
      snippet: "Ultra-fast minimal navigation, subtle borders, and razor-sharp typography.",
      extractedColors: ["#6366F1", "#00E5FF", "#751FFF"],
      designTakeaway: {
        en: "Zero-clutter student & parent portal hierarchy with instant feedback.",
        ar: "بوابة طلاب نظيفة وخالية من التعقيد مع سرعة استجابة فائقة.",
      },
      liveFetched: false,
    },
    {
      title: "Coursera — Structured Program Enrollment",
      domain: "coursera.org",
      url: "https://www.coursera.org",
      snippet: "Accredited badges, cohort schedules, and clean comparison cards.",
      extractedColors: ["#0056D2", "#00E5FF", "#10B981"],
      designTakeaway: {
        en: "Trust badges, cohort dates, and clear certification milestones.",
        ar: "شارات الاعتماد وتواريخ الدفعات القادمة لتسريع قرار التسجيل.",
      },
      liveFetched: false,
    },
  ],
  fitness: [
    {
      title: "Equinox — High-Performance Club Digital UX",
      domain: "equinox.com",
      url: "https://www.equinox.com",
      snippet: "Bold monochrome typography, tier membership cards, and class schedules.",
      extractedColors: ["#00E5FF", "#F97316", "#751FFF"],
      designTakeaway: {
        en: "High-energy membership tiers with instant QR gate access and class booking.",
        ar: "باقات عضوية واضحة مع دخول QR فوري وجدول الحصص المباشر.",
      },
      liveFetched: false,
    },
    {
      title: "Whoop — Data-Driven Performance Interface",
      domain: "whoop.com",
      url: "https://www.whoop.com",
      snippet: "Sleek dark KPI telemetry, crisp monospace numbers, and zero clutter.",
      extractedColors: ["#10B981", "#00E5FF", "#3B82F6"],
      designTakeaway: {
        en: "Clean dark biometric cards that elevate coaching & member retention.",
        ar: "بطاقات أداء داكنة حديثة تعزز التزام الأعضاء ومتابعة التقدم.",
      },
      liveFetched: false,
    },
    {
      title: "Barry's — Express Class & Package Booking",
      domain: "barrys.com",
      url: "https://www.barrys.com",
      snippet: "Immediate session slots, pack pricing, and mobile-first pass checkout.",
      extractedColors: ["#EF4444", "#F59E0B", "#0EA5E9"],
      designTakeaway: {
        en: "Fast 2-tap class booking and transparent session pack comparisons.",
        ar: "حجز حصص سريع بلمستين مع مقارنة واضحة لباقات التدريب.",
      },
      liveFetched: false,
    },
  ],
  logistics: [
    {
      title: "Flexport — Modern Supply Chain Command UI",
      domain: "flexport.com",
      url: "https://www.flexport.com",
      snippet: "Clean live tracking dashboards, SLA metrics, and B2B dispatch clarity.",
      extractedColors: ["#0066FF", "#00E5FF", "#10B981"],
      designTakeaway: {
        en: "Executive dispatch transparency with live GPS ETA and SLA dashboards.",
        ar: "شفافية تشغيلية كاملة مع تتبع GPS لحظي ولوحة مؤشرات أداء.",
      },
      liveFetched: false,
    },
    {
      title: "Stripe — Developer-Grade B2B Precision",
      domain: "stripe.com",
      url: "https://stripe.com",
      snippet: "Crystal-clear modular cards, clean metrics, and interactive workflow previews.",
      extractedColors: ["#635BFF", "#00D4FF", "#10B981"],
      designTakeaway: {
        en: "High-trust B2B modular grid with crisp KPI deltas and instant quotes.",
        ar: "شبكة أعمال B2B عالية الموثوقية مع مؤشرات واضحة وتسعير فوري.",
      },
      liveFetched: false,
    },
    {
      title: "Aramex — GCC Express Shipping Flows",
      domain: "aramex.com",
      url: "https://www.aramex.com",
      snippet: "Direct pickup scheduling, bilingual tracking, and corporate accounts.",
      extractedColors: ["#DC2626", "#F97316", "#0EA5E9"],
      designTakeaway: {
        en: "Fast pickup wave selection tailored to Kuwait & UAE delivery zones.",
        ar: "اختيار سريع لموجات الاستلام والتوصيل داخل الكويت والإمارات.",
      },
      liveFetched: false,
    },
  ],
  corporate: [
    {
      title: "Linear — Minimalist Executive Product Design",
      domain: "linear.app",
      url: "https://linear.app",
      snippet: "Clean dark precision, sharp borders, and effortless executive clarity.",
      extractedColors: ["#5E6AD2", "#00E5FF", "#0066FF"],
      designTakeaway: {
        en: "Ultra-clean executive typography and zero-noise modular layout.",
        ar: "تصميم مؤسسي هادئ ونظيف يبرز القوة التشغيلية بدون تعقيد.",
      },
      liveFetched: false,
    },
    {
      title: "Stripe Enterprise — Trust & Scale Architecture",
      domain: "stripe.com",
      url: "https://stripe.com",
      snippet: "Balanced metric strips, clear solution cards, and instant briefing CTAs.",
      extractedColors: ["#635BFF", "#0066FF", "#00E5FF"],
      designTakeaway: {
        en: "Quantified enterprise trust strip paired with 1-click executive briefing.",
        ar: "مؤشرات ثقة واضحة مع زر مباشر لحجز جلسة استشارية تنفيذية.",
      },
      liveFetched: false,
    },
    {
      title: "Vercel — High-Speed Enterprise Web Craft",
      domain: "vercel.com",
      url: "https://vercel.com",
      snippet: "Sub-second clarity, sharp grid lines, and disciplined monochrome + accent.",
      extractedColors: ["#0070F3", "#751FFF", "#00E5FF"],
      designTakeaway: {
        en: "Disciplined dark grid framing with laser-focused value propositions.",
        ar: "شبكة هندسية دقيقة ورسالة واضحة ترفع معدل تحويل العملاء.",
      },
      liveFetched: false,
    },
  ],
  startups: [
    {
      title: "Vercel — Modern SaaS Launch Experience",
      domain: "vercel.com",
      url: "https://vercel.com",
      snippet: "Crisp hero prompt, instant interactive preview, and transparent plans.",
      extractedColors: ["#0070F3", "#751FFF", "#00E5FF"],
      designTakeaway: {
        en: "Zero-friction hero-to-product journey built for high SaaS activation.",
        ar: "رحلة سريعة من الفكرة لتجربة المنتج مباشرة لرفع التحويلات.",
      },
      liveFetched: false,
    },
    {
      title: "Linear — Iconic SaaS Craft & Speed",
      domain: "linear.app",
      url: "https://linear.app",
      snippet: "Subtle glass surfaces, ultra-fast interactions, and disciplined hierarchy.",
      extractedColors: ["#6366F1", "#00E5FF", "#8B5CF6"],
      designTakeaway: {
        en: "Precision micro-interactions and clean plan cards with zero clutter.",
        ar: "تفاعلات دقيقة وسريعة مع عرض بسيط وفعّال للباقات والمميزات.",
      },
      liveFetched: false,
    },
    {
      title: "Raycast — Focused Utility & Power UI",
      domain: "raycast.com",
      url: "https://www.raycast.com",
      snippet: "Glowing command focal point, crisp keyboard clarity, and dark elegance.",
      extractedColors: ["#FF6363", "#751FFF", "#00E5FF"],
      designTakeaway: {
        en: "Command-first focal UX that makes complex workflows feel effortless.",
        ar: "واجهة مركزة تجعل أقوى الأنظمة سهلة الاستخدام من أول لحظة.",
      },
      liveFetched: false,
    },
  ],
};

export function parsePromptHints(
  prompt: string,
  explicitName: string | undefined,
  industry: IndustryId
): ParsedPromptHints {
  const clean = prompt.trim();
  let inferredBrandName = explicitName?.trim() || "";

  if (!inferredBrandName || inferredBrandName.toLowerCase() === "your brand") {
    // Try extracting quoted name or "for <Brand Name>" / "called <Brand Name>" / "لـ <Brand>"
    const quoted = clean.match(/["“«]([^"”»]{2,36})["”»]/);
    const forMatch = clean.match(
      /\b(?:for|called|named|brand|company)\s+([A-Z][A-Za-z0-9&'\-]{1,22}(?:\s+[A-Z][A-Za-z0-9&'\-]{1,22}){0,2})/
    );
    const arMatch = clean.match(/(?:باسم|لشركة|لمطعم|لمتجر|لعيادة|لـ)\s+([^\s،,.!؟]{2,24}(?:\s+[^\s،,.!؟]{2,20})?)/);

    if (quoted?.[1]) {
      inferredBrandName = quoted[1].trim();
    } else if (forMatch?.[1]) {
      inferredBrandName = forMatch[1].trim();
    } else if (arMatch?.[1]) {
      inferredBrandName = arMatch[1].trim();
    } else {
      inferredBrandName = DEFAULT_BRAND_BY_INDUSTRY[industry] || "Nova Labs";
    }
  }

  let preferredStyle: DesignStyleId | undefined;
  if (/(luxury|premium|vip|gold|فاخر|فخم|ملكي|ذهبي)/i.test(clean)) preferredStyle = "luxury";
  else if (/(minimal|clean|simple|basic|بسيط|نظيف|هادئ)/i.test(clean)) preferredStyle = "minimalist";
  else if (/(corporate|enterprise|b2b|bank|مؤسسي|شركات)/i.test(clean)) preferredStyle = "corporate";
  else if (/(creative|bold|art|playful|إبداعي|فني)/i.test(clean)) preferredStyle = "creative";
  else if (/(elegant|boutique|editorial|أنيق|راقي)/i.test(clean)) preferredStyle = "elegant";
  else if (/(futuristic|cyber|neon|ai|vr|tech|مستقبلي|ذكي)/i.test(clean)) preferredStyle = "futuristic";

  let preferredTheme: ThemeMode | undefined;
  if (/(light mode|white theme|bright|أبيض|نهاري|فاتح)/i.test(clean)) preferredTheme = "light";
  else if (/(dark|black|neon|night|داكن|أسود)/i.test(clean)) preferredTheme = "dark";

  let preferredPrimary: string | undefined;
  let preferredSecondary: string | undefined;
  if (/(gold|amber|ذهبي)/i.test(clean)) {
    preferredPrimary = "#EAB308";
    preferredSecondary = "#F59E0B";
  } else if (/(emerald|green|mint|أخضر|زمردي)/i.test(clean)) {
    preferredPrimary = "#10B981";
    preferredSecondary = "#06B6D4";
  } else if (/(rose|pink|coral|وردي)/i.test(clean)) {
    preferredPrimary = "#F43F5E";
    preferredSecondary = "#EC4899";
  } else if (/(orange|sunset|برتقالي)/i.test(clean)) {
    preferredPrimary = "#F97316";
    preferredSecondary = "#EAB308";
  } else if (/(purple|violet|بنفسجي)/i.test(clean)) {
    preferredPrimary = "#751FFF";
    preferredSecondary = "#00E5FF";
  } else if (/(cyan|teal|turquoise|سماوي|فيروزي)/i.test(clean)) {
    preferredPrimary = "#00E5FF";
    preferredSecondary = "#0066FF";
  } else if (/(blue|navy|أزرق)/i.test(clean)) {
    preferredPrimary = "#0066FF";
    preferredSecondary = "#00E5FF";
  } else if (/(red|crimson|أحمر)/i.test(clean)) {
    preferredPrimary = "#EF4444";
    preferredSecondary = "#F97316";
  }

  // Build crisp English web design search query for real live search
  const industryQueryMap: Record<IndustryId, string> = {
    restaurants: "luxury restaurant café website UI design",
    salons: "luxury beauty salon spa booking website design",
    healthcare: "modern medical clinic booking web design",
    entertainment: "immersive gaming vr entertainment website design",
    "real-estate": "luxury real estate property portal UI design",
    retail: "modern ecommerce storefront UI design",
    hotels: "luxury boutique hotel direct booking website design",
    education: "modern online academy platform UI design",
    fitness: "premium fitness club app website design",
    logistics: "modern logistics fleet SaaS platform UI design",
    corporate: "modern B2B enterprise website design",
    startups: "modern SaaS AI web app UI design",
  };

  // Extract up to 4 meaningful English keywords from prompt to personalize query
  const englishKeywords = (clean.match(/[a-zA-Z]{3,}/g) ?? [])
    .filter(
      (w) =>
        !/^(the|and|for|with|need|want|build|create|make|website|app|platform|site|please|that|this|from)$/i.test(
          w
        )
    )
    .slice(0, 4)
    .join(" ");

  const searchQuery = englishKeywords
    ? `${englishKeywords} ${industryQueryMap[industry]}`.slice(0, 90)
    : industryQueryMap[industry];

  return {
    inferredBrandName,
    preferredStyle,
    preferredTheme,
    preferredPrimary,
    preferredSecondary,
    searchQuery,
  };
}

async function fetchLiveSiteSnippet(url: string): Promise<{ colors: string[]; live: boolean }> {
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol) || isBlockedHost(parsed.hostname)) {
      return { colors: [], live: false };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2400);
    const res = await fetch(parsed.toString(), {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "VRManiaLabs-DesignResearcher/1.0",
        Accept: "text/html",
      },
    });
    clearTimeout(timer);
    if (!res.ok) return { colors: [], live: false };
    const html = (await res.text()).slice(0, 90_000);
    const colors = extractVibrantColorsFromHtml(html);
    return { colors, live: true };
  } catch {
    return { colors: [], live: false };
  }
}

export async function researchOnlineInspiration(params: {
  searchQuery: string;
  industry: IndustryId;
}): Promise<{
  references: OnlineInspirationRef[];
  inspiredColors: string[];
  liveSearchSucceeded: boolean;
}> {
  const discovered: OnlineInspirationRef[] = [];
  let liveSearchSucceeded = false;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2800);
    const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(
      params.searchQuery
    )}`;

    const res = await fetch(ddgUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html",
      },
    });
    clearTimeout(timer);

    if (res.ok) {
      const html = await res.text();
      // Parse DuckDuckGo result links & snippets
      const linkRegex =
        /<a[^>]+class="[^"]*result__a[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
      const snippetRegex =
        /<a[^>]+class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;

      const snippets: string[] = [];
      let sm: RegExpExecArray | null;
      while ((sm = snippetRegex.exec(html)) !== null && snippets.length < 8) {
        snippets.push(stripTags(sm[1]).slice(0, 140));
      }

      const rawCandidates: { url: string; domain: string; title: string; snippet: string }[] = [];
      const seenDomains = new Set<string>();
      let lm: RegExpExecArray | null;
      let idx = 0;

      while ((lm = linkRegex.exec(html)) !== null && rawCandidates.length < 3) {
        let href = lm[1].replace(/&amp;/g, "&");
        // Unwrap DuckDuckGo redirect uddg= parameter
        const uddgMatch = href.match(/[?&]uddg=([^&]+)/);
        if (uddgMatch?.[1]) {
          try {
            href = decodeURIComponent(uddgMatch[1]);
          } catch {
            // keep as-is
          }
        }
        if (href.startsWith("//")) href = `https:${href}`;

        try {
          const parsed = new URL(href);
          const domain = parsed.hostname.replace(/^www\./, "");
          if (
            ["http:", "https:"].includes(parsed.protocol) &&
            !isBlockedHost(parsed.hostname) &&
            !seenDomains.has(domain) &&
            !/(duckduckgo|google|facebook|instagram|tiktok|pinterest|youtube|reddit|wikipedia)/i.test(
              domain
            )
          ) {
            seenDomains.add(domain);
            const title = stripTags(lm[2]).slice(0, 72) || domain;
            rawCandidates.push({
              url: parsed.toString(),
              domain,
              title,
              snippet:
                snippets[idx] ||
                `Live web design benchmark discovered for "${params.searchQuery}".`,
            });
          }
        } catch {
          // ignore malformed URL
        }
        idx += 1;
      }

      if (rawCandidates.length > 0) {
        liveSearchSucceeded = true;
        // Fetch live design DNA from top 2 discovered websites in parallel
        const scrapes = await Promise.all(
          rawCandidates.map((c, i) =>
            i < 2 ? fetchLiveSiteSnippet(c.url) : Promise.resolve({ colors: [], live: false })
          )
        );

        rawCandidates.forEach((c, i) => {
          const scrape = scrapes[i];
          discovered.push({
            title: c.title,
            domain: c.domain,
            url: c.url,
            snippet: c.snippet,
            extractedColors:
              scrape.colors.length > 0
                ? scrape.colors.slice(0, 3)
                : CURATED_BENCHMARKS[params.industry]?.[i % 3]?.extractedColors ?? [
                    "#751FFF",
                    "#00E5FF",
                  ],
            designTakeaway: {
              en: scrape.live
                ? `Live-inspected ${c.domain}: extracted visual rhythm, accent contrast & layout cues.`
                : `Indexed online benchmark from ${c.domain} matching prompt architecture.`,
              ar: scrape.live
                ? `تم فحص ${c.domain} مباشرة واستخلاص الألوان ونمط تجربة المستخدم.`
                : `مرجع تصميم حي تم العثور عليه أونلاين من ${c.domain} مطابق لطلبك.`,
            },
            liveFetched: scrape.live,
          });
        });
      }
    }
  } catch {
    // Graceful fallback to curated benchmarks below
  }

  const fallbacks = CURATED_BENCHMARKS[params.industry] ?? CURATED_BENCHMARKS.startups;
  for (const fb of fallbacks) {
    if (discovered.length >= 3) break;
    if (!discovered.some((d) => d.domain === fb.domain)) {
      discovered.push(fb);
    }
  }

  const inspiredColors = Array.from(
    new Set(discovered.flatMap((d) => d.extractedColors))
  ).slice(0, 4);

  return {
    references: discovered.slice(0, 3),
    inspiredColors,
    liveSearchSucceeded,
  };
}
