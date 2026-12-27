"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { ObsidianCore3D } from "@/components/ObsidianCore3D";
import { PortfolioNavigator } from "@/components/PortfolioNavigator";
import { usePlatform } from "@/lib/platform-store";

gsap.registerPlugin(ScrollTrigger);

const SERVICE_PILLARS = [
  {
    index: "01/",
    titleEn: "SOFTWARE & DIGITAL PRODUCTS",
    titleAr: "البرمجيات والمنتجات الرقمية",
    descEn:
      "Custom web platforms, SaaS architectures, mobile apps, and commercial POS ecosystems engineered for speed.",
    descAr:
      "منصات ويب مخصصة، أنظمة SaaS، تطبيقات موبايل، وأنظمة POS تجارية فائقة السرعة.",
    metaEn: "NEXT.JS · REACT · POS · CLOUD",
    metaAr: "أنظمة سحابية · تطبيقات · POS",
  },
  {
    index: "02/",
    titleEn: "AI & AUTOMATION",
    titleAr: "الذكاء الاصطناعي والأتمتة",
    descEn:
      "Bespoke LLM workflows, intelligent business assistants, CRM pipelines, and automated operational tools.",
    descAr:
      "أنظمة ذكاء اصطناعي مخصصة، مساعدات أعمال ذكية، وأتمتة متكاملة للعمليات.",
    metaEn: "CUSTOM LLMS · AGENTS · WORKFLOWS",
    metaAr: "نماذج ذكية · أتمتة · CRM",
  },
  {
    index: "03/",
    titleEn: "GAMES & INTERACTIVE",
    titleAr: "الألعاب والتجارب التفاعلية",
    descEn:
      "Real-time 3D web spaces, VR entertainment attractions, interactive showrooms, and spatial product twins.",
    descAr:
      "عوالم ثلاثية الأبعاد، تجارب واقع افتراضي، ومعارض تفاعلية متطورة.",
    metaEn: "WEBGL · THREE.JS · VR ARENAS",
    metaAr: "واقع افتراضي · 3D · معارض تفاعلية",
  },
  {
    index: "04/",
    titleEn: "BRAND & EXPERIENCE",
    titleAr: "الهوية البصرية وتجربة المستخدم",
    descEn:
      "Human-crafted art direction, Swiss-grade design systems, bilingual AR/EN interfaces, and conversion UX.",
    descAr:
      "هوية بصرية مبتكرة، أنظمة تصميم احترافية، وتجارب عربية وإنجليزية عالية التحويل.",
    metaEn: "DESIGN SYSTEMS · AR/EN · UX",
    metaAr: "أنظمة تصميم · تجربة مستخدم",
  },
];

