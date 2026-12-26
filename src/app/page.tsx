"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Q8Building3D } from "@/components/Q8Building3D";
import { PortfolioNavigator } from "@/components/PortfolioNavigator";
import { usePlatform } from "@/lib/platform-store";

const SERVICE_PILLARS = [
  {
    num: "01",
    titleEn: "SOFTWARE &\nDIGITAL PRODUCTS",
    titleAr: "البرمجيات\nوالمنتجات الرقمية",
    descEn: "Custom web platforms, SaaS architectures, mobile apps, and commercial POS ecosystems engineered for speed.",
    descAr: "منصات ويب مخصصة، أنظمة SaaS، تطبيقات موبايل، وأنظمة POS تجارية فائقة السرعة.",
  },
  {
    num: "02",
    titleEn: "AI &\nAUTOMATION",
    titleAr: "الذكاء الاصطناعي\nوالأتمتة",
    descEn: "Bespoke LLM workflows, intelligent business assistants, CRM pipelines, and automated operational tools.",
    descAr: "أنظمة ذكاء اصطناعي مخصصة، مساعدات أعمال ذكية، وأتمتة متكاملة للعمليات.",
  },
  {
    num: "03",
    titleEn: "GAMES &\nINTERACTIVE",
    titleAr: "الألعاب والتجارب\nالتفاعلية",
    descEn: "Real-time 3D web spaces, VR entertainment attractions, interactive showrooms, and spatial product twins.",
    descAr: "عوالم ثلاثية الأبعاد، تجارب واقع افتراضي، ومعارض تفاعلية متطورة.",
  },
  {
    num: "04",
    titleEn: "BRAND &\nEXPERIENCE",
    titleAr: "الهوية البصرية\nوتجربة المستخدم",
    descEn: "Human-crafted art direction, Swiss-grade design systems, bilingual AR/EN interfaces, and conversion UX.",
    descAr: "هوية بصرية مبتكرة، أنظمة تصميم احترافية، وتجارب عربية وإنجليزية عالية التحويل.",
  },
];

