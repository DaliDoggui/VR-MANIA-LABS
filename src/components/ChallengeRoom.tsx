"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Layers,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { usePlatform } from "@/lib/platform-store";

interface BusinessChallenge {
  id: string;
  index: string;
  icon: typeof TrendingUp;
  titleEn: string;
  titleAr: string;
  diagnosisEn: string;
  diagnosisAr: string;
  architectureEn: string[];
  architectureAr: string[];
  proofProjectEn: string;
  proofProjectAr: string;
  proofHref: string;
  outcomeLabelEn: string;
  outcomeLabelAr: string;
  outcomeValueEn: string;
  outcomeValueAr: string;
  studioPrompt: string;
}

const CHALLENGES: BusinessChallenge[] = [
  {
    id: "sales",
    index: "01/",
    icon: TrendingUp,
    titleEn: "I want to increase my direct sales",
    titleAr: "أبي أزيد مبيعاتي وطلباتي المباشرة",
    diagnosisEn:
      "Most businesses bleed 18%–28% of margin to third-party aggregators and lose mobile visitors to slow, cluttered checkouts.",
    diagnosisAr:
      "معظم المشاريع تخسر 18% إلى 28% من هامش الربح لعمولات التطبيقات الوسطيّة وتفقد الزوار بسبب بطء وتعقيد إتمام الطلب.",
    architectureEn: [
      "Direct KNET & Apple Pay 2-tap storefront with instant upsell rules",
      "Commission-free ordering synced live to branch stock & delivery dispatch",
      "Loyalty points & WhatsApp re-order links that lift repeat purchases",
    ],
    architectureAr: [
      "متجر طلب مباشر بضغطتين مع KNET وApple Pay وعروض ذكية لرفع السلة",
      "ربط مباشر مع مخزون الفروع والتوصيل بدون أي عمولات وسطاء",
      "نظام ولاء ونقاط وروابط إعادة طلب عبر واتساب لمضاعفة عودة العملاء",
    ],
    proofProjectEn: "Q8 Tech Store & G Café Direct Ordering",
    proofProjectAr: "متجر Q8 Tech ومنيو الطلب المباشر لـ G Café",
    proofHref: "/experience",
    outcomeLabelEn: "Typical Margin Retained",
    outcomeLabelAr: "هامش ربح محفوظ من العمولات",
    outcomeValueEn: "18% – 25% per direct order",
    outcomeValueAr: "18% – 25% في كل طلب مباشر",
    studioPrompt:
      "Direct high-conversion e-commerce & ordering storefront in Kuwait with KNET checkout, loyalty tiers, and instant repeat ordering",
  },
  {
    id: "staff",
    index: "02/",
    icon: Users,
    titleEn: "I want to reduce dependency on staff",
    titleAr: "أبي أقلل اعتمادي على الموظفين والعمل اليدوي",
    diagnosisEn:
      "When orders, inventory counts, bookings, and daily closing depend on manual WhatsApp messages and spreadsheets, every absence creates errors.",
    diagnosisAr:
      "عندما تعتمد الطلبات والجرد والحجوزات والإغلاق اليومي على رسائل يدوية وملفات إكسل، يصبح أي خطأ بشري مكلفاً.",
    architectureEn: [
      "Self-service customer ordering, booking & automated invoice generation",
      "Kitchen / fulfillment display routing with real-time ingredient deduction",
      "Automated low-stock alerts, shift handovers & role-based permissions",
    ],
    architectureAr: [
      "طلب وحجز ذاتي للعميل مع إصدار فواتير وإيصالات بشكل آلي",
      "توجيه تلقائي للمطبخ أو التجهيز مع خصم فوري للمواد من المخزون",
      "تنبيهات نقص المخزون وإدارة الورديات وصلاحيات دقيقة لكل موظف",
    ],
    proofProjectEn: "G Café Cloud POS + Connected KDS Sandbox",
    proofProjectAr: "منظومة G Café POS وشاشة المطبخ المترابطة",
    proofHref: "/experience",
    outcomeLabelEn: "Manual Admin Saved",
    outcomeLabelAr: "توفير وقت التشغيل اليدوي",
    outcomeValueEn: "14 – 22 hrs / week per branch",
    outcomeValueAr: "14 – 22 ساعة أسبوعياً لكل فرع",
    studioPrompt:
      "Connected operations platform with POS, automated kitchen routing, ingredient inventory deduction, and shift controls",
  },
  {
    id: "standout",
    index: "03/",
    icon: Sparkles,
    titleEn: "I want to stand out from competitors",
    titleAr: "أبي أتميز بشكل حاسم عن منافسيني",
    diagnosisEn:
      "Template websites look identical to every competitor in the market, forcing you to compete on price instead of brand authority.",
    diagnosisAr:
      "المواقع الجاهزة تجعل مشروعك نسخة مكررة من المنافسين، فتضطر للمنافسة على السعر بدل قوة العلامة التجارية.",
    architectureEn: [
      "Bespoke art direction, architectural typography & spatial 3D showcases",
      "Sub-second page transitions engineered for luxury mobile perception",
      "Interactive product storytelling that justifies premium positioning",
    ],
    architectureAr: [
      "هوية بصرية مخصصة، تايبوغرافي معماري، وعرض ثلاثي الأبعاد للمنتجات",
      "سرعة استجابة فائقة وتجربة موبايل مصممة لإبراز فخامة البراند",
      "سرد بصري تفاعلي يرفع قيمة العلامة ويبرر التسعير المميز",
    ],
    proofProjectEn: "VR Mania Flagship & VRTech Global",
    proofProjectAr: "منصة VR Mania العالمية وVRTech Global",
    proofHref: "/#showcase",
    outcomeLabelEn: "Brand Positioning Shift",
    outcomeLabelAr: "نقلة التموضع في السوق",
    outcomeValueEn: "Category Leader Perception",
    outcomeValueAr: "انطباع فوري بمستوى النخبة",
    studioPrompt:
      "Flagship luxury brand website with bespoke editorial art direction, 3D product inspection, and cinematic pacing in Kuwait",
  },
  {
    id: "cx",
    index: "04/",
    icon: Layers,
    titleEn: "I want to elevate my customer experience",
    titleAr: "أبي أطور تجربة عملائي من أول لحظة",
    diagnosisEn:
      "Confusing booking steps, slow responses, and disconnected channels silently push high-value clients to competitors.",
    diagnosisAr:
      "خطوات الحجز المعقدة وبطء الرد وتشتت القنوات تفقدك عملاء ذوي قيمة عالية بصمت لصالح المنافسين.",
    architectureEn: [
      "Frictionless bilingual Arabic/English journeys (native RTL + LTR)",
      "Live order tracking, instant booking confirmation & client portal",
      "Personalized member tiers, digital cards & effortless re-booking",
    ],
    architectureAr: [
      "رحلة استخدام سلسة بالعربية والإنجليزية (RTL + LTR متقن)",
      "تتبع مباشر للطلبات، تأكيد حجز فوري، وبوابة خاصة للعميل",
      "بطاقات عضوية رقمية ونظام مكافآت وإعادة حجز بضغطة واحدة",
    ],
    proofProjectEn: "Wafra App & Wafra Shop Commerce Ecosystem",
    proofProjectAr: "تطبيق Wafra ومنصة Wafra Shop",
    proofHref: "/#showcase",
    outcomeLabelEn: "Friction Reduction",
    outcomeLabelAr: "تقليل خطوات العميل",
    outcomeValueEn: "Under 30 seconds to book / order",
    outcomeValueAr: "أقل من 30 ثانية للحجز أو الطلب",
    studioPrompt:
      "Seamless bilingual customer booking & loyalty mobile web platform in Kuwait with live status tracking and client portal",
  },
  {
    id: "mobile",
    index: "05/",
    icon: Smartphone,
    titleEn: "I want to run my whole business from my phone",
    titleAr: "أبي أدير مشروعي بالكامل من الموبايل",
    diagnosisEn:
      "Founders with multiple branches shouldn't need to call store managers to know today's cash, stock levels, or peak hours.",
    diagnosisAr:
      "صاحب العمل اللي عنده فرع أو عدة فروع ما يحتاج يتصل بالموظفين كل يوم ليعرف المبيعات أو المخزون أو أوقات الذروة.",
    architectureEn: [
      "Executive mobile command view: live branch sales, cash vs. KNET & margins",
      "Instant price updates, promo toggles & inventory transfer approvals",
      "Real-time anomaly alerts for refunds, voids & low stock",
    ],
    architectureAr: [
      "لوحة تحكم موبايل للإدارة: مبيعات الفروع لحظياً، الكاش مقابل KNET، وصافي الربح",
      "تعديل الأسعار والعروض والموافقة على تحويل المخزون من الهاتف",
      "تنبيهات فورية لأي مرتجعات أو خصومات غير معتادة أو نقص مواد",
    ],
    proofProjectEn: "Connected Multi-Branch Owner Dashboard",
    proofProjectAr: "لوحة المالك المترابطة لإدارة الفروع",
    proofHref: "/experience",
    outcomeLabelEn: "Operational Visibility",
    outcomeLabelAr: "وضوح تشغيلي لحظي",
    outcomeValueEn: "100% live multi-branch sync",
    outcomeValueAr: "مزامنة لحظية 100% لكل الفروع",
    studioPrompt:
      "Executive mobile-first multi-branch business dashboard with real-time sales telemetry, stock alerts, and staff shift monitoring",
  },
  {
    id: "idea",
    index: "06/",
    icon: Compass,
    titleEn: "I have an idea and want to make it real",
    titleAr: "عندي فكرة وأبي أحولها إلى مشروع حقيقي",
    diagnosisEn:
      "Turning a concept into a scalable digital business requires product strategy, visual prototyping, and clean engineering — not guesswork.",
    diagnosisAr:
      "تحويل الفكرة إلى منتج رقمي ناجح يحتاج استراتيجية واضحة وتصور بصري وهندسة قابلة للتوسع — مو مجرد تجارب عشوائية.",
    architectureEn: [
      "Rapid Private Concept Studio visualization before writing production code",
      "Phased MVP roadmap designed to validate revenue fast & scale cleanly",
      "Dedicated Private Project Room from first brief to public launch",
    ],
    architectureAr: [
      "تصور بصري أولي في استوديو التصور الخاص قبل بدء البرمجة الكاملة",
      "خطة إطلاق مرحلية (MVP) تركّز على تحقيق عائد سريع وقابلية التوسع",
      "غرفة مشروع خاصة تتابع فيها كل مرحلة من الفكرة حتى الإطلاق",
    ],
    proofProjectEn: "Private Project Room — Alia Restaurant Case",
    proofProjectAr: "غرفة المشروع الخاصة — نموذج Alia Restaurant",
    proofHref: "/room/alia-restaurant",
    outcomeLabelEn: "From Brief to First Concept",
    outcomeLabelAr: "من الفكرة إلى أول تصور بصري",
    outcomeValueEn: "Same-session visual direction",
    outcomeValueAr: "اتجاه بصري واضح في نفس الجلسة",
    studioPrompt:
      "New digital venture MVP platform in Kuwait with clear product architecture, customer onboarding, and executive dashboard",
  },
];