const QUICK_IDEAS = [
  {
    en: "Specialty Café POS & Digital Menu",
    ar: "نظام كاشير POS ومنيو لكافيه",
    prompt:
      "Build a luxury specialty coffee roastery POS and digital menu in Kuwait with KWD pricing",
  },
  {
    en: "Luxury Real Estate Platform",
    ar: "منصة عقارات فاخرة",
    prompt:
      "Build a luxury real estate brokerage website in Kuwait & Dubai with interactive map and property catalog",
  },
  {
    en: "SaaS Revenue & Operations App",
    ar: "منصة SaaS لإدارة العمليات",
    prompt:
      "Build a clean B2B SaaS analytics and operations platform with KPIs, charts, and workflow management",
  },
  {
    en: "Exotic Car 3D Showroom",
    ar: "معرض سيارات 3D تفاعلي",
    prompt:
      "Build a luxury automotive showroom website with 3D Porsche 911 GT3 RS inspection and booking flow",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { locale } = usePlatform();
  const isAr = locale === "ar";

  const pageRef = useRef<HTMLDivElement | null>(null);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [openAccordionIdx, setOpenAccordionIdx] = useState(0);
  const [heroPrompt, setHeroPrompt] = useState("");

  // GSAP + ScrollTrigger Motion Choreography (strictly respecting prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Staggered Hero Entrance (y: 26, opacity: 0, duration: 0.85, stagger: 0.09, power3.out)
      gsap.from(".obs-hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      // 2. Scroll-triggered Section Reveals (y: 32, opacity: 0, duration: 0.8, power2.out, start: "top 86%", once: true)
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
    const t1 = window.setTimeout(refresh, 400);
    const t2 = window.setTimeout(refresh, 1200);
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  const handleLaunchConcept = (customPrompt?: string) => {
    const q = (customPrompt ?? heroPrompt).trim();
    if (!q) {
      router.push("/builder");
      return;
    }
    router.push(`/builder?prompt=${encodeURIComponent(q)}`);
  };

  return (
    <div ref={pageRef} className="relative overflow-x-clip">
      {/* ===================================================================== */}
      {/* 1. HERO SECTION — 2-COLUMN SPLIT (LEFT 3D SCULPTURE / RIGHT COPY)     */}
      {/* ===================================================================== */}
      <section className="relative min-h-[calc(100vh-72px)] flex items-center py-12 sm:py-16 lg:py-20 overflow-hidden">
        {/* Ambient Background Video / Atmospheric Grade Layer (35% opacity, mix-blend-screen, vermilion-amber vignette) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <video
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="obs-ambient-video-grade absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0 opacity-45"
            style={{
              background:
                "radial-gradient(50% 55% at 28% 50%, rgba(255, 77, 0, 0.24) 0%, rgba(255, 149, 0, 0.08) 42%, transparent 72%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, #060504 0%, rgba(6,5,4,0.22) 28%, rgba(6,5,4,0.28) 72%, #060504 100%)",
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

            {/* RIGHT COLUMN: Eyebrow Pill, 2-Line Uppercase Michroma Headline, Subtitle & Pill CTAs */}
            <div className="lg:col-span-6 space-y-6 order-1 lg:order-2">
              <div className="obs-hero-stagger">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FF9500]/40 bg-[#FF4D00]/10 px-4 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#F0BC88]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF9500]" />
                  {isAr
                    ? "استوديو تكنولوجيا وإبداع مستقل · الكويت"
                    : "INDEPENDENT TECHNOLOGY & CREATIVE STUDIO · KUWAIT"}
                </span>
              </div>

              <h1 className="obs-hero-stagger font-display text-3xl sm:text-5xl lg:text-[3.35rem] leading-[1.15] tracking-[0.03em] uppercase text-white">
                <span className="block">{isAr ? "نصنع" : "WE MAKE"}</span>
                <span className="obs-gradient-text block mt-1">
                  {isAr ? "الرقمنة بإتقان." : "DIGITAL WORK."}
                </span>
              </h1>

              <p className="obs-hero-stagger max-w-xl text-sm sm:text-base leading-relaxed text-white/72">
                {isAr
                  ? "من الفكرة إلى الأثر الفعلي — نبني حلولاً ذكية، نصمم تجارب استثنائية، ونقود الابتكار الرقمي بأيدي مهندسينا في الكويت."
                  : "From ideas to impact — we build smart solutions, create immersive experiences, and power innovation."}
              </p>

              <div className="obs-hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/builder"
                  className="obs-btn-primary gap-2.5 px-7 py-3.5 text-sm"
                >
                  <span>{isAr ? "ابدأ مشروعك" : "Start a project"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href="#showcase"
                  className="obs-btn-secondary gap-2 px-6 py-3.5 text-sm"
                >
                  <span>{isAr ? "استكشف أعمالنا المختارة" : "Explore selected work"}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#FF9500]" />
                </a>
              </div>

              {/* Technical Slash-Indexed Meta Strip */}
              <div className="obs-hero-stagger pt-4 border-t border-white/10 grid grid-cols-3 gap-4">
                {[
                  { idx: "01/", label: isAr ? "أنظمة ومنصات" : "IDEAS INTO SYSTEMS" },
                  { idx: "02/", label: isAr ? "تصميم وتجربة" : "DESIGN INTO EXPERIENCE" },
                  { idx: "03/", label: isAr ? "تكنولوجيا هادفة" : "TECH WITH PURPOSE" },
                ].map((m) => (
                  <div key={m.idx} className="space-y-1">
                    <div className="font-mono-tech text-[11px] font-semibold tracking-[0.18em] text-[#FF9500]">
                      {m.idx}
                    </div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-white/55 leading-snug">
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
      {/* 2. SERVICES — 3-COL INTERACTIVE CARDS + 2-COL ACCORDION & STUDIO CARD */}
      {/* ===================================================================== */}
      <section
        id="services"
        className="obs-scroll-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-20 sm:py-28 space-y-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-3">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF9500]">
              01/ {isAr ? "قدراتنا الهندسية · Q8 TECH LABS" : "WHAT WE ENGINEER · Q8 TECH LABS"}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl leading-[1.22] uppercase text-white">
              {isAr ? "هندسة بشرية متقنة — " : "HUMAN-CRAFTED ENGINEERING — "}
              <span className="obs-gradient-text">
                {isAr ? "نصنع الذكاء الاصطناعي." : "WE BUILD AI SYSTEMS."}
              </span>
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base leading-relaxed text-white/72">
            {isAr
              ? "كل منصة، تطبيق، أو نظام POS يخرج من أيدي مهندسي Q8 Tech Labs في الكويت مصمم خصيصاً لسرعة الأداء، الهوية الحقيقية، والنمو التجاري."
              : "Every platform, mobile app, and commercial POS built inside Q8 Tech Labs is hand-architected in Kuwait for zero-lag performance, unmistakable brand authority, and real business ROI."}
          </p>
        </div>

        {/* 3-Column Interactive Glass-to-Terracotta Card Grid (Primary 3 Core Pillars) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SERVICE_PILLARS.slice(0, 3).map((pillar, idx) => {
            const isActive = activeCardIdx === idx;
            return (
              <div
                key={pillar.index}
                onMouseEnter={() => setActiveCardIdx(idx)}
                onClick={() => setActiveCardIdx(idx)}
                className={`rounded-3xl p-7 flex flex-col justify-between gap-7 cursor-pointer obs-card-interactive ${
                  isActive ? "obs-card-active" : "obs-glass-card"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono-tech text-[11px] font-semibold tracking-[0.2em] ${
                        isActive ? "text-[#F0BC88]" : "text-[#FF9500]"
                      }`}
                    >
                      {pillar.index}
                    </span>
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/60">
                      {isAr ? pillar.metaAr : pillar.metaEn}
                    </span>
                  </div>
                  <h3 className="font-display text-base uppercase leading-snug text-white">
                    {isAr ? pillar.titleAr : pillar.titleEn}
                  </h3>
                  <p className="text-sm leading-relaxed text-white/75">
                    {isAr ? pillar.descAr : pillar.descEn}
                  </p>
                </div>

                <Link
                  href="/builder"
                  className="inline-flex items-center justify-between border-t border-white/15 pt-4 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-white hover:text-[#F0BC88] transition"
                >
                  <span>{isAr ? "تصوّر مشروعك" : "PREVIEW CONCEPT"}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#060504]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* 2-Column Expandable Accordion (Burnt-Terracotta Active Row) + Glowing Glass Feature Card (AI Visual Concept Launcher) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Expandable Accordion across all 4 Q8 Tech Pillars */}
          <div className="lg:col-span-6 space-y-3">
            {SERVICE_PILLARS.map((item, idx) => {
              const open = openAccordionIdx === idx;
              return (
                <button
                  key={item.index}
                  type="button"
                  onClick={() => setOpenAccordionIdx(idx)}
                  className={`w-full text-start rounded-3xl p-5 sm:p-6 transition-all cursor-pointer ${
                    open ? "obs-card-active" : "obs-glass-card hover:border-[#FF9500]/45"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`font-mono-tech text-[11px] font-semibold tracking-[0.18em] ${
                          open ? "text-[#F0BC88]" : "text-[#FF9500]"
                        }`}
                      >
                        {item.index}
                      </span>
                      <span className="font-display text-xs sm:text-sm uppercase text-white truncate">
                        {isAr ? item.titleAr : item.titleEn}
                      </span>
                    </div>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
                        open
                          ? "bg-white text-[#060504] rotate-45"
                          : "border border-white/20 bg-white/5 text-white"
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  {open && (
                    <div className="mt-3.5 pt-3.5 border-t border-white/20 space-y-2">
                      <p className="text-sm leading-relaxed text-white/90">
                        {isAr ? item.descAr : item.descEn}
                      </p>
                      <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#F0BC88]">
                        {isAr ? item.metaAr : item.metaEn}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Glowing Glass Q8 Tech Visual Concept Studio Card */}
          <div className="lg:col-span-6 obs-glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#FF9500]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isAr
                    ? "استوديو التصور البصري · Q8 TECH"
                    : "Q8 TECH VISUAL CONCEPT STUDIO"}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F0BC88]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#FF9500]" />
                  {isAr ? "لقطات + فيديو عرض آلي" : "SNAPSHOTS + REEL"}
                </span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl uppercase leading-snug text-white">
                {isAr
                  ? "شاهد صورة تقريبية لمشروعك على الكمبيوتر والآيباد والموبايل"
                  : "PREVIEW YOUR CONCEPT ACROSS PC, IPAD & PHONE"}
              </h3>

              <p className="text-sm text-white/72 leading-relaxed">
                {isAr
                  ? "اكتب فكرة مشروعك وسنولّد لك معاينة بصرية تقريبية (لقطات ثابتة وتسجيل عرض آلي) بأبعاد الكمبيوتر والآيباد والموبايل."
                  : "Describe your product idea and generate locked visual snapshots plus an automated screen-record reel across PC, iPad, and Phone dimensions."}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleLaunchConcept();
              }}
              className="space-y-4"
            >
              <input
                type="text"
                value={heroPrompt}
                onChange={(e) => setHeroPrompt(e.target.value)}
                placeholder={
                  isAr
                    ? "اوصف مشروعك هنا... (مثال: متجر إلكتروني فاخر أو نظام كاشير كافيه في الكويت)"
                    : "Describe what you want to build... (e.g., Luxury clinic booking platform in Kuwait, Café POS)"
                }
                className="w-full rounded-2xl border border-[#FF9500]/25 bg-[#060504]/80 px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#FF9500]"
              />

              <div className="flex flex-wrap gap-2">
                {QUICK_IDEAS.map((idea) => (
                  <button
                    key={idea.en}
                    type="button"
                    onClick={() => handleLaunchConcept(idea.prompt)}
                    className="rounded-full border border-white/15 bg-[#0A0701]/80 px-3 py-1.5 text-[11px] text-white/75 hover:border-[#FF9500] hover:bg-[#FF4D00]/15 hover:text-white transition cursor-pointer"
                  >
                    {isAr ? idea.ar : idea.en}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="obs-btn-primary w-full gap-2.5 px-6 py-3.5 text-sm cursor-pointer"
              >
                <span>{isAr ? "توليد المعاينة البصرية" : "Generate Visual Preview"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 3. SELECTED WORK SHOWCASE (Existing Live Portfolio Unchanged!)        */}
      {/* ===================================================================== */}
      <section
        id="showcase"
        className="obs-scroll-reveal py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF9500]">
              02/ {isAr ? "مشاريع حقيقية من تنفيذ فريقنا" : "SELECTED WORK · ENGINEERED IN KUWAIT"}
            </div>
            <h2 className="font-display text-2xl sm:text-4xl uppercase text-white">
              {isAr ? "أنظمة ومنصات تعمل فعلياً في السوق" : "REAL SYSTEMS LIVE IN PRODUCTION"}
            </h2>
          </div>
          <Link
            href="/experience"
            className="obs-btn-secondary gap-2 px-5 py-2.5 text-xs"
          >
            <span>{isAr ? "جرّب مركز التجربة المترابطة" : "Try Connected Live Sandbox"}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#FF9500]" />
          </Link>
        </div>

        <PortfolioNavigator />
      </section>

      {/* HORIZON GLOW DIVIDER */}
      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* ===================================================================== */}
      {/* 4. DIRECT STUDIO CONTACT + 3-ZONE OBSIDIAN FOOTER                     */}
      {/* ===================================================================== */}
      <section
        id="contact"
        className="obs-scroll-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-20"
      >
        <div className="obs-glass-card rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF9500]">
              03/ {isAr ? "تواصل مباشر مع فريق Q8 TECH LABS" : "DIRECT STUDIO ACCESS · KUWAIT & UAE"}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl uppercase leading-snug text-white">
              {isAr
                ? "جاهز لتحويل فكرتك إلى منتج رقمي حقيقي؟"
                : "READY TO ENGINEER YOUR NEXT FLAGSHIP PRODUCT?"}
            </h2>
            <p className="text-sm text-white/72 leading-relaxed">
              {isAr
                ? "تحدث مباشرة مع مهندسينا لمناقشة نطاق مشروعك، الجدول الزمني، والتكلفة الدقيقة بالدينار الكويتي أو الدرهم الإماراتي."
                : "Speak directly with our lead engineers in Kuwait to scope architecture, timeline, and transparent KWD / AED pricing."}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="https://wa.me/96500000000?text=Hello%20Q8%20Tech%20Labs%2C%20I%20would%20like%20to%20start%20a%20digital%20project."
              target="_blank"
              rel="noopener noreferrer"
              className="obs-btn-primary gap-2 px-7 py-3.5 text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{isAr ? "تواصل عبر واتساب" : "WhatsApp Studio"}</span>
            </a>
            <Link
              href="/tools"
              className="obs-btn-secondary gap-2 px-6 py-3.5 text-sm"
            >
              <Mail className="h-4 w-4 text-[#FF9500]" />
              <span>{isAr ? "حاسبة العائد وفحص الموقع" : "Free Audit & ROI"}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3-ZONE OBSIDIAN FOOTER WITH TOP HORIZON GLOW & SLASH-DELIMITED (/) LINKS */}
      <footer className="relative bg-[#060504]">
        <div className="obs-horizon-divider" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 md:grid-cols-3 items-center gap-6">
          {/* Zone 1: Brand Monogram */}
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#FF4D00]/55 bg-[#120A06] p-1">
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
              <div className="text-[#FF9500]">LABS · KUWAIT</div>
            </div>
          </div>

          {/* Zone 2: Slash-Delimited Navigation Links */}
          <div className="flex flex-wrap items-center justify-start md:justify-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-white/65">
            <Link href="/builder" className="hover:text-[#FF9500] transition">
              AI STUDIO
            </Link>
            <span className="text-[#FF4D00]">/</span>
            <Link href="/experience" className="hover:text-[#FF9500] transition">
              LIVE DEMO
            </Link>
            <span className="text-[#FF4D00]">/</span>
            <Link href="/tools" className="hover:text-[#FF9500] transition">
              AUDIT & ROI
            </Link>
            <span className="text-[#FF4D00]">/</span>
            <Link href="/admin" className="hover:text-[#FF9500] transition">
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