const QUICK_IDEAS = [
  {
    en: "Specialty Café POS & Digital Menu",
    ar: "نظام كاشير POS ومنيو لكافيه",
    prompt: "Build a luxury specialty coffee roastery POS and digital menu in Kuwait with KWD pricing",
  },
  {
    en: "Luxury Real Estate Platform",
    ar: "منصة عقارات فاخرة",
    prompt: "Build a luxury real estate brokerage website in Kuwait & Dubai with interactive map and property catalog",
  },
  {
    en: "SaaS Revenue & Operations App",
    ar: "منصة SaaS لإدارة العمليات",
    prompt: "Build a clean B2B SaaS analytics and operations platform with KPIs, charts, and workflow management",
  },
  {
    en: "Exotic Car 3D Showroom",
    ar: "معرض سيارات 3D تفاعلي",
    prompt: "Build a luxury automotive showroom website with 3D Porsche 911 GT3 RS inspection and booking flow",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { locale, theme } = usePlatform();
  const isAr = locale === "ar";

  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [heroPrompt, setHeroPrompt] = useState("");

  useEffect(() => {
    const checkViewport = () => {
      setIsMobileViewport(window.innerWidth < 1024);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);

    const onScroll = () => {
      if (window.innerWidth < 1024) {
        setScrollProgress(1);
        return;
      }
      const el = scrollTrackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      const p = Math.max(0, Math.min(1, scrolled / totalScrollable));
      setScrollProgress(p);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", checkViewport);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const revealProgress = isMobileViewport ? 1 : scrollProgress;
  // Content begins smoothly emerging once user scrolls past 8%, reaching full clarity by 72%
  const contentAlpha = isMobileViewport
    ? 1
    : Math.max(0, Math.min(1, (revealProgress - 0.08) / 0.58));
  const contentShiftY = isMobileViewport ? 0 : (1 - contentAlpha) * 34;
  const pillarsAlpha = isMobileViewport
    ? 1
    : Math.max(0, Math.min(1, (revealProgress - 0.28) / 0.52));
  const introCueAlpha = isMobileViewport
    ? 0
    : Math.max(0, 1 - revealProgress * 4.5);

  const handleEnterStudio = () => {
    const el = scrollTrackRef.current;
    if (!el) return;
    const targetY = el.offsetTop + Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const handleLaunchConcept = (customPrompt?: string) => {
    const q = (customPrompt ?? heroPrompt).trim();
    if (!q) {
      router.push("/builder");
      return;
    }
    router.push(`/builder?prompt=${encodeURIComponent(q)}`);
  };

  return (
    <div className="relative">
      {/* ===================================================================== */}
      {/* 1. SCROLL-CHOREOGRAPHED 3D ARCHITECTURAL HERO (Exact Reference Match!) */}
      {/* ===================================================================== */}
      <div
        ref={scrollTrackRef}
        className="relative lg:h-[195vh]"
      >
        <section className="relative lg:sticky lg:top-0 lg:h-screen w-full overflow-hidden flex flex-col justify-between">
          {/* Architectural Background Accent Circle (Matches Dark Mode Reference Subtle Depth) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 end-[18%] h-[520px] w-[520px] rounded-full opacity-50"
            style={{
              background:
                theme === "dark"
                  ? "radial-gradient(circle, rgba(30,58,108,0.34) 0%, transparent 68%)"
                  : "radial-gradient(circle, rgba(115,178,232,0.16) 0%, transparent 68%)",
            }}
          />

          {/* FULL-STAGE REAL-TIME 3D Q8 TECH LABS BUILDING LAYER */}
          <div className="relative h-[380px] sm:h-[460px] lg:absolute lg:inset-0 lg:h-full z-10 pointer-events-none">
            <Q8Building3D theme={theme} progress={revealProgress} />
          </div>

          {/* OPENING 3D INTRO PROMPT (Visible ONLY at scroll = 0 on Desktop before scrolling!) */}
          {!isMobileViewport && introCueAlpha > 0.02 && (
            <div
              style={{ opacity: introCueAlpha }}
              className="pointer-events-auto absolute inset-x-0 bottom-14 z-30 flex flex-col items-center gap-3 text-center transition-opacity"
            >
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[var(--fg-muted)]">
                29.3759° N · 47.9774° E · Q8 TECH LABS · KUWAIT
              </div>
              <button
                type="button"
                onClick={handleEnterStudio}
                className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/90 px-5 py-2.5 text-xs font-semibold text-[var(--fg-primary)] shadow-lg hover:border-[var(--accent-coral)] transition cursor-pointer"
              >
                <span>{isAr ? "مرّر للدخول إلى استوديو Q8 Tech Labs" : "Scroll to reveal Q8 Tech Labs"}</span>
                <ArrowDown className="h-3.5 w-3.5 text-[var(--accent-coral)] animate-bounce" />
              </button>
            </div>
          )}

          {/* REVEALED EDITORIAL HERO CONTENT (Appears smoothly as user scrolls!) */}
          <div className="relative z-20 flex-1 flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-6 lg:pt-10 pb-6 pointer-events-none">
            {/* Top Architectural Eyebrow Line + Crosshair */}
            <div
              style={{
                opacity: contentAlpha,
                transform: `translate3d(0, ${contentShiftY * 0.5}px, 0)`,
              }}
              className="flex items-center gap-4 max-w-xl"
            >
              <span className="font-mono-tech text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--fg-secondary)]">
                {isAr
                  ? "استوديو تكنولوجيا وإبداع مستقل · الكويت"
                  : "INDEPENDENT TECHNOLOGY & CREATIVE STUDIO · KUWAIT"}
              </span>
              <span className="hidden sm:block h-px flex-1 bg-[var(--border-strong)]" />
            </div>

            {/* Center-Left Iconic Stacked Display Headline + CTAs */}
            <div
              style={{
                opacity: contentAlpha,
                transform: `translate3d(0, ${contentShiftY}px, 0)`,
              }}
              className="my-auto max-w-[560px] space-y-5 pt-4 lg:pt-0 pointer-events-auto"
            >
              <div className="hidden lg:block font-mono-tech text-sm text-[var(--fg-muted)] select-none -mb-2">
                +
              </div>

              <h1 className="text-[3.2rem] sm:text-[4.6rem] lg:text-[5.5rem] font-black leading-[0.9] tracking-[-0.045em] uppercase">
                <span className="block whitespace-nowrap text-[var(--fg-heading)]">
                  {isAr ? "نصنع" : "WE MAKE"}
                </span>
                <span className="block whitespace-nowrap italic text-[#F46B84] tracking-[-0.03em]">
                  {isAr ? "الرقمنة" : "DIGITAL"}
                </span>
                <span className="block whitespace-nowrap text-[var(--fg-heading)]">
                  {isAr ? "بإتقان." : "WORK."}
                </span>
              </h1>

              <p className="max-w-[440px] text-sm sm:text-base leading-relaxed text-[var(--fg-secondary)]">
                {isAr
                  ? "من الفكرة إلى الأثر الفعلي — نبني حلولاً ذكية، نصمم تجارب استثنائية، ونقود الابتكار الرقمي بأيدي مهندسينا في الكويت."
                  : "From ideas to impact — we build smart solutions, create immersive experiences, and power innovation."}
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <Link
                  href="/builder"
                  className="q8-cta-primary inline-flex items-center gap-3 rounded-[4px] px-6 py-3.5 text-sm tracking-tight"
                >
                  <span>{isAr ? "ابدأ مشروعك" : "Start a project"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href="#showcase"
                  className="inline-flex items-center gap-2 border-b border-[var(--fg-primary)]/50 pb-1 text-sm font-medium text-[var(--fg-primary)] hover:border-[var(--accent-coral)] hover:text-[var(--accent-coral)] transition"
                >
                  <span>{isAr ? "استكشف أعمالنا المختارة" : "Explore selected work"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Bottom 4 Numbered Pillars Strip (01 · 02 · 03 · 04 — Exact Reference Layout!) */}
            <div
              style={{
                opacity: pillarsAlpha,
                transform: `translate3d(0, ${(1 - pillarsAlpha) * 20}px, 0)`,
              }}
              className="pointer-events-auto mt-8 lg:mt-0 border-t border-[var(--border-hairline)] pt-5"
            >
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0">
                {SERVICE_PILLARS.map((item, idx) => (
                  <a
                    key={item.num}
                    href="#services"
                    className={`group flex items-center gap-3.5 py-1 ${
                      idx > 0 ? "lg:border-s lg:border-[var(--border-hairline)] lg:ps-6" : ""
                    }`}
                  >
                    <span
                      className="text-3xl sm:text-4xl font-black tracking-tighter leading-none"
                      style={{
                        color: theme === "dark" ? "#5DB4F5" : "#3B5288",
                      }}
                    >
                      {item.num}
                    </span>
                    <span className="whitespace-pre-line text-[11px] sm:text-xs font-semibold leading-snug tracking-wide text-[var(--fg-secondary)] group-hover:text-[var(--fg-primary)] transition">
                      {isAr ? item.titleAr : item.titleEn}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* SIGNATURE ARCHITECTURAL BOTTOM TICKER BAR (Exact Diagonal Hatch + Coral Wedge!) */}
          <div
            style={{ opacity: Math.max(0.35, pillarsAlpha) }}
            className="relative z-20 flex h-11 w-full items-center justify-between bg-[var(--bg-ticker)] text-white border-t border-white/10 overflow-hidden shrink-0"
          >
            <div className="flex items-center gap-5 ps-4 sm:ps-8 min-w-0">
              <div className="q8-hatch hidden sm:block h-4 w-12 shrink-0" aria-hidden="true" />
              <div className="font-mono-tech text-[10px] sm:text-[11px] font-medium tracking-[0.2em] uppercase text-white/85 truncate">
                {isAr
                  ? "أفكار إلى أنظمة  /  تصميم إلى تجربة  /  تكنولوجيا بهدف واضح"
                  : "IDEAS INTO SYSTEMS   /   DESIGN INTO EXPERIENCE   /   TECHNOLOGY WITH PURPOSE"}
              </div>
            </div>
            <div className="flex items-center h-full shrink-0">
              <span className="hidden md:inline-block px-5 font-mono-tech text-sm text-[#F46B84]">
                +
              </span>
              <div className="q8-coral-wedge h-full w-20 sm:w-32 bg-[#F46B84]" aria-hidden="true" />
            </div>
          </div>
        </section>
      </div>

      {/* ===================================================================== */}
      {/* 2. CAPABILITIES & Q8 TECH AI CONCEPT STUDIO LAUNCHER                  */}
      {/* ===================================================================== */}
      <section
        id="services"
        className="mx-auto max-w-7xl px-6 sm:px-10 py-20 sm:py-28 space-y-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[var(--border-hairline)] pb-10">
          <div className="lg:col-span-7 space-y-3">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#F46B84] font-semibold">
              {isAr ? "قدراتنا الهندسية · Q8 TECH LABS" : "WHAT WE ENGINEER · Q8 TECH LABS"}
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--fg-heading)] leading-[1.06]">
              {isAr
                ? "هندسة بشرية متقنة — نصنع الذكاء الاصطناعي ولا نكتفي به."
                : "Human-crafted engineering — we build AI, we don't look like it."}
            </h2>
          </div>
          <div className="lg:col-span-5 text-sm sm:text-base text-[var(--fg-secondary)] leading-relaxed">
            {isAr
              ? "كل منصة، تطبيق، أو نظام POS يخرج من أيدي مهندسي Q8 Tech Labs في الكويت مصمم خصيصاً لسرعة الأداء، الهوية الحقيقية، والنمو التجاري."
              : "Every platform, mobile app, and commercial POS built inside Q8 Tech Labs is hand-architected in Kuwait for zero-lag performance, unmistakable brand authority, and real business ROI."}
          </div>
        </div>

        {/* 4 Architectural Service Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICE_PILLARS.map((pillar) => (
            <div
              key={pillar.num}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-6 hover:border-[var(--accent-coral)]/60 transition"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span
                    className="font-display text-2xl font-extrabold"
                    style={{ color: theme === "dark" ? "#5DB4F5" : "#3B5288" }}
                  >
                    {pillar.num}
                  </span>
                  <span className="h-1.5 w-6 bg-[#F46B84]" />
                </div>
                <h3 className="font-display text-base font-bold uppercase tracking-wide text-[var(--fg-primary)] whitespace-pre-line">
                  {isAr ? pillar.titleAr : pillar.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--fg-secondary)] leading-relaxed">
                  {isAr ? pillar.descAr : pillar.descEn}
                </p>
              </div>
              <Link
                href="/builder"
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-primary)] hover:text-[#F46B84] transition"
              >
                <span>{isAr ? "تصوّر مشروعك" : "Preview Concept"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>

        {/* Visual Concept Studio Prompt Box (Launches Non-Interactive PC/iPad/Phone Snapshots & Reel!) */}
        <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F46B84]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {isAr
                    ? "استوديو التصور البصري من Q8 TECH LABS"
                    : "Q8 TECH LABS VISUAL CONCEPT STUDIO"}
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--fg-heading)]">
                {isAr
                  ? "شاهد صورة تقريبية لمشروعك على الكمبيوتر والآيباد والموبايل خلال ثوانٍ"
                  : "Preview your project across PC, iPad & Phone before writing a single contract."}
              </h3>
            </div>
            <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[var(--fg-muted)]">
              <CheckCircle2 className="h-4 w-4 text-[#5DB4F5]" />
              <span>{isAr ? "لقطات + فيديو عرض آلي" : "Snapshots + Screen-Record Reel"}</span>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLaunchConcept();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={heroPrompt}
              onChange={(e) => setHeroPrompt(e.target.value)}
              placeholder={
                isAr
                  ? "اوصف مشروعك هنا... (مثال: متجر إلكتروني فاخر أو نظام كاشير كافيه في الكويت)"
                  : "Describe what you want to build... (e.g., Luxury clinic booking platform in Kuwait, Café POS, Real estate app)"
              }
              className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-void)] px-4 py-3.5 text-sm text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] focus:outline-none focus:border-[#F46B84]"
            />
            <button
              type="submit"
              className="q8-cta-primary inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm cursor-pointer shrink-0"
            >
              <span>{isAr ? "توليد المعاينة البصرية" : "Generate Visual Preview"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {QUICK_IDEAS.map((idea) => (
              <button
                key={idea.en}
                type="button"
                onClick={() => handleLaunchConcept(idea.prompt)}
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-void)] px-3 py-1.5 text-xs font-medium text-[var(--fg-secondary)] hover:border-[#F46B84] hover:text-[var(--fg-primary)] transition cursor-pointer"
              >
                {isAr ? idea.ar : idea.en}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. SELECTED WORK DELIVERED BY OUR TEAM                                */}
      {/* ===================================================================== */}
      <section
        id="showcase"
        className="border-t border-[var(--border-hairline)] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 sm:px-10 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#5DB4F5] font-semibold">
              {isAr ? "مشاريع حقيقية من تنفيذ فريقنا" : "SELECTED WORK · ENGINEERED IN KUWAIT"}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--fg-heading)]">
              {isAr ? "أنظمة ومنصات تعمل فعلياً في السوق" : "Real Systems Operating Live in Production"}
            </h2>
          </div>
          <Link
            href="/experience"
            className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold text-[var(--fg-primary)] hover:text-[#F46B84] transition"
          >
            <span>{isAr ? "جرّب مركز التجربة المترابطة" : "Try Connected Live Sandbox"}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <PortfolioNavigator />
      </section>

      {/* ===================================================================== */}
      {/* 4. DIRECT KUWAIT STUDIO CONTACT & FOOTER                              */}
      {/* ===================================================================== */}
      <section
        id="contact"
        className="mx-auto max-w-7xl px-6 sm:px-10 py-20"
      >
        <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#F46B84] font-semibold">
              {isAr ? "تواصل مباشر مع فريق Q8 TECH LABS" : "DIRECT STUDIO ACCESS · KUWAIT & UAE"}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--fg-heading)]">
              {isAr
                ? "جاهز لتحويل فكرتك إلى منتج رقمي حقيقي؟"
                : "Ready to engineer your next flagship digital product?"}
            </h2>
            <p className="text-sm text-[var(--fg-secondary)] leading-relaxed">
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
              className="q8-cta-primary inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{isAr ? "تواصل عبر واتساب" : "WhatsApp Studio"}</span>
            </a>
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-void)] px-5 py-3.5 text-sm font-semibold text-[var(--fg-primary)] hover:border-[#F46B84] transition"
            >
              <Mail className="h-4 w-4" />
              <span>{isAr ? "حاسبة العائد وفحص الموقع" : "Free Audit & ROI"}</span>
            </Link>
          </div>
        </div>

        <footer className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--fg-muted)]">
          <div className="font-mono-tech">
            © {new Date().getFullYear()} Q8 TECH LABS · KUWAIT · INDEPENDENT TECHNOLOGY & CREATIVE STUDIO
          </div>
          <div className="flex items-center gap-5">
            <Link href="/builder" className="hover:text-[var(--fg-primary)] transition">
              AI Concept Studio
            </Link>
            <Link href="/experience" className="hover:text-[var(--fg-primary)] transition">
              Live Sandbox
            </Link>
            <Link href="/tools" className="hover:text-[var(--fg-primary)] transition">
              Audit & ROI
            </Link>
          </div>
        </footer>
      </section>
    </div>
  );
}