export function ChallengeRoom() {
  const { locale } = usePlatform();
  const isAr = locale === "ar";
  const [selectedId, setSelectedId] = useState<string>(CHALLENGES[0].id);

  const active = CHALLENGES.find((c) => c.id === selectedId) ?? CHALLENGES[0];

  return (
    <section
      id="challenges"
      className="obs-scroll-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-20 sm:py-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="space-y-2.5 max-w-2xl">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF9500]">
            02/ {isAr ? "استوديو التحديات التجارية" : "THE CHALLENGE ROOM"}
          </div>
          <h2 className="font-display text-2xl sm:text-4xl uppercase leading-tight text-white">
            {isAr
              ? "ماذا تريد أن تغيّر في مشروعك اليوم؟"
              : "WHAT WOULD YOU CHANGE ABOUT YOUR BUSINESS?"}
          </h2>
          <p className="text-sm text-white/68 leading-relaxed">
            {isAr
              ? "اختر التحدي الأقرب لواقع عملك لترى كيف يحوّله فريقنا إلى بنية تقنية وتجارية قابلة للقياس."
              : "Select the operational bottleneck holding your business back to inspect the exact system architecture we engineer to solve it."}
          </p>
        </div>

        <Link
          href="/room/alia-restaurant"
          className="obs-btn-secondary gap-2 px-5 py-2.5 text-xs shrink-0"
        >
          <span>{isAr ? "شاهد غرفة مشروع خاصة" : "Inspect a Private Project Room"}</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#FF9500]" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: 6 Commercial Challenge Selectors */}
        <div className="lg:col-span-5 grid grid-cols-1 gap-2.5">
          {CHALLENGES.map((item) => {
            const Icon = item.icon;
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`group text-start rounded-2xl border px-4 py-3.5 transition-all duration-300 cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? "obs-card-active border-[#FFAF5F]/65 text-white"
                    : "obs-glass-card text-white/82 hover:border-[#FF9500]/45 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border shrink-0 transition ${
                      isSelected
                        ? "border-white/30 bg-white/15 text-white"
                        : "border-[#FF9500]/25 bg-[#FF4D00]/10 text-[#FF9500]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`font-mono-tech text-[10px] tracking-[0.16em] ${
                        isSelected ? "text-white/85" : "text-[#FF9500]"
                      }`}
                    >
                      {item.index}
                    </div>
                    <div className="text-sm font-semibold truncate">
                      {isAr ? item.titleAr : item.titleEn}
                    </div>
                  </div>
                </div>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full shrink-0 transition ${
                    isSelected
                      ? "bg-white text-[#8F2804]"
                      : "border border-white/15 text-white/50 group-hover:border-[#FF9500]/50 group-hover:text-[#FF9500]"
                  }`}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Hand-Crafted Architectural Blueprint Panel */}
        <div className="lg:col-span-7 obs-glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6 border border-[#FF9500]/25">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FF9500]/35 bg-[#FF4D00]/12 px-3.5 py-1 font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#F0BC88]">
                {active.index} {isAr ? "مخطط الحل الهندسي" : "ENGINEERED SOLUTION BLUEPRINT"}
              </span>
              <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-white/50">
                Q8 TECH · KUWAIT
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-xl sm:text-2xl uppercase text-white leading-snug">
                {isAr ? active.titleAr : active.titleEn}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                {isAr ? active.diagnosisAr : active.diagnosisEn}
              </p>
            </div>

            {/* System Architecture Deliverables */}
            <div className="rounded-2xl border border-white/10 bg-[#0A0701]/70 p-4 sm:p-5 space-y-3">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF9500]">
                {isAr ? "ما يبنيه فريقنا لحل هذا التحدي" : "WHAT OUR TEAM ENGINEERS TO SOLVE IT"}
              </div>
              <ul className="space-y-2.5">
                {(isAr ? active.architectureAr : active.architectureEn).map((line) => (
                  <li key={line} className="flex items-start gap-2.5 text-sm text-white/85">
                    <CheckCircle2 className="h-4 w-4 text-[#FF9500] mt-0.5 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Proof & Measurable Outcome Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/48">
                  {isAr ? "دليل حي من أعمالنا" : "LIVE PROOF IN PRODUCTION"}
                </div>
                <Link
                  href={active.proofHref}
                  className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#F0BC88] hover:text-[#FF9500] transition"
                >
                  <span>{isAr ? active.proofProjectAr : active.proofProjectEn}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </div>
              <div className="rounded-2xl border border-[#FF9500]/25 bg-[#FF4D00]/8 p-4">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F0BC88]">
                  {isAr ? active.outcomeLabelAr : active.outcomeLabelEn}
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {isAr ? active.outcomeValueAr : active.outcomeValueEn}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
            <Link
              href={`/builder?prompt=${encodeURIComponent(active.studioPrompt)}`}
              className="obs-btn-primary gap-2 px-6 py-3 text-xs sm:text-sm"
            >
              <span>
                {isAr ? "استكشف تصور هذا الحل في الاستوديو" : "Explore This Vision in Concept Studio"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={active.proofHref}
              className="obs-btn-secondary gap-1.5 px-4 py-3 text-xs"
            >
              <span>{isAr ? "جرّب النظام الحي" : "Try Live Proof"}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#FF9500]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
