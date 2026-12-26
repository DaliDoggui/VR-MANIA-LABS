"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Layers,
  Loader2,
  Lock,
  Monitor,
  Palette,
  Presentation,
  Rocket,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import type { AiSiteBuildResponse } from "@/lib/ai-site-builder";
import { formatMoney } from "@/lib/pricing-engine";
import {
  exportUiDeckAsPdf,
  prepareSlidePreviewHtml,
} from "@/lib/ui-deck-pdf";
import type { Currency } from "@/types/platform";

interface UiDeckSliderModalProps {
  build: AiSiteBuildResponse;
  currency: Currency;
  isAr: boolean;
  onClose: () => void;
  onRequestProduction?: () => void;
}

const SLIDE_META = [
  { id: "cover", num: "01", en: "Cover", ar: "الغلاف", icon: Presentation },
  { id: "desktop-hero", num: "02", en: "Desktop Hero", ar: "واجهة الكمبيوتر", icon: Monitor },
  { id: "showcase", num: "03", en: "Modules & Flow", ar: "الأقسام والوظائف", icon: Layers },
  { id: "mobile", num: "04", en: "Mobile UX", ar: "تجربة الموبايل", icon: Smartphone },
  { id: "design-system", num: "05", en: "Design System", ar: "نظام التصميم", icon: Palette },
  { id: "proposal", num: "06", en: "Roadmap & Price", ar: "الخطة والتكلفة", icon: Rocket },
] as const;

/**
 * Scales a fixed logical viewport (e.g. 1440x900 desktop or 390x844 mobile) cleanly
 * into any responsive container width using ResizeObserver so slides never clip or lag.
 */
