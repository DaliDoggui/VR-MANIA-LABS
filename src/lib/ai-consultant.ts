import { CATALOG_FEATURES, INDUSTRIES } from "@/data/catalog";
import { calculatePricing } from "@/lib/pricing-engine";
import type {
  ConsultantPlan,
  Currency,
  FeatureItem,
  IndustryId,
  ServiceId,
} from "@/types/platform";

interface ParsedIntent {
  industry: IndustryId;
  branches: number;
  needsInventory: boolean;
  needsOrders: boolean;
  needsBooking: boolean;
  needsMobile: boolean;
  needsAi: boolean;
  needsLoyalty: boolean;
}

export function analyzeBusinessPrompt(prompt: string): ParsedIntent {
  const lower = prompt.toLowerCase();

  let industry: IndustryId = "restaurants";
  if (/(salon|beauty|spa|hair|صالون|تجميل|سبا)/.test(lower)) industry = "salons";
  else if (/(retail|store|shop|fashion|tech|متجر|تجزئة|محل|بيع)/.test(lower)) industry = "retail";
  else if (/(vr|game|arcade|entertainment|ticket|ترفيه|ألعاب|تذاكر)/.test(lower)) industry = "entertainment";
  else if (/(clinic|doctor|medical|dental|عيادة|طبي|صحة|مستشفى)/.test(lower)) industry = "healthcare";
  else if (/(real estate|property|broker|عقار|عقارات)/.test(lower)) industry = "real-estate";
  else if (/(hotel|resort|room|فندق|ضيافة)/.test(lower)) industry = "hotels";
  else if (/(gym|fitness|club|نادي|رياض)/.test(lower)) industry = "fitness";
  else if (/(academy|school|course|تعليم|أكاديمية|دورات)/.test(lower)) industry = "education";
  else if (/(logistics|fleet|delivery|shipping|شحن|توصيل|لوجست)/.test(lower)) industry = "logistics";
  else if (/(startup|saas|mvp|ناشئة|منصة)/.test(lower)) industry = "startups";
  else if (/(corporate|enterprise|company|شركة|مؤسسة)/.test(lower)) industry = "corporate";

  const branchMatch = prompt.match(/(\d+)\s*(branch|branches|location|store|فروع|فرع)/i);
  let branches = branchMatch ? Number(branchMatch[1]) : 1;
  if (/(three|ثلاث|ثلاثة)/i.test(lower)) branches = Math.max(branches, 3);
  if (/(two|اثنين|فرعين)/i.test(lower)) branches = Math.max(branches, 2);
  if (/(five|خمس|خمسة)/i.test(lower)) branches = Math.max(branches, 5);
  branches = Math.max(1, Math.min(50, branches));

  return {
    industry,
    branches,
    needsInventory: /(inventory|stock|waste|ingredient|مخزون|جرد|مكونات|هدر)/.test(lower),
    needsOrders: /(order|delivery|menu|pos|cashier|طلب|طلبات|منيو|كاشير|توصيل)/.test(lower),
    needsBooking: /(book|booking|appointment|schedule|حجز|حجوزات|موعد|مواعيد)/.test(lower),
    needsMobile: /(app|mobile|ios|android|تطبيق|موبايل)/.test(lower),
    needsAi: /(ai|automat|smart|bot|ذكاء|أتمتة|تلقائي)/.test(lower),
    needsLoyalty: /(loyalty|repeat|points|ولاء|نقاط|عملاء)/.test(lower),
  };
}

