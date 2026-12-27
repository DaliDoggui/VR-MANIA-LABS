"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  DoorOpen,
  Mail,
  MessageCircle,
} from "lucide-react";
import { ObsidianCore3D } from "@/components/ObsidianCore3D";
import { PortfolioNavigator } from "@/components/PortfolioNavigator";
import { ChallengeRoom } from "@/components/ChallengeRoom";
import { DesignVisionsWing } from "@/components/DesignVisionsWing";
import { BusinessXRay } from "@/components/BusinessXRay";
import { PeopleBehindProduct } from "@/components/PeopleBehindProduct";
import { usePlatform } from "@/lib/platform-store";
import type { CreativeDirectionId } from "@/lib/room-store";

gsap.registerPlugin(ScrollTrigger);

const CAPABILITIES = [
  {
    index: "01/",
    title: { en: "SOFTWARE & DIGITAL PRODUCTS", ar: "البرمجيات والمنتجات الرقمية" },
    summary: {
      en: "Bespoke web platforms, commerce ecosystems, mobile applications, and touchscreen POS engineered for real operational scale.",
      ar: "منصات ويب متكاملة، متاجر إلكترونية، تطبيقات موبايل، وأنظمة كاشير POS مصممة للتشغيل الفعلي والتوسع.",
    },
    tags: ["Next.js", "iOS / Android", "Cloud POS", "KNET"],
  },
  {
    index: "02/",
    title: { en: "INTELLIGENT WORKFLOWS & AUTOMATION", ar: "الأتمتة والأنظمة التشغيلية الذكية" },
    summary: {
      en: "Connected order pipelines, real-time inventory deduction, automated billing, and executive mobile dashboards.",
      ar: "ربط لحظي بين الطلبات والمخزون والفوترة الآلية ولوحات متابعة فورية للمالك من الهاتف.",
    },
    tags: ["Workflows", "ERP Sync", "Live Telemetry", "CRM"],
  },
  {
    index: "03/",
    title: { en: "SPATIAL & INTERACTIVE EXPERIENCES", ar: "التجارب التفاعلية والعوالم ثلاثية الأبعاد" },
    summary: {
      en: "Real-time WebGL product showcases, interactive 3D showrooms, and brand worlds built for instant 60 FPS response.",
      ar: "معارض منتجات ثلاثية الأبعاد وتجارب ويب تفاعلية فائقة السلاسة ترفع قيمة العلامة التجارية.",
    },
    tags: ["Three.js", "WebGL", "GSAP", "60 FPS"],
  },
  {
    index: "04/",
    title: { en: "BRAND DIRECTION & EXPERIENCE DESIGN", ar: "الإخراج الفني وتجربة المستخدم" },
    summary: {
      en: "Bespoke design systems, bilingual Arabic/English typographic craft, and high-conversion customer journeys.",
      ar: "أنظمة تصميم مخصصة، تايبوغرافي عربي وإنجليزي راقٍ، ورحلات عملاء مصممة للثقة والتحويل.",
    },
    tags: ["Art Direction", "Design Systems", "RTL / LTR", "UX"],
  },
] as const;

const STUDIO_DIRECTIONS: {
  id: CreativeDirectionId;
  en: string;
  ar: string;
}[] = [
  { id: "premium-sophisticated", en: "Premium & Sophisticated", ar: "فاخر وراقٍ" },
  { id: "modern-minimal", en: "Modern & Minimal", ar: "عصري وبسيط" },
  { id: "bold-unconventional", en: "Bold & Unconventional", ar: "جريء ومختلف" },
  { id: "immersive-cinematic", en: "Immersive & Cinematic", ar: "سينمائي وتفاعلي" },
];

