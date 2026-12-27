"use client";

import { useState } from "react";
import {
  Cpu,
  Database,
  Layers,
  Layout,
  Palette,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { usePlatform } from "@/lib/platform-store";

interface XRayLayer {
  id: string;
  index: string;
  icon: typeof Palette;
  nameEn: string;
  nameAr: string;
  summaryEn: string;
  summaryAr: string;
  specs: Record<string, { en: string[]; ar: string[] }>;
}

const SYSTEMS = [
  { id: "gcafe", en: "G Café Ecosystem", ar: "منظومة G Café المتكاملة" },
  { id: "q8tech", en: "Q8 Tech Store", ar: "متجر Q8 Tech Store" },
  { id: "wafra", en: "Wafra Commerce App", ar: "تطبيق ومتجر Wafra" },
] as const;

type SystemId = (typeof SYSTEMS)[number]["id"];

const LAYERS: XRayLayer[] = [
  {
    id: "visual",
    index: "01/",
    icon: Palette,
    nameEn: "Visual Identity",
    nameAr: "الهوية البصرية",
    summaryEn:
      "Bespoke typography, color architecture, brand motion language, and photographic art direction.",
    summaryAr:
      "نظام خطوط وهوية ألوان ولغة حركة بصرية مخصصة تعكس قيمة العلامة التجارية.",
    specs: {
      gcafe: {
        en: ["Custom appetite-driven color system & warm cafe lighting hierarchy", "Bilingual Arabic/English typographic pairing tuned for quick scanning", "Consistent visual grammar across QR menu, POS register, and receipts"],
        ar: ["نظام ألوان دافئ مخصص لرفع شهية الطلب في المنيو", "تناغم تايبوغرافي عربي/إنجليزي للقراءة السريعة", "وحدة بصرية متكاملة بين المنيو والكاشير والفواتير"],
      },
      q8tech: {
        en: ["High-contrast obsidian tech aesthetic engineered for hardware authority", "Custom interactive 3D showcase framing & spec comparison cards", "Premium product photography standardization across catalog"],
        ar: ["هوية تقنية عالية التباين تبرز احترافية المنتجات والأجهزة", "إطارات عرض تفاعلية وبطاقات مقارنة مواصفات دقيقة", "توحيد بصري لصور المنتجات في كامل المتجر"],
      },
      wafra: {
        en: ["Approachable retail design tokens optimized for daily mobile repeat use", "Clear visual hierarchy separating flash deals, categories, and cart", "Unified brand presence across iOS, Android, and Web storefront"],
        ar: ["رموز تصميمية واضحة ومريحة للاستخدام اليومي المتكرر على الموبايل", "تدرج بصري يبرز العروض والتصنيفات وسلة التسوق بوضوح", "حضور موحد عبر تطبيق الموبايل والمتجر الإلكتروني"],
      },
    },
  },
  {
    id: "ux",
    index: "02/",
    icon: Layout,
    nameEn: "User Experience",
    nameAr: "تجربة المستخدم",
    summaryEn:
      "Ergonomic mobile thumb zones, zero-friction conversion journeys, and native RTL + LTR layouts.",
    summaryAr:
      "تصميم مسارات استخدام سريعة وخالية من التعقيد مع دعم كامل للغتين العربية والإنجليزية.",
    specs: {
      gcafe: {
        en: ["3-tap table-to-kitchen ordering flow built for peak evening rushes", "One-hand cashier ergonomics minimizing mis-taps during queue spikes", "Instant modifier & add-on selection that lifts average ticket size"],
        ar: ["إتمام الطلب من الطاولة للمطبخ في 3 نقرات فقط خلال أوقات الذروة", "تصميم شاشة كاشير سريعة تمنع أخطاء الإدخال عند الازدحام", "اختيار سريع للإضافات يرفع متوسط قيمة الفاتورة"],
      },
      q8tech: {
        en: ["Guided interactive customization flow with instant visual confirmation", "Clear delivery-time promises & Kuwait address validation", "Frictionless guest checkout alongside saved member profiles"],
        ar: ["رحلة تخصيص منتج واضحة مع تأكيد بصري فوري", "عرض واضح لمواعيد التوصيل والتحقق من العنوان في الكويت", "شراء سريع للزوار مع خيار حفظ بيانات الأعضاء"],
      },
      wafra: {
        en: ["Sub-second search, barcode lookup & smart category filtering", "Persistent cart synchronization across mobile and web sessions", "One-tap repeat order flow for recurring household purchases"],
        ar: ["بحث فوري وفلترة ذكية للتصنيفات والمنتجات", "مزامنة دائمة للسلة بين التطبيق والمتجر", "إعادة طلب بضغطة واحدة للمشتريات المتكررة"],
      },
    },
  },
  {
    id: "frontend",
    index: "03/",
    icon: Cpu,
    nameEn: "Frontend Engineering",
    nameAr: "هندسة الواجهات",
    summaryEn:
      "60 FPS responsive component engineering, code-split bundles, and smooth micro-interactions.",
    summaryAr:
      "برمجة واجهات عالية الأداء بسرعة 60 إطاراً في الثانية وتحميل فائق السرعة على الموبايل.",
    specs: {
      gcafe: {
        en: ["Zero-lag Next.js & React architecture with instant optimistic UI updates", "Offline-resilient POS queue that keeps taking orders if Wi-Fi drops", "Thermal receipt print bridge & live KDS ticket countdown timers"],
        ar: ["بنية React/Next.js سريعة الاستجابة بتحديثات فورية بدون انتظار", "استمرارية عمل الكاشير حتى عند انقطاع الإنترنت المؤقت", "ربط مباشر بطابعات الإيصالات ومؤقتات شاشة المطبخ"],
      },
      q8tech: {
        en: ["Hardware-accelerated product canvas with mobile-safe frame budgets", "SEO-structured product pages & edge-cached catalog assets", "Core Web Vitals tuned for instant 4G/5G loading across Kuwait"],
        ar: ["عرض تفاعلي مسرّع بالعتاد ومحسّن لأداء الهواتف", "هيكلة SEO متكاملة لصفحات المنتجات وتخزين مؤقت سريع", "أداء فائق السرعة على شبكات 4G و5G في الكويت"],
      },
      wafra: {
        en: ["Fluid native-feel navigation, pull-to-refresh & smooth image lazy-loading", "Adaptive layout scaling seamlessly across Phone, Tablet, and Desktop", "Strict zero-overflow responsive guard across all screen widths"],
        ar: ["تنقل سلس بإحساس تطبيق أصلي وتحميل ذكي للصور", "تجاوب كامل بين الهاتف والآيباد والكمبيوتر", "حماية كاملة ضد تداخل العناصر على جميع مقاسات الشاشات"],
      },
    },
  },
  {
    id: "logic",
    index: "04/",
    icon: Workflow,
    nameEn: "Business Logic",
    nameAr: "العمليات التجارية",
    summaryEn:
      "The real operational brain: pricing engines, inventory deduction, shift controls, and permissions.",
    summaryAr:
      "العقل التشغيلي الحقيقي: محركات التسعير، خصم المخزون، إدارة الورديات، والصلاحيات.",
    specs: {
      gcafe: {
        en: ["Automatic recipe-level ingredient deduction on every confirmed order", "Split-bill, discount approval thresholds & end-of-shift Z-report logic", "Real-time KDS routing separating hot bar, cold bar, and bakery stations"],
        ar: ["خصم آلي لمكونات الوصفة من المخزون مع كل طلب مؤكد", "تقسيم الفواتير وضوابط الخصم وتقارير إغلاق الوردية", "توزيع تلقائي للطلبات بين محطات المطبخ والبار"],
      },
      q8tech: {
        en: ["Dynamic SKU stock reservation preventing overselling during drops", "Automated coupon validation, tiered bundles & delivery zone fees", "Order lifecycle state machine from payment capture to courier handoff"],
        ar: ["حجز فوري للمخزون يمنع بيع منتجات غير متوفرة", "محرك كوبونات وباقات ورسوم توصيل حسب المنطقة", "إدارة دقيقة لحالة الطلب من الدفع حتى التسليم"],
      },
      wafra: {
        en: ["Multi-vendor / multi-branch inventory orchestration & stock transfers", "Automated loyalty points accrual & redemption rules", "Returns, refunds & order modification audit workflows"],
        ar: ["إدارة مخزون متعددة الفروع وتحويل البضاعة بينها", "احتساب واستبدال نقاط الولاء بشكل آلي", "مسارات منظمة للمرتجعات والتعديلات مع سجل كامل"],
      },
    },
  },
  {
    id: "data",
    index: "05/",
    icon: Database,
    nameEn: "Data & Integrations",
    nameAr: "البيانات والتكاملات",
    summaryEn:
      "Payment gateways, live databases, WhatsApp notifications, accounting exports, and analytics.",
    summaryAr:
      "بوابات الدفع، قواعد البيانات اللحظية، إشعارات واتساب، والتقارير المالية والتحليلية.",
    specs: {
      gcafe: {
        en: ["Live PostgreSQL / real-time event sync across POS, KDS & Owner App", "KNET, Apple Pay & Tap payment reconciliation per branch", "Daily sales, COGS & top-margin item reporting exportable to accounting"],
        ar: ["مزامنة لحظية لقواعد البيانات بين الكاشير والمطبخ ولوحة المالك", "مطابقة مدفوعات KNET وApple Pay لكل فرع", "تقارير مبيعات وتكاليف يومية جاهزة للمحاسبة"],
      },
      q8tech: {
        en: ["KNET / Visa / Apple Pay checkout + automated WhatsApp order alerts", "Courier webhook integration for live customer shipment tracking", "Conversion funnel telemetry measuring drop-off and repeat LTV"],
        ar: ["دفع إلكتروني متكامل مع إشعارات طلب فورية عبر واتساب", "ربط شركات التوصيل لتتبع الشحنات لحظياً", "تحليلات دقيقة لمسار الشراء وقيمة العميل المتكررة"],
      },
      wafra: {
        en: ["Centralized product catalog synced in real time across App & Web", "Push notifications & segmented customer retention campaigns", "Executive KPI feeds for daily revenue, active buyers, and stock turnover"],
        ar: ["كتالوج مركزي متزامن لحظياً بين التطبيق والمتجر", "إشعارات ذكية وحملات مخصصة لرفع عودة العملاء", "مؤشرات أداء مباشرة للإيرادات ودوران المخزون"],
      },
    },
  },
  {
    id: "security",
    index: "06/",
    icon: ShieldCheck,
    nameEn: "Security & Infrastructure",
    nameAr: "الحماية والبنية التحتية",
    summaryEn:
      "Role-based access control, encrypted APIs, automated backups, rate limiting, and zero-downtime hosting.",
    summaryAr:
      "صلاحيات متعددة المستويات، تشفير كامل، نسخ احتياطي آلي، وحماية ضد الهجمات وتوقف الخدمة.",
    specs: {
      gcafe: {
        en: ["Strict Cashier vs. Manager vs. Owner RBAC with full void/refund audit trail", "Isolated sandbox vs. production databases preventing accidental data leaks", "Encrypted HTTPS transport, automated daily snapshots & uptime alerts"],
        ar: ["صلاحيات منفصلة للكاشير والمدير والمالك مع سجل تدقيق لكل عملية", "فصل تام بين بيئة التجربة وبيئة الإنتاج الحقيقية", "تشفير كامل ونسخ احتياطي يومي آلي ومراقبة استقرار الخدمة"],
      },
      q8tech: {
        en: ["Zero card storage — PCI-compliant tokenized payment handoff", "Server-side input validation, rate limiting & DDoS edge protection", "Zero-downtime rolling deployments with instant rollback checkpoints"],
        ar: ["عدم تخزين بيانات البطاقات — دفع مؤمّن عبر بوابات معتمدة", "تحقق صارم على الخادم وحماية ضد الضغط والهجمات", "تحديثات بدون توقف مع إمكانية الرجوع الفوري لأي نسخة"],
      },
      wafra: {
        en: ["Secure OTP / session authentication & encrypted token refresh", "Tenant-isolated customer records & privacy-first data policies", "High-availability cloud hosting built to absorb seasonal sale spikes"],
        ar: ["مصادقة آمنة وجلسات مشفرة لحماية حسابات العملاء", "عزل كامل لبيانات كل عميل وسياسات خصوصية محكمة", "استضافة سحابية عالية التوافر تتحمل مواسم العروض والضغط"],
      },
    },
  },
];

export function BusinessXRay() {
  const { locale } = usePlatform();
  const isAr = locale === "ar";
  const [systemId, setSystemId] = useState<SystemId>("gcafe");
  const [exploded, setExploded] = useState(true);
  const [activeLayerId, setActiveLayerId] = useState<string>(LAYERS[3].id);

  const activeLayer = LAYERS.find((l) => l.id === activeLayerId) ?? LAYERS[0];
  const activeSystem = SYSTEMS.find((s) => s.id === systemId) ?? SYSTEMS[0];
  const ActiveIcon = activeLayer.icon;

  return (
    <section
      id="xray"
      className="obs-scroll-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-20 sm:py-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="space-y-2.5 max-w-2xl">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00E5FF]">
            04/ {isAr ? "الأشعة الهندسية · شوف المشروع من الداخل" : "BUSINESS X-RAY · INSIDE THE ARCHITECTURE"}
          </div>
          <h2 className="font-display text-2xl sm:text-4xl uppercase leading-tight text-white">
            {isAr
              ? "ما يظهر على الشاشة هو 15% فقط مما نبنيه"
              : "THE INTERFACE IS ONLY 15% OF WHAT WE ENGINEER."}
          </h2>
          <p className="text-sm text-white/68 leading-relaxed">
            {isAr
              ? "اضغط على أي طبقة لتفكيك المشروع ومشاهدة التخصصات الهندسية والتجارية والأمنية التي تعمل خلف الواجهة الجميلة."
              : "Select a real shipped system and inspect each of the 6 structural layers working beneath the surface."}
          </p>
        </div>

        {/* System Switcher + Explode Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {SYSTEMS.map((sys) => (
            <button
              key={sys.id}
              type="button"
              onClick={() => setSystemId(sys.id)}
              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                systemId === sys.id
                  ? "obs-card-active border-[#93C5FD]/65 text-white"
                  : "border-white/15 bg-[#0B1021]/80 text-white/75 hover:border-[#00E5FF]/55 hover:text-white"
              }`}
            >
              {isAr ? sys.ar : sys.en}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/45 bg-[#2563EB]/12 px-3.5 py-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#93C5FD] hover:bg-[#2563EB]/22 transition cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 text-[#00E5FF]" />
            <span>
              {exploded
                ? isAr
                  ? "ضم الطبقات"
                  : "Collapse Stack"
                : isAr
                ? "تفكيك الطبقات"
                : "Explode 6 Layers"}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Interactive 3D Isometric Exploded 6-Layer Stack */}
        <div className="lg:col-span-6 obs-glass-card rounded-3xl p-6 sm:p-8 min-h-[450px] flex flex-col justify-center relative overflow-hidden">
          <div className="flex items-center justify-between mb-5 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-white/50">
            <span>{isAr ? activeSystem.ar : activeSystem.en}</span>
            <span className="text-[#00E5FF]">
              {exploded ? "X-RAY EXPLODED · 6 LAYERS" : "ASSEMBLED PRODUCT"}
            </span>
          </div>

          <div
            className="relative mx-auto w-full max-w-[440px] flex flex-col transition-all duration-500"
            style={{
              perspective: "1100px",
              gap: exploded ? "12px" : "2px",
            }}
          >
            {LAYERS.map((layer, idx) => {
              const Icon = layer.icon;
              const isSelected = layer.id === activeLayer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => {
                    setExploded(true);
                    setActiveLayerId(layer.id);
                  }}
                  style={{
                    transform: exploded
                      ? `rotateX(16deg) rotateZ(-3deg) translateX(${isSelected ? 14 : idx * 3}px)`
                      : `rotateX(8deg) translateY(${-idx * 2}px)`,
                  }}
                  className={`w-full text-start rounded-2xl border px-4 py-3 transition-all duration-300 cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? "obs-card-active border-[#93C5FD]/75 text-white z-20"
                      : "border-[#638AFF]/22 bg-[#10172E]/90 text-white/80 hover:border-[#00E5FF]/60 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border ${
                        isSelected
                          ? "border-white/35 bg-white/15 text-white"
                          : "border-[#00E5FF]/30 bg-[#2563EB]/12 text-[#00E5FF]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <div
                        className={`font-mono-tech text-[9.5px] tracking-[0.16em] ${
                          isSelected ? "text-white/85" : "text-[#00E5FF]"
                        }`}
                      >
                        LAYER {layer.index}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold">
                        {isAr ? layer.nameAr : layer.nameEn}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`font-mono-tech text-[10px] uppercase tracking-[0.14em] ${
                      isSelected ? "text-white" : "text-white/40"
                    }`}
                  >
                    {isSelected ? (isAr ? "مُفحَص" : "INSPECTING") : "VIEW →"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Deep Engineering Layer Inspection Panel */}
        <div className="lg:col-span-6 obs-glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-[#00E5FF]/25">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00E5FF]/45 bg-[#2563EB]/15 text-[#00E5FF]">
              <ActiveIcon className="h-5 w-5" />
            </span>
            <div>
              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#00E5FF]">
                LAYER {activeLayer.index} · {isAr ? activeSystem.ar : activeSystem.en}
              </div>
              <h3 className="font-display text-xl sm:text-2xl uppercase text-white">
                {isAr ? activeLayer.nameAr : activeLayer.nameEn}
              </h3>
            </div>
          </div>

          <p className="text-sm text-white/76 leading-relaxed">
            {isAr ? activeLayer.summaryAr : activeLayer.summaryEn}
          </p>

          <div className="space-y-3 pt-2 border-t border-white/10">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-white/50">
              {isAr ? "تفاصيل التنفيذ الفعلية في هذه الطبقة" : "ACTUAL ENGINEERING DELIVERABLES IN THIS LAYER"}
            </div>
            {(isAr
              ? activeLayer.specs[systemId].ar
              : activeLayer.specs[systemId].en
            ).map((spec, idx) => (
              <div
                key={spec}
                className="rounded-2xl border border-white/10 bg-[#080B16]/75 px-4 py-3 flex items-start gap-3"
              >
                <span className="font-mono-tech text-[10.5px] text-[#00E5FF] mt-0.5 shrink-0">
                  0{idx + 1}/
                </span>
                <span className="text-sm text-white/86 leading-relaxed">{spec}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#00E5FF]/20 bg-[#2563EB]/8 px-4 py-3 text-xs text-[#93C5FD] leading-relaxed">
            {isAr
              ? "كل مشروع ننفذه في Q8 Tech Labs يمر بهذه الطبقات الست بالكامل — لضمان الأداء والاستقرار والأمان بعد الإطلاق."
              : "Every platform shipped by Q8 Tech Labs passes through all six engineering disciplines so performance, reliability, and security hold under real commercial traffic."}
          </div>
        </div>
      </div>
    </section>
  );
}