export function generateConsultantPlans(
  prompt: string,
  currency: Currency,
  catalog: FeatureItem[] = CATALOG_FEATURES
): { intent: ParsedIntent; plans: ConsultantPlan[] } {
  const intent = analyzeBusinessPrompt(prompt);
  const profile = INDUSTRIES.find((i) => i.id === intent.industry) ?? INDUSTRIES[0];

  const availableIds = new Set(catalog.filter((f) => f.available).map((f) => f.id));
  const filterValid = (ids: string[]) =>
    Array.from(new Set(ids)).filter((id) => availableIds.has(id));

  // Essential Solution: Core highest-ROI fast launch
  const essentialServices: ServiceId[] = [profile.recommendedServices[0] ?? "website"];
  const essentialFeatures = filterValid([
    ...profile.recommendedFeatures.slice(0, 3),
    ...(intent.needsBooking ? ["web-booking"] : []),
    "web-multilingual",
    "web-whatsapp",
  ]);

  // Growth Solution: Connected operations + multi-branch + inventory/loyalty
  const growthServices: ServiceId[] = Array.from(
    new Set([
      ...profile.recommendedServices.slice(0, 2),
      ...(intent.needsOrders && intent.industry === "restaurants" ? (["pos"] as ServiceId[]) : []),
    ])
  );
  const growthFeatures = filterValid([
    ...profile.recommendedFeatures,
    ...(intent.branches > 1 ? ["pos-multibranch"] : []),
    ...(intent.needsInventory
      ? intent.industry === "restaurants"
        ? ["rest-ingredients"]
        : ["ecom-inventory"]
      : []),
    ...(intent.needsLoyalty ? ["ecom-loyalty"] : []),
    "web-multilingual",
    "web-analytics",
  ]);

  // Complete Digital Ecosystem: Full omnichannel + mobile + AI + BI
  const ecosystemServices: ServiceId[] = Array.from(
    new Set<ServiceId>([
      ...profile.recommendedServices,
      ...(intent.needsMobile ? (["mobile"] as ServiceId[]) : []),
      "ai",
      "automation",
    ])
  ).slice(0, 4);

  const ecosystemFeatures = filterValid([
    ...growthFeatures,
    "mob-ios-android",
    "mob-push",
    "adv-ai-assistant",
    "adv-automation",
    "adv-bi",
    "adv-crm",
  ]);

  const plans: ConsultantPlan[] = [
    {
      tier: "essential",
      title: { en: "Essential Solution", ar: "الحل الأساسي (انطلاقة سريعة)" },
      subtitle: {
        en: "Solve the top operational bottleneck fast with lowest upfront capital.",
        ar: "معالجة أهم تحدٍ تشغيلي بسرعة وبأقل تكلفة تأسيسية ممكنة.",
      },
      services: essentialServices,
      features: essentialFeatures,
      deferredFeatures: filterValid(
        growthFeatures.filter((id) => !essentialFeatures.includes(id))
      ).slice(0, 4),
      reasons: [
        {
          en: `Directly targets ${profile.name.en} core conversion & daily operations.`,
          ar: `يعالج الاحتياج الأساسي لقطاع ${profile.name.ar} بأسرع وقت تنفيذ.`,
        },
        {
          en: "Includes bilingual AR/EN support + instant WhatsApp conversion path.",
          ar: "يتضمن دعم العربية والإنجليزية مع ربط مباشر بواتساب الأعمال.",
        },
      ],
      pricing: calculatePricing({
        selectedServices: essentialServices,
        selectedFeatures: essentialFeatures,
        branches: intent.branches,
        currency,
        catalog,
      }),
    },
    {
      tier: "growth",
      title: { en: "Growth Solution", ar: "حل النمو المتكامل (الأكثر طلباً)" },
      subtitle: {
        en: `Connected multi-channel operations scaled cleanly for ${intent.branches} branch${intent.branches > 1 ? "es" : ""}.`,
        ar: `منظومة مترابطة للمبيعات والمخزون والولاء مهيأة لـ ${intent.branches} فروع.`,
      },
      services: growthServices,
      features: growthFeatures,
      deferredFeatures: filterValid(
        ecosystemFeatures.filter((id) => !growthFeatures.includes(id))
      ).slice(0, 4),
      reasons: [
        {
          en: intent.needsInventory
            ? "Adds real-time stock & ingredient deduction to eliminate leakage."
            : "Unifies customer channels with live operational reporting.",
          ar: intent.needsInventory
            ? "يضيف ضبطاً فورياً للمخزون والمكونات لتقليل الهدر بشكل ملموس."
            : "يوحّد قنوات البيع مع تقارير فورية لإدارة النمو بثقة.",
        },
        {
          en:
            intent.branches > 1
              ? `Multi-branch synchronization configured for all ${intent.branches} locations.`
              : "Built on modular architecture ready for branch expansion without rebuild.",
          ar:
            intent.branches > 1
              ? `مزامنة مركزية كاملة بين الفروع الـ ${intent.branches} من لوحة واحدة.`
              : "معمارية مرنة جاهزة للتوسع لفروع جديدة دون إعادة بناء.",
        },
      ],
      pricing: calculatePricing({
        selectedServices: growthServices,
        selectedFeatures: growthFeatures,
        branches: intent.branches,
        currency,
        catalog,
      }),
    },
    {
      tier: "ecosystem",
      title: { en: "Complete Digital Ecosystem", ar: "المنظومة الرقمية الشاملة" },
      subtitle: {
        en: "Flagship web, mobile app, operations, AI copilot & automated BI.",
        ar: "تجربة عالمية متكاملة: منصة، تطبيق، عمليات، ذكاء اصطناعي، وأتمتة كاملة.",
      },
      services: ecosystemServices,
      features: ecosystemFeatures,
      deferredFeatures: [],
      reasons: [
        {
          en: "Own your customer relationship end-to-end (App + Push + Loyalty + CRM).",
          ar: "امتلاك كامل لعلاقة العميل عبر التطبيق والإشعارات والولاء والـ CRM.",
        },
        {
          en: "AI Copilot & n8n automation remove manual reporting and speed up growth.",
          ar: "أتمتة العمليات والمستشار الذكي توفر عشرات ساعات العمل الأسبوعية.",
        },
      ],
      pricing: calculatePricing({
        selectedServices: ecosystemServices,
        selectedFeatures: ecosystemFeatures,
        branches: intent.branches,
        currency,
        catalog,
      }),
    },
  ];

  return { intent, plans };
}