function ScaledIframePreview({
  srcDoc,
  logicalWidth,
  logicalHeight,
  title,
  fitMode = "fill-width",
}: {
  srcDoc: string;
  logicalWidth: number;
  logicalHeight: number;
  title: string;
  fitMode?: "fill-width" | "contain";
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setScale(
          fitMode === "fill-width"
            ? rect.width / logicalWidth
            : Math.min(rect.width / logicalWidth, rect.height / logicalHeight)
        );
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [logicalWidth, logicalHeight, fitMode]);

  return (
    <div ref={wrapRef} className="relative w-full h-full overflow-hidden bg-[#05070D]">
      <iframe
        title={title}
        sandbox="allow-scripts allow-same-origin"
        srcDoc={srcDoc}
        style={{
          width: `${logicalWidth}px`,
          height: `${logicalHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
        className="absolute top-0 left-0 border-0 pointer-events-none"
      />
    </div>
  );
}

export function UiDeckSliderModal({
  build,
  currency,
  isAr,
  onClose,
  onRequestProduction,
}: UiDeckSliderModalProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const { spec, figmaConception, pricingKwd, pricingAed } = build;
  const activePricing = currency === "AED" ? pricingAed : pricingKwd;
  const altPricing = currency === "AED" ? pricingKwd : pricingAed;
  const primary = spec.primaryColor || "#00E5FF";
  const secondary = spec.secondaryColor || "#751FFF";
  const totalWeeks = Math.max(2, activePricing.estimatedWeeks || 4);
  const p1 = Math.max(1, Math.round(totalWeeks * 0.2));
  const p2 = Math.max(1, Math.round(totalWeeks * 0.3));
  const p3 = Math.max(1, Math.round(totalWeeks * 0.35));
  const p4 = Math.max(1, totalWeeks - p1 - p2 - p3);

  const desktopHeroDoc = useMemo(
    () => prepareSlidePreviewHtml(build.previewHtml, 0),
    [build.previewHtml]
  );
  const desktopMidDoc = useMemo(
    () => prepareSlidePreviewHtml(build.previewHtml, 720),
    [build.previewHtml]
  );
  const mobileDoc = desktopHeroDoc;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setSlideIdx((i) => Math.min(SLIDE_META.length - 1, i + 1));
      if (e.key === "ArrowLeft") setSlideIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleExportPdf() {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await exportUiDeckAsPdf({ build, currency, isAr });
    } finally {
      setIsExporting(false);
    }
  }

  const currentMeta = SLIDE_META[slideIdx];
  const slug = spec.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "project";

  return (
    <div
      className="fixed inset-0 z-[120] flex flex-col bg-[#04060C]/95 backdrop-blur-xl text-white"
      role="dialog"
      aria-modal="true"
      aria-label="UI Design Pitch Deck Slider"
    >
      {/* Top Presentation Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0A0D17]/90 px-4 sm:px-6 py-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{
              background: `linear-gradient(135deg, ${primary}, ${secondary})`,
            }}
          >
            <Presentation className="w-4 h-4 text-slate-950" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold truncate">
                {spec.brandName} · {isAr ? "عرض تصميم UI" : "UI Design Pitch Deck"}
              </span>
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#00E5FF]">
                v{spec.version}
              </span>
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              SLIDE {currentMeta.num} / 0{SLIDE_META.length} · 16:9 WIDESCREEN · {spec.sessionId}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[10px] text-emerald-300">
            <Lock className="w-3 h-3" />
            {isAr ? "عرض مرئي فقط · بدون كود" : "VISUAL DECK · ZERO CODE"}
          </span>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00E5FF] via-[#3B82F6] to-[#751FFF] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-[#00E5FF]/20 hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{isAr ? "جاري تجهيز PDF..." : "Preparing 16:9 PDF..."}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{isAr ? "تحميل PDF (سلايدر 16:9)" : "Export PDF Slides (16:9)"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/15 bg-white/[0.05] text-slate-300 hover:text-white hover:border-white/30 transition cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 16:9 Presentation Stage */}
      <div className="flex-1 relative flex items-center justify-center px-3 sm:px-12 py-4 overflow-hidden">
        {/* Prev Slide Button */}
        <button
          type="button"
          onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
          disabled={slideIdx === 0}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-3 lg:left-6 z-20 w-10 h-10 rounded-full border border-white/15 bg-black/60 backdrop-blur-md items-center justify-center text-white hover:border-[#00E5FF]/60 disabled:opacity-25 transition cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Next Slide Button */}
        <button
          type="button"
          onClick={() => setSlideIdx((i) => Math.min(SLIDE_META.length - 1, i + 1))}
          disabled={slideIdx === SLIDE_META.length - 1}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-3 lg:right-6 z-20 w-10 h-10 rounded-full border border-white/15 bg-black/60 backdrop-blur-md items-center justify-center text-white hover:border-[#00E5FF]/60 disabled:opacity-25 transition cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* 16:9 Widescreen Slide Canvas */}
        <div
          className="w-full max-w-[1120px] aspect-video rounded-2xl border border-white/15 shadow-2xl overflow-hidden flex flex-col justify-between p-5 sm:p-8 lg:p-10 relative"
          style={{
            background: `radial-gradient(circle at 12% 14%, ${primary}24, transparent 42%), radial-gradient(circle at 88% 82%, ${secondary}28, transparent 45%), #070A12`,
          }}
        >
          {/* Slide Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5 shrink-0">
            <div className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.14em] uppercase text-white">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${primary}, ${secondary})`,
                  boxShadow: `0 0 12px ${primary}`,
                }}
              />
              <span>VR MANIA LABS · {spec.brandName}</span>
            </div>
            <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">
              {currentMeta.num} · {isAr ? currentMeta.ar : currentMeta.en}
            </span>
          </div>

          {/* SLIDE CONTENT */}
          <div className="flex-1 min-h-0 py-3 sm:py-4 flex flex-col justify-center overflow-hidden">
            {/* SLIDE 0: COVER */}
            {slideIdx === 0 && (
              <div className="flex flex-col justify-center h-full max-w-4xl gap-3 sm:gap-4">
                <span
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] sm:text-[11px] font-semibold"
                  style={{
                    borderColor: `${primary}60`,
                    backgroundColor: `${primary}1A`,
                  }}
                >
                  <Sparkles className="w-3 h-3" style={{ color: primary }} />
                  {isAr ? "عرض تصميم واجهة المستخدم التفاعلي" : "BESPOKE INTERACTIVE UI/UX PITCH DECK"}
                </span>

                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.06] text-white">
                  {spec.brandName}
                  <span
                    className="block mt-1 font-serif italic font-normal"
                    style={{ color: primary }}
                  >
                    {spec.heroHeadline}
                  </span>
                </h2>

                <p className="text-xs sm:text-base text-slate-300 max-w-2xl leading-relaxed line-clamp-3">
                  {spec.heroSubheadline}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-2">
                  {[
                    { k: isAr ? "السوق" : "MARKET", v: spec.city },
                    { k: isAr ? "الهوية" : "SYSTEM", v: `${spec.theme.toUpperCase()} · ${spec.language.toUpperCase()}` },
                    { k: isAr ? "المدة" : "DELIVERY", v: `${totalWeeks} ${isAr ? "أسابيع" : "Weeks"}` },
                    { k: isAr ? "التقدير" : "ESTIMATE", v: formatMoney(activePricing.totalSetup, currency) },
                  ].map((item) => (
                    <div
                      key={item.k}
                      className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
                    >
                      <div className="font-mono text-[9px] text-slate-400 tracking-wider">
                        {item.k}
                      </div>
                      <div className="text-sm sm:text-base font-bold text-white mt-0.5 truncate">
                        {item.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 1: DESKTOP HERO */}
            {slideIdx === 1 && (
              <div className="flex flex-col h-full gap-2.5">
                <div className="flex items-end justify-between gap-2 shrink-0">
                  <div>
                    <h3 className="text-lg sm:text-2xl font-extrabold text-white">
                      {isAr ? "الواجهة الرئيسية لسطح المكتب" : "Desktop Flagship Experience"}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-400">
                      {isAr
                        ? "لقطة حية من التصميم التفاعلي بدقة 1440×900"
                        : "Live scaled render of the generated 1440×900 desktop interface."}
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                    1440 × 900 · 60 FPS
                  </span>
                </div>

                <div className="flex-1 min-h-0 rounded-xl border border-white/15 bg-[#0B0F1A] overflow-hidden flex flex-col shadow-2xl">
                  <div className="h-7 bg-[#101626] border-b border-white/10 px-3 flex items-center justify-between font-mono text-[9.5px] text-slate-400 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500/80" />
                      <span className="w-2 h-2 rounded-full bg-amber-400/80" />
                      <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="truncate">preview.vrmania.labs/{slug}/v{spec.version}</span>
                    <span>DESKTOP</span>
                  </div>
                  <div className="flex-1 min-h-0">
                    <ScaledIframePreview
                      srcDoc={desktopHeroDoc}
                      logicalWidth={1440}
                      logicalHeight={900}
                      title="Desktop Hero Slide"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 2: SHOWCASE & MODULES */}
            {slideIdx === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-full min-h-0">
                <div className="md:col-span-7 flex flex-col min-h-0 rounded-xl border border-white/15 bg-[#0B0F1A] overflow-hidden">
                  <div className="h-7 bg-[#101626] border-b border-white/10 px-3 flex items-center justify-between font-mono text-[9.5px] text-slate-400 shrink-0">
                    <span>INTERACTIVE CONTENT VIEW</span>
                    <span>SCROLL SECTION</span>
                  </div>
                  <div className="flex-1 min-h-0">
                    <ScaledIframePreview
                      srcDoc={desktopMidDoc}
                      logicalWidth={1440}
                      logicalHeight={900}
                      title="Showcase Scroll Slide"
                    />
                  </div>
                </div>

                <div className="md:col-span-5 rounded-xl border border-white/10 bg-white/[0.03] p-4 flex flex-col gap-3 overflow-y-auto">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-2">
                      {isAr ? "الأقسام المعمارية" : "ARCHITECTED SECTIONS"}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(spec.sections || []).slice(0, 8).map((sec) => (
                        <span
                          key={sec}
                          className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-200 capitalize"
                        >
                          {sec}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {isAr ? "الوحدات التفاعلية" : "ENGINEERED MODULES"}
                    </div>
                    {(build.fileSteps || []).slice(0, 5).map((step, i) => (
                      <div
                        key={`${step.path}-${i}`}
                        className="flex items-start gap-2 rounded-lg border border-white/10 bg-black/30 px-2.5 py-2"
                      >
                        <CheckCircle2
                          className="w-3.5 h-3.5 mt-0.5 shrink-0"
                          style={{ color: primary }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {step.summary}
                          </div>
                          <div className="font-mono text-[9.5px] text-slate-400 truncate">
                            {step.path}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 3: MOBILE RESPONSIVE */}
            {slideIdx === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center h-full min-h-0">
                <div className="md:col-span-5 h-full flex items-center justify-center min-h-0">
                  <div className="h-full max-h-[430px] aspect-[390/844] rounded-[28px] border-[5px] border-slate-700 bg-black overflow-hidden shadow-2xl">
                    <ScaledIframePreview
                      srcDoc={mobileDoc}
                      logicalWidth={390}
                      logicalHeight={844}
                      title="Mobile Responsive Slide"
                      fitMode="contain"
                    />
                  </div>
                </div>

                <div className="md:col-span-7 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 space-y-4">
                  <span
                    className="inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      borderColor: `${primary}55`,
                      backgroundColor: `${primary}18`,
                    }}
                  >
                    390 × 844 · MOBILE-FIRST ARCHITECTURE
                  </span>
                  <h3 className="text-xl sm:text-3xl font-extrabold leading-tight">
                    {isAr
                      ? "تجربة موبايل سلسة 100% ومصممة للسرعة"
                      : "Native-Feel Mobile UX Built for 60 FPS Touch"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {isAr
                      ? "كل شاشة وقائمة وزر متجاوب بالكامل مع أجهزة iOS و Android مع دعم تام للغة العربية RTL والإنجليزية LTR وبوابات الدفع الخليجية."
                      : "Every grid, drawer, and checkout interaction adapts fluidly across iOS & Android with native Arabic RTL + English LTR parity."}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { k: "GRID SYSTEM", v: figmaConception.gridSystem },
                      { k: "PERFORMANCE", v: "< 0.6s · Zero Lag" },
                      { k: "LANGUAGES", v: "Arabic RTL + English LTR" },
                      { k: "PAYMENTS", v: "KNET · Apple Pay · Visa" },
                    ].map((b) => (
                      <div
                        key={b.k}
                        className="rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                      >
                        <div className="font-mono text-[9px] text-slate-400">{b.k}</div>
                        <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                          {b.v}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 4: DESIGN SYSTEM */}
            {slideIdx === 4 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-full min-h-0">
                <div className="md:col-span-6 rounded-xl border border-white/10 bg-white/[0.03] p-4 flex flex-col gap-3 overflow-y-auto">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {isAr ? "لوحة الألوان الرسمية" : "BRAND COLOR TOKENS"}
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {figmaConception.colorTokens.slice(0, 6).map((c) => (
                      <div
                        key={c.name}
                        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/35 p-2.5"
                      >
                        <div
                          className="w-9 h-9 rounded-lg border border-white/20 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{c.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{c.role}</div>
                          <div className="font-mono text-[10px]" style={{ color: primary }}>
                            {c.hex}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-6 rounded-xl border border-white/10 bg-white/[0.03] p-4 flex flex-col gap-2 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {isAr ? "سلم الخطوط" : "TYPOGRAPHY SCALE"}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {figmaConception.radiusToken}
                    </span>
                  </div>
                  <div className="divide-y divide-white/10">
                    {figmaConception.typographyScale.slice(0, 5).map((t) => (
                      <div
                        key={t.style}
                        className="py-2.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-white">{t.style}</div>
                          <div className="text-[11px] text-slate-400">{t.font}</div>
                        </div>
                        <div className="font-mono text-[11px]" style={{ color: primary }}>
                          {t.size} · {t.weight}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 5: ROADMAP & COMMERCIAL PROPOSAL */}
            {slideIdx === 5 && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-full min-h-0">
                <div className="md:col-span-7 grid grid-cols-2 gap-2.5 content-center">
                  {[
                    {
                      tag: `PHASE 01 · W1–W${p1}`,
                      title: isAr ? "التصميم والمعمارية" : "Architecture & Figma UI",
                      desc: isAr
                        ? "اعتماد الشاشات النهائية وقاعدة البيانات ورحلة المستخدم."
                        : "Finalize Figma master screens, user journeys, and database schema.",
                    },
                    {
                      tag: `PHASE 02 · W${p1 + 1}–W${p1 + p2}`,
                      title: isAr ? "الواجهات التفاعلية" : "Frontend Engineering",
                      desc: isAr
                        ? "تطوير Next.js بسرعة 60 FPS للموبايل والكمبيوتر."
                        : "Build 60 FPS responsive Next.js interfaces with bilingual AR/EN.",
                    },
                    {
                      tag: `PHASE 03 · W${p1 + p2 + 1}–W${p1 + p2 + p3}`,
                      title: isAr ? "الأنظمة والدفع" : "Backend, Admin & KNET",
                      desc: isAr
                        ? "ربط لوحة الإدارة والدفع الإلكتروني والأتمتة."
                        : "Connect PostgreSQL, Admin CRM, KNET/Apple Pay, and WhatsApp flows.",
                    },
                    {
                      tag: `PHASE 04 · W${p1 + p2 + p3 + 1}–W${p1 + p2 + p3 + p4}`,
                      title: isAr ? "الاختبار والإطلاق" : "QA & Cloud Launch",
                      desc: isAr
                        ? "اختبارات الأمان والأداء والتدريب والإطلاق الرسمي."
                        : "End-to-end QA, security audit, handover, and live domain launch.",
                    },
                  ].map((ph) => (
                    <div
                      key={ph.tag}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                    >
                      <div className="font-mono text-[10px] font-bold" style={{ color: primary }}>
                        {ph.tag}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white mt-1">{ph.title}</div>
                      <div className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        {ph.desc}
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  className="md:col-span-5 rounded-2xl border p-4 sm:p-5 flex flex-col justify-between"
                  style={{
                    borderColor: `${primary}55`,
                    background: `linear-gradient(155deg, ${primary}14, ${secondary}1A 65%, rgba(10,14,26,0.92))`,
                  }}
                >
                  <div>
                    <div className="font-mono text-[10px] text-slate-300 uppercase tracking-wider">
                      {isAr ? "التكلفة التقديرية للتنفيذ الكامل" : "ESTIMATED ONE-TIME BUILD"}
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                      {formatMoney(activePricing.totalSetup, currency)}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400 mb-3">
                      ≈ {formatMoney(altPricing.totalSetup, altPricing.currency)}
                    </div>

                    <div className="space-y-1.5 text-xs border-t border-white/10 pt-2.5">
                      <div className="flex justify-between text-slate-300">
                        <span>{isAr ? "التأسيس والواجهة" : "Core UI & Platform"}</span>
                        <strong>{formatMoney(activePricing.setupBase, currency)}</strong>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>{isAr ? "المميزات والتكاملات" : "Selected Modules"}</span>
                        <strong>{formatMoney(activePricing.featuresSetup, currency)}</strong>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>{isAr ? "الاستضافة والصيانة" : "Cloud Care (Monthly)"}</span>
                        <strong>{formatMoney(activePricing.totalMonthly, currency)}/mo</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 mt-3">
                    {onRequestProduction && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onRequestProduction();
                        }}
                        className="w-full rounded-xl bg-white text-slate-950 font-bold text-xs py-2.5 hover:bg-slate-200 transition cursor-pointer"
                      >
                        {isAr ? "اعتماد التصميم وطلب العرض الرسمي" : "Approve Design & Request Official Quote"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleExportPdf}
                      disabled={isExporting}
                      className="w-full rounded-xl border border-white/20 bg-black/40 text-white font-semibold text-xs py-2 hover:border-[#00E5FF]/60 transition cursor-pointer"
                    >
                      {isAr ? "تحميل العرض الكامل PDF (6 شرائح)" : "Download Full 6-Slide PDF Deck"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Slide Footer */}
          <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[9.5px] text-slate-500 shrink-0">
            <span>VR MANIA LABS · CONFIDENTIAL UI PROPOSAL · INSPECT ONLY</span>
            <span>SLIDE {currentMeta.num} / 0{SLIDE_META.length}</span>
          </div>
        </div>
      </div>

      {/* Bottom Filmstrip Slide Selector */}
      <div className="border-t border-white/10 bg-[#0A0D17]/95 px-4 py-2.5 shrink-0">
        <div className="max-w-5xl mx-auto flex items-center justify-center gap-2 overflow-x-auto">
          {SLIDE_META.map((s, idx) => {
            const Icon = s.icon;
            const active = idx === slideIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "border-[#00E5FF]/70 bg-[#00E5FF]/15 text-white shadow-sm"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white hover:border-white/25"
                }`}
              >
                <span className="font-mono text-[10px] text-[#00E5FF]">{s.num}</span>
                <Icon className="w-3.5 h-3.5" />
                <span>{isAr ? s.ar : s.en}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