export default function HomePage() {
  const router = useRouter();
  const { locale } = usePlatform();
  const isAr = locale === "ar";

  const pageRef = useRef<HTMLDivElement | null>(null);
  const [openAccordionIdx, setOpenAccordionIdx] = useState(0);
  const [visionPrompt, setVisionPrompt] = useState("");
  const [visionDirection, setVisionDirection] =
    useState<CreativeDirectionId>("premium-sophisticated");

  // GSAP + ScrollTrigger Motion Choreography (respecting prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".obs-hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.utils.toArray<HTMLElement>(".obs-scroll-reveal").forEach((section) => {
        gsap.from(section, {
          y: 32,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
            invalidateOnRefresh: true,
          },
        });
      });
    }, pageRef);

    const refresh = () => ScrollTrigger.refresh();
    const t1 = window.setTimeout(refresh, 450);
    const t2 = window.setTimeout(refresh, 1200);
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  const handleExploreVision = () => {
    const q = visionPrompt.trim();
    const params = new URLSearchParams();
    params.set("direction", visionDirection);
    if (q) params.set("prompt", q);
    router.push(`/builder?${params.toString()}`);
  };

  return (
    <div ref={pageRef} className="relative overflow-x-clip">
      {/* ===================================================================== */}
      {/* 01. FIRST 5 SECONDS — FULL-SCREEN CINEMATIC 3D HERO                   */}
      {/* ===================================================================== */}
      <section className="relative min-h-[calc(100vh-72px)] flex items-center py-12 sm:py-16 lg:py-20 overflow-hidden">
        {/* Ambient Atmospheric Grade Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(50% 55% at 28% 50%, rgba(37, 99, 235, 0.24) 0%, rgba(117, 31, 255, 0.08) 42%, transparent 72%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, #05070E 0%, rgba(5,7,14,0.22) 28%, rgba(5,7,14,0.28) 72%, #05070E 100%)",
            }}
          />
        </div>

        {/* Left-Edge Oversized 92px Vertical Translucent Michroma Watermark */}
        <div
          aria-hidden="true"
          className="obs-vertical-watermark hidden xl:block fixed start-2 top-1/2 -translate-y-1/2 z-0 uppercase whitespace-nowrap"
        >
          Q8 TECH LABS
        </div>

        <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT COLUMN: Interactive 3D Geometric Network & Core Sculpture + Vertical Spotlight Beam */}
            <div className="lg:col-span-6 relative h-[380px] sm:h-[480px] lg:h-[560px] flex items-center justify-center order-2 lg:order-1">
              <div className="obs-spotlight-beam" aria-hidden="true" />
              <ObsidianCore3D />
            </div>

            {/* RIGHT COLUMN: Pure Brand Authority — Zero Clutter, Zero Buzzwords */}
            <div className="lg:col-span-6 space-y-6 order-1 lg:order-2">
              <div className="obs-hero-stagger">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/40 bg-[#2563EB]/10 px-4 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#93C5FD]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00E5FF]" />
                  {isAr
                    ? "بيت التجارب الرقمية والهندسة · الكويت"
                    : "THE DIGITAL EXPERIENCE HOUSE · KUWAIT"}
                </span>
              </div>

              <h1 className="obs-hero-stagger font-display text-3xl sm:text-5xl lg:text-[3.2rem] leading-[1.15] tracking-[0.03em] uppercase text-white">
                <span className="block">
                  {isAr ? "لا نبني ما هو" : "ORDINARY IS NOT"}
                </span>
                <span className="obs-gradient-text block mt-1">
                  {isAr ? "تقليدي أو عادي." : "WHAT WE BUILD."}
                </span>
              </h1>

              <p className="obs-hero-stagger max-w-xl text-sm sm:text-base leading-relaxed text-white/74">
                {isAr
                  ? "منتجات رقمية مصممة ومهندَسة لتجعل أعمالك استثنائية — نجمع بين الإخراج الفني، الذكاء التجاري، والهندسة البرمجية المتقنة."
                  : "Digital products designed to make businesses extraordinary — uniting creative direction, commercial precision, and systems engineering."}
              </p>

              <div className="obs-hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#showcase"
                  className="obs-btn-primary gap-2.5 px-7 py-3.5 text-sm"
                >
                  <span>{isAr ? "استكشف أعمالنا" : "Explore Our Work"}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <Link
                  href="/builder"
                  className="obs-btn-secondary gap-2 px-6 py-3.5 text-sm"
                >
                  <span>{isAr ? "ابدأ مشروعك" : "Start a Project"}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#00E5FF]" />
                </Link>
              </div>

              {/* Technical Slash-Indexed Discipline Strip */}
              <div className="obs-hero-stagger pt-4 border-t border-white/10 grid grid-cols-3 gap-4">
                {[
                  { idx: "01/", label: isAr ? "إبهار وإخراج" : "CREATIVE DIRECTION" },
                  { idx: "02/", label: isAr ? "هندسة متكاملة" : "SYSTEMS ENGINEERING" },
                  { idx: "03/", label: isAr ? "أثر تجاري حقيقي" : "COMMERCIAL IMPACT" },
                ].map((m) => (
                  <div key={m.idx}>
                    <div className="font-mono-tech text-[11px] font-semibold tracking-[0.18em] text-[#00E5FF]">
                      {m.idx}
                    </div>
                    <div className="font-mono-tech text-[10px] tracking-[0.14em] text-white/62 mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 02. PROVE IT — DON'T TAKE OUR WORD FOR IT. EXPERIENCE OUR WORK.       */}
      {/* ===================================================================== */}
      <section id="showcase" className="obs-scroll-reveal py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00E5FF]">
              01/ {isAr ? "أثبت لي · أنظمة حقيقية تعمل في السوق" : "PROVE IT · LIVE SHIPPED PLATFORMS"}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl uppercase leading-tight text-white">
              {isAr
                ? "لا تكتفِ بكلامنا — جرّب أعمالنا بنفسك."
                : "DON'T TAKE OUR WORD FOR IT. EXPERIENCE OUR WORK."}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/experience"
              className="obs-btn-primary gap-2 px-5 py-2.5 text-xs"
            >
              <span>{isAr ? "جرّب الساندبوكس المترابط" : "Try Connected Live Systems"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/lab"
              className="obs-btn-secondary gap-2 px-5 py-2.5 text-xs"
            >
              <Compass className="h-3.5 w-3.5 text-[#00E5FF]" />
              <span>{isAr ? "مختبر الابتكار" : "Innovation Lab"}</span>
            </Link>
          </div>
        </div>

        <PortfolioNavigator />
      </section>

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 03. THE CHALLENGE ROOM — WHAT WOULD YOU CHANGE ABOUT YOUR BUSINESS?   */}
      {/* ===================================================================== */}
      <ChallengeRoom />

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 04. DESIGN WING — ONE BRIEF, THREE VISIONS                            */}
      {/* ===================================================================== */}
      <DesignVisionsWing />

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 05. BUSINESS X-RAY — 6-LAYER EXPLODED ARCHITECTURE INSPECTOR          */}
      {/* ===================================================================== */}
      <BusinessXRay />

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 06. PRIVATE CONCEPT STUDIO + PRIVATE PROJECT ROOM (AFTER PROOF!)      */}
      {/* ===================================================================== */}
      <section
        id="concept-studio"
        className="obs-scroll-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-20 sm:py-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2.5 max-w-2xl">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00E5FF]">
              05/ {isAr ? "استوديو التصور الخاص وغرفة المشروع" : "PRIVATE CONCEPT STUDIO & PROJECT ROOM"}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl uppercase leading-tight text-white">
              {isAr
                ? "شاهد مشروعك قبل بدء التنفيذ."
                : "SEE YOUR PROJECT BEFORE PRODUCTION BEGINS."}
            </h2>
          </div>

          <Link
            href="/room/alia-restaurant"
            className="obs-btn-secondary gap-2 px-5 py-2.5 text-xs shrink-0"
          >
            <DoorOpen className="h-3.5 w-3.5 text-[#00E5FF]" />
            <span>{isAr ? "افتح نموذج غرفة مشروع خاصة" : "View Sample Private Project Room"}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Expandable Capabilities Accordion (Active Row in Burnt-Terracotta) */}
          <div className="lg:col-span-6 space-y-3">
            {CAPABILITIES.map((cap, idx) => {
              const isOpen = openAccordionIdx === idx;
              return (
                <div
                  key={cap.index}
                  className={`rounded-3xl transition-all duration-300 overflow-hidden ${
                    isOpen ? "obs-card-active" : "obs-glass-card"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenAccordionIdx(idx)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-start cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`font-mono-tech text-xs tracking-[0.18em] ${
                          isOpen ? "text-white/90" : "text-[#00E5FF]"
                        }`}
                      >
                        {cap.index}
                      </span>
                      <span className="font-display text-sm sm:text-base uppercase text-white">
                        {cap.title[locale]}
                      </span>
                    </div>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all ${
                        isOpen
                          ? "bg-white text-[#1E3A8A] shadow-md"
                          : "border border-white/20 bg-white/5 text-white/75"
                      }`}
                    >
                      <ArrowRight
                        className={`h-4 w-4 transition-transform ${
                          isOpen ? "rotate-0" : "-rotate-45"
                        }`}
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 space-y-4">
                      <p className="text-sm text-white/90 leading-relaxed">
                        {cap.summary[locale]}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {cap.tags.map((t) => (
                          <span
                            key={t}
                            className="font-mono-tech rounded-full border border-white/30 bg-black/25 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-white"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* RIGHT: Exclusive Private Concept Studio Launcher Card */}
          <div className="lg:col-span-6 obs-glass-card rounded-3xl p-7 sm:p-9 space-y-6 border border-[#00E5FF]/30">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/40 bg-[#2563EB]/15 px-3.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#93C5FD]">
                {isAr ? "ميزة حصرية · استوديو التصور الخاص" : "EXCLUSIVE CONCEPT STUDIO"}
              </div>
              <h3 className="font-display text-xl sm:text-2xl uppercase text-white leading-snug">
                {isAr
                  ? "كل مشروع استثنائي يبدأ برؤية. أخبرنا برؤيتك."
                  : "EVERY EXTRAORDINARY PROJECT STARTS WITH A VISION. TELL US ABOUT YOURS."}
              </h3>
              <p className="text-sm text-white/70 leading-relaxed">
                {isAr
                  ? "اختر التوجه الإبداعي واكتب فكرة مشروعك لمشاهدة تصور بصري أولي بأبعاد الكمبيوتر والآيباد والموبايل — ثم احفظه في غرفة مشروعك الخاصة لمشاركته مع شركائك."
                  : "Select your creative direction and share your brief to preview an initial concept across PC, iPad, and Phone — then save it straight into your Private Project Room."}
              </p>
            </div>

            {/* 4 Creative Directions */}
            <div className="space-y-2">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#00E5FF]">
                {isAr ? "اختر التوجه الإبداعي" : "CREATIVE DIRECTION"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {STUDIO_DIRECTIONS.map((dir) => {
                  const active = visionDirection === dir.id;
                  return (
                    <button
                      key={dir.id}
                      type="button"
                      onClick={() => setVisionDirection(dir.id)}
                      className={`rounded-2xl border px-3.5 py-2.5 text-start text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "obs-card-active border-[#93C5FD]/65 text-white"
                          : "border-white/12 bg-[#080B16]/75 text-white/75 hover:border-[#00E5FF]/50 hover:text-white"
                      }`}
                    >
                      {isAr ? dir.ar : dir.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleExploreVision();
              }}
              className="space-y-3.5"
            >
              <input
                type="text"
                value={visionPrompt}
                onChange={(e) => setVisionPrompt(e.target.value)}
                placeholder={
                  isAr
                    ? "اوصف مشروعك هنا... (مثال: مطعم فاخر في الصالحية أو منصة حجوزات عيادة)"
                    : "Tell us about your project... (e.g., Flagship dining concept in Salhiya or boutique clinic portal)"
                }
                className="w-full rounded-2xl border border-[#00E5FF]/25 bg-[#05070E]/85 px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#00E5FF]"
              />

              <button
                type="submit"
                className="obs-btn-primary w-full gap-2.5 px-6 py-3.5 text-sm cursor-pointer"
              >
                <span>{isAr ? "استكشف رؤيتي الآن" : "Explore My Vision"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-[11px] text-white/50 text-center">
                {isAr
                  ? "من هنا تبدأ الرؤية — وفريقنا في Q8 Tech يأخذها إلى أبعد من ذلك."
                  : "This is where the imagination begins. Our team takes it further."}
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 07. THE PEOPLE BEHIND THE PRODUCT                                     */}
      {/* ===================================================================== */}
      <PeopleBehindProduct />

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 08. DIRECT STUDIO ACCESS & 3-ZONE OBSIDIAN FOOTER                     */}
      {/* ===================================================================== */}
      <section
        id="contact"
        className="obs-scroll-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-20"
      >
        <div className="obs-glass-card rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#00E5FF]">
              07/ {isAr ? "تواصل مباشر مع فريق Q8 TECH LABS" : "DIRECT STUDIO ACCESS · KUWAIT & UAE"}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl uppercase leading-snug text-white">
              {isAr
                ? "جاهز لنمسك مشروعك بالكامل من الرؤية حتى الإطلاق؟"
                : "READY TO BUILD SOMETHING EXTRAORDINARY TOGETHER?"}
            </h2>
            <p className="text-sm text-white/72 leading-relaxed">
              {isAr
                ? "تحدث مباشرة مع فريق التصميم والهندسة في الكويت لتحديد نطاق مشروعك، الجدول الزمني، والتكلفة الدقيقة بالدينار الكويتي أو الدرهم الإماراتي."
                : "Speak directly with our design and engineering leads in Kuwait to scope architecture, timeline, and transparent KWD / AED investment."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="https://wa.me/96500000000?text=Hello%20Q8%20Tech%20Labs%2C%20I%20would%20like%20to%20schedule%20a%20design%20consultation."
              target="_blank"
              rel="noopener noreferrer"
              className="obs-btn-primary gap-2 px-7 py-3.5 text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{isAr ? "احجز جلسة استشارة عبر واتساب" : "Schedule Consultation"}</span>
            </a>
            <Link
              href="/tools"
              className="obs-btn-secondary gap-2 px-6 py-3.5 text-sm"
            >
              <Mail className="h-4 w-4 text-[#00E5FF]" />
              <span>{isAr ? "فحص الموقع وحاسبة العائد" : "Site Audit & ROI"}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3-ZONE OBSIDIAN FOOTER WITH TOP HORIZON GLOW & SLASH-DELIMITED (/) LINKS */}
      <footer className="relative bg-[#05070E]">
        <div className="obs-horizon-divider" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 md:grid-cols-3 items-center gap-6">
          {/* Zone 1: Brand Monogram */}
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2563EB]/55 bg-[#0F152B] p-1">
              <Image
                src="/brand/q8tech-logo.png"
                alt="Q8 Tech Labs"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </span>
            <div className="font-display text-[11px] leading-tight uppercase">
              <div className="text-white">Q8 TECH</div>
              <div className="text-[#00E5FF]">LABS · KUWAIT</div>
            </div>
          </div>

          {/* Zone 2: Slash-Delimited Navigation Links */}
          <div className="flex flex-wrap items-center justify-start md:justify-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-white/65">
            <Link href="/builder" className="hover:text-[#00E5FF] transition">
              CONCEPT STUDIO
            </Link>
            <span className="text-[#2563EB]">/</span>
            <Link href="/lab" className="hover:text-[#00E5FF] transition">
              LAB
            </Link>
            <span className="text-[#2563EB]">/</span>
            <Link href="/room/alia-restaurant" className="hover:text-[#00E5FF] transition">
              PROJECT ROOM
            </Link>
            <span className="text-[#2563EB]">/</span>
            <Link href="/experience" className="hover:text-[#00E5FF] transition">
              LIVE DEMO
            </Link>
            <span className="text-[#2563EB]">/</span>
            <Link href="/admin" className="hover:text-[#00E5FF] transition">
              PORTAL
            </Link>
          </div>

          {/* Zone 3: Copyright */}
          <div className="md:text-end font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/48">
            © {new Date().getFullYear()} Q8 TECH LABS · ALL RIGHTS RESERVED
          </div>
        </div>
      </footer>
    </div>
  );
}
