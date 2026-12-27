"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Eye,
  Globe,
  Layers,
  Lock,
  Monitor,
  Play,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { usePlatform } from "@/lib/platform-store";
import type { IndustryId, ServiceId } from "@/types/platform";

interface ShowcaseProject {
  id: string;
  tabLabel: { en: string; ar: string };
  title: { en: string; ar: string };
  subtitle: { en: string; ar: string };
  category: { en: string; ar: string };
  url: string | null;
  embedUrl?: string | null;
  defaultMobileFrame?: boolean;
  displayUrl: string;
  cardCaption: { en: string; ar: string };
  logo: string;
  screenshot: string;
  mobileGallery?: { src: string; caption: { en: string; ar: string } }[];
  accent: string;
  viewOnly?: boolean;
  highlights: { en: string; ar: string }[];
  industry: IndustryId;
  services: ServiceId[];
}

const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: "gcafe-menu",
    tabLabel: { en: "G Café 3D Menu", ar: "منيو G Café 3D" },
    title: {
      en: "G Café — 3D Interactive Digital Menu",
      ar: "G Café — المنيو الرقمي التفاعلي ثلاثي الأبعاد",
    },
    subtitle: {
      en: "Customer-facing F&B digital menu with 3D-ready visuals, instant category browsing, cart checkout & seamless POS synchronization.",
      ar: "منيو رقمي عصري للعملاء بصور ثلاثية الأبعاد، تصفح سريع للأقسام، وسلة طلبات مربوطة بالكاشير.",
    },
    category: { en: "F&B · 3D Digital Menu", ar: "المطاعم · منيو رقمي" },
    url: "https://g-cafe-hazel.vercel.app/",
    displayUrl: "g-cafe-hazel.vercel.app",
    cardCaption: { en: "g-cafe-hazel.vercel.app", ar: "g-cafe-hazel.vercel.app" },
    logo: "/brand/gcafe-logo.png",
    screenshot: "/showcase/gcafe-menu.png",
    accent: "#00E5FF",
    highlights: [
      { en: "3D Interactive Menu", ar: "منيو 3D تفاعلي" },
      { en: "Instant Mobile Ordering", ar: "طلب فوري من الموبايل" },
      { en: "Synced to Live POS", ar: "مربوط مباشرة بالكاشير" },
    ],
    industry: "restaurants",
    services: ["pos", "website", "mobile"],
  },
  {
    id: "gcafe-pos",
    tabLabel: { en: "G Café POS", ar: "كاشير G Café POS" },
    title: {
      en: "G Café — Cashier POS Register (View-Only Showcase)",
      ar: "G Café — واجهة الكاشير ونقاط البيع (للعرض فقط)",
    },
    subtitle: {
      en: "Live production cashier register featuring 78 visual products, Cash / KNET / Split payments, percentage discounts, order hold & instant receipt printing. Shown strictly in protected view-only mode.",
      ar: "واجهة الكاشير الفعلية مع 78 منتجاً بالصور، الدفع النقدي و KNET وتقسيم الفاتورة، الخصومات، وطباعة الإيصالات. معروضة بوضع المشاهدة فقط لحماية النظام الفعلي.",
    },
    category: { en: "Private POS · View-Only", ar: "نظام كاشير خاص · للعرض فقط" },
    url: null,
    displayUrl: "private://g-cafe-pos.internal",
    cardCaption: { en: "Private POS · View-Only", ar: "كاشير خاص · للعرض فقط" },
    logo: "/brand/gcafe-logo.png",
    screenshot: "/showcase/gcafe-pos.png",
    accent: "#F97316",
    viewOnly: true,
    highlights: [
      { en: "Cash / KNET / Split Pay", ar: "كاش / KNET / دفع مقسّم" },
      { en: "Hold Orders & Thermal Print", ar: "تعليق الطلب وطباعة فورية" },
      { en: "Protected View-Only Display", ar: "عرض محمي بدون إرسال أوامر" },
    ],
    industry: "restaurants",
    services: ["pos", "bms"],
  },
  {
    id: "q8techstore",
    tabLabel: { en: "Q8 Tech Store", ar: "متجر Q8 Tech" },
    title: {
      en: "Q8 Tech Store — Interactive 3D 'Bobble Me' Studio & E-Commerce",
      ar: "Q8 Tech Store — متجر إلكتروني واستوديو 3D تفاعلي",
    },
    subtitle: {
      en: "High-converting Kuwait e-commerce platform featuring an interactive 3D 'Bobble Me' customization studio, UPayments KNET checkout & 24/7 WhatsApp ordering.",
      ar: "متجر إلكتروني متطور في الكويت مع استوديو 3D لتخصيص المنتجات، دفع KNET، وطلب فوري عبر واتساب 24/7.",
    },
    category: { en: "E-Commerce · 3D Studio", ar: "التجارة الإلكترونية · 3D" },
    url: "https://q8techstore.com/",
    displayUrl: "q8techstore.com",
    cardCaption: { en: "q8techstore.com", ar: "q8techstore.com" },
    logo: "/brand/q8tech-logo.png",
    screenshot: "/showcase/q8techstore.png",
    accent: "#2563EB",
    highlights: [
      { en: "Interactive 3D Studio", ar: "استوديو تخصيص 3D" },
      { en: "KNET / UPayments Checkout", ar: "دفع إلكتروني KNET" },
      { en: "24/7 WhatsApp Bot", ar: "أتمتة واتساب 24/7" },
    ],
    industry: "retail",
    services: ["ecommerce", "ai", "automation"],
  },
  {
    id: "vrtech",
    tabLabel: { en: "VRTech Global", ar: "VRTech للمحاكاة" },
    title: {
      en: "VRTech — Commercial VR Hardware & 7 Showrooms",
      ar: "VRTech — أجهزة المحاكاة التجارية و7 معارض",
    },
    subtitle: {
      en: "B2B industrial catalog showcasing 6-DOF racing simulators, commercial VR machines, instant Gumlet video previews & 7 showroom hubs.",
      ar: "منصة B2B لاستعراض أجهزة المحاكاة 6-DOF والواقع الافتراضي مع معاينات فيديو فورية و7 معارض.",
    },
    category: { en: "B2B Hardware · Catalog", ar: "منصة B2B · أجهزة محاكاة" },
    url: "https://vrtechq8.com/",
    displayUrl: "vrtechq8.com",
    cardCaption: { en: "vrtechq8.com", ar: "vrtechq8.com" },
    logo: "/brand/vrtech-logo.png",
    screenshot: "/showcase/vrtech.png",
    accent: "#0066FF",
    highlights: [
      { en: "Interactive Machine Catalog", ar: "كتالوج أجهزة تفاعلي" },
      { en: "7 GCC Showrooms", ar: "7 معارض في الخليج" },
      { en: "Instant Video Previews", ar: "معاينات فيديو فورية" },
    ],
    industry: "corporate",
    services: ["website", "bms", "custom"],
  },
  {
    id: "vrmania",
    tabLabel: { en: "VR Mania Flagship", ar: "موقع VR Mania الرسمي" },
    title: {
      en: "VR Mania — The Future of Entertainment (Kuwait & UAE)",
      ar: "VR Mania — مستقبل الترفيه في الكويت والإمارات",
    },
    subtitle: {
      en: "Flagship bilingual entertainment platform spanning Kuwait & UAE mega-malls with instant video previews, attraction showcase & venue bookings.",
      ar: "المنصة الرئيسية لمراكز VR Mania في كبرى مولات الكويت والإمارات بتصميم سينمائي فائق السرعة.",
    },
    category: { en: "Entertainment · Flagship Brand", ar: "الترفيه · المنصة الرئيسية" },
    url: "https://vrmaniaq8.com/",
    displayUrl: "vrmaniaq8.com",
    cardCaption: { en: "vrmaniaq8.com", ar: "vrmaniaq8.com" },
    logo: "/brand/vrmania-logo.png",
    screenshot: "/showcase/vrmania.png",
    accent: "#00E5FF",
    highlights: [
      { en: "Kuwait & UAE Flagship", ar: "فروع الكويت والإمارات" },
      { en: "Zero-Lag Cinematic UI", ar: "واجهة سينمائية 0 Lag" },
      { en: "Full AR RTL / EN LTR", ar: "دعم كامل للعربية والإنجليزية" },
    ],
    industry: "entertainment",
    services: ["website", "pos", "custom"],
  },
  {
    id: "wafra-app",
    tabLabel: { en: "Wafra App", ar: "تطبيق وفرة" },
    title: {
      en: "Wafra App — iOS & Android Geofencing Privilege Super-App",
      ar: "تطبيق وفرة Wafra — تطبيق الخصومات والـ Geofencing",
    },
    subtitle: {
      en: "Native Flutter mobile app (MOI × Q8Tech) with 10m–200m geofencing alerts, Worker ID verification, nearby radar & rotating QR vouchers. Test it live right inside the browser!",
      ar: "تطبيق Flutter أصلي (وزارة الداخلية × Q8Tech) مع تنبيهات جغرافية 10م–200م، التحقق بالهوية، وأكواد QR متجددة. جرّبه حي داخل النافذة!",
    },
    category: { en: "Flutter iOS & Android · Live App Demo", ar: "تطبيق موبايل · تجربة حية" },
    url: "https://github.com/DaliDoggui/wafra_app",
    embedUrl: "/demos/wafra",
    defaultMobileFrame: true,
    displayUrl: "wafra.app · interactive-preview",
    cardCaption: { en: "iOS & Android · Live Demo", ar: "تطبيق موبايل · تجربة حية" },
    logo: "/brand/wafra-logo.png",
    screenshot: "/showcase/wafra-deal.jpg",
    mobileGallery: [
      {
        src: "/showcase/wafra-app.png",
        caption: { en: "Welcome · MOI × Q8Tech", ar: "شاشة الإطلاق الرسمية" },
      },
      {
        src: "/showcase/wafra-deal.jpg",
        caption: { en: "200m Geofencing · G Café", ar: "تنبيه فوري (200م) G Café" },
      },
      {
        src: "/showcase/wafra-map.jpg",
        caption: { en: "10m–50m Proximity Deals", ar: "عروض القرب 10م–50م" },
      },
    ],
    accent: "#0066FF",
    highlights: [
      { en: "Flutter iOS & Android", ar: "تطبيق iOS و Android" },
      { en: "10m–200m Geofencing Alerts", ar: "تنبيهات جغرافية 10م–200م" },
      { en: "Dynamic QR & Worker ID Auth", ar: "QR متجدد وتحقق بالهوية" },
    ],
    industry: "retail",
    services: ["mobile", "ai", "automation"],
  },
  {
    id: "wafra-shop",
    tabLabel: { en: "Wafra Shop", ar: "وفرة للتجار Shop" },
    title: {
      en: "Wafra Shop — Merchant QR Scanner & Offer Drop Console",
      ar: "Wafra Shop — لوحة التجار ومسح أكواد QR وبث العروض",
    },
    subtitle: {
      en: "Partner merchant companion app for validating customer Worker ID QR vouchers at checkout, tracking redemptions & broadcasting instant geofencing Offer Drops to nearby users.",
      ar: "تطبيق التجار الشركاء للتحقق الفوري من أكواد QR للعملاء، متابعة الاستبدالات، وبث عروض فورية للمستخدمين القريبين من الفرع.",
    },
    category: { en: "Merchant Partner OS · Live Demo", ar: "نظام التجار الشركاء · تجربة حية" },
    url: "https://github.com/DaliDoggui/wafra_app",
    embedUrl: "/demos/wafra-shop",
    displayUrl: "shop.wafra.app · interactive-preview",
    cardCaption: { en: "Merchant QR & Offer Drops", ar: "ماسح QR وبث العروض" },
    logo: "/brand/wafra-logo.png",
    screenshot: "/showcase/wafra-shop-live.png",
    accent: "#FFE600",
    highlights: [
      { en: "Instant QR Voucher Validator", ar: "تحقق فوري من كود QR" },
      { en: "Geofencing Offer Broadcast", ar: "بث عروض للمستخدمين القريبين" },
      { en: "Live Redemption Telemetry", ar: "إحصائيات الاستبدال الفورية" },
    ],
    industry: "retail",
    services: ["pos", "mobile", "bms"],
  },
];

export function PortfolioNavigator() {
  const router = useRouter();
  const { locale, applyConsultantPlanToBuilder } = usePlatform();

  const [activeIdx, setActiveIdx] = useState(0);
  const [liveMode, setLiveMode] = useState(false);
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [reloadKey, setReloadKey] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const project = SHOWCASE_PROJECTS[activeIdx];
  const iframeSrc = project.embedUrl ?? project.url;
  const isViewOnly = Boolean(project.viewOnly || !iframeSrc);
  const canEmbedLive = Boolean(iframeSrc && !project.viewOnly);
  const effectiveLive = liveMode && canEmbedLive;

  const switchProject = (idx: number) => {
    const safeIdx = (idx + SHOWCASE_PROJECTS.length) % SHOWCASE_PROJECTS.length;
    const nextProject = SHOWCASE_PROJECTS[safeIdx];
    setActiveIdx(safeIdx);
    if (nextProject.viewOnly || (!nextProject.url && !nextProject.embedUrl)) {
      setLiveMode(false);
      setViewport("desktop");
    } else if (nextProject.defaultMobileFrame && liveMode) {
      setViewport("mobile");
    } else {
      setViewport("desktop");
    }
    setIframeLoaded(false);
    setReloadKey((k) => k + 1);
  };

  const buildSimilar = () => {
    applyConsultantPlanToBuilder({
      industry: project.industry,
      branches: 2,
      services: project.services,
      features: ["web-custom-ui", "web-multilingual", "web-whatsapp"],
    });
    router.push("/builder");
  };

  return (
    <section
      id="showcase"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24"
    >
      {/* Section Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#00e5ff]/35 bg-[#00e5ff]/10 px-3.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#00e5ff]">
            <Globe className="h-3.5 w-3.5" />
            {locale === "ar"
              ? "معرض أعمالنا الحقيقي · متصفح مدمج تفاعلي"
              : "LIVE SHIPPED PORTFOLIO · BUILT-IN INTERACTIVE NAVIGATOR"}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {locale === "ar"
              ? "تصفّح مشاريعنا الحقيقية مباشرة داخل المنصة"
              : "Explore Our Real Live Websites & Systems"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--fg-secondary)]">
            {locale === "ar"
              ? "من G Café POS والمنيو التفاعلي إلى Q8 Tech Store و VRTech و VR Mania — تصفّحها كـ Site Vitrine فوري (0 Lag) أو فعّل التصفح الحي داخل النافذة."
              : "Inspect G Café POS & 3D Menu, Q8 Tech Store, VRTech, and VR Mania right here—instant zero-lag snapshots by default, or switch to Live Interactive Browser for public sites."}
          </p>
        </div>

        {/* Snapshot vs Live Interactive Mode Switcher */}
        <div className="glass-panel inline-flex items-center gap-1 rounded-full p-1">
          <button
            type="button"
            onClick={() => setLiveMode(false)}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              !effectiveLive
                ? "bg-[#0066ff]/25 text-[#00e5ff] shadow-[inset_0_0_0_1px_rgba(0,229,255,0.45)]"
                : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {isViewOnly
                ? locale === "ar"
                  ? "للعرض فقط (محمي)"
                  : "View-Only (Protected)"
                : locale === "ar"
                ? "معاينة فورية (0 Lag)"
                : "Snapshot (0 Lag)"}
            </span>
          </button>
          {canEmbedLive && (
            <button
              type="button"
              onClick={() => {
                if (project.defaultMobileFrame) setViewport("mobile");
                setLiveMode(true);
                setIframeLoaded(false);
              }}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                effectiveLive
                  ? "bg-[#751fff]/30 text-white shadow-[inset_0_0_0_1px_rgba(117,31,255,0.6)]"
                  : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
              }`}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{locale === "ar" ? "تصفح حي (Live)" : "Live Browser"}</span>
            </button>
          )}
        </div>
      </div>

      {/* BUILT-IN NAVIGATOR WINDOW */}
      <div className="glass-panel-strong mt-8 overflow-hidden rounded-3xl border border-[var(--border-hairline)] shadow-[0_28px_90px_-30px_rgba(0,102,255,0.35)]">
        {/* 1. Browser Top Tab Strip */}
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] bg-[#08090f]/90 px-4 pt-3">
          <div className="hidden items-center gap-1.5 pb-2.5 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>

          <div className="flex flex-1 items-center gap-1.5 overflow-x-auto pb-0">
            {SHOWCASE_PROJECTS.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchProject(idx)}
                  className={`group flex shrink-0 items-center gap-2 rounded-t-xl border-x border-t px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? "border-[var(--border-hairline)] bg-[#111526] text-white"
                      : "border-transparent bg-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded p-0.5 ${
                      item.id.startsWith("wafra") ? "bg-white" : "bg-[#08090f]"
                    }`}
                  >
                    <Image
                      src={item.logo}
                      alt={item.tabLabel.en}
                      width={16}
                      height={16}
                      className="h-full w-full object-contain"
                    />
                  </span>
                  <span className="whitespace-nowrap">{item.tabLabel[locale]}</span>
                  {item.viewOnly && (
                    <Lock className="h-2.5 w-2.5 text-amber-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Browser Address & Viewport Toolbar */}
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[#111526] px-3 py-2.5 text-slate-200 sm:px-4"
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => switchProject(activeIdx - 1)}
              aria-label="Previous project"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => switchProject(activeIdx + 1)}
              aria-label="Next project"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            {!isViewOnly && (
              <button
                type="button"
                onClick={() => {
                  setIframeLoaded(false);
                  setReloadKey((k) => k + 1);
                }}
                aria-label="Reload preview"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Address Bar (Secret URL masked when viewOnly) */}
          <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full border border-white/10 bg-[#08090f]/90 px-3.5 py-1.5 font-mono-tech text-[11px]">
            {isViewOnly ? (
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            ) : (
              <Lock className="h-3 w-3 shrink-0 text-emerald-400" />
            )}
            <span className="truncate text-slate-300">
              {isViewOnly ? project.displayUrl : `https://${project.displayUrl}`}
            </span>
            <span
              className={`ms-auto hidden rounded px-1.5 py-0.5 text-[9px] sm:inline ${
                isViewOnly
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-emerald-500/15 text-emerald-300"
              }`}
            >
              {isViewOnly
                ? "PROTECTED · VIEW-ONLY"
                : effectiveLive
                ? "LIVE IFRAME"
                : "VERIFIED SNAPSHOT"}
            </span>
          </div>

          {/* Viewport Switcher & Open External (hidden for secret POS) */}
          <div className="flex items-center gap-1.5">
            {!isViewOnly && (
              <>
                <div className="hidden items-center rounded-lg border border-white/10 bg-[#08090f]/80 p-0.5 sm:flex">
                  <button
                    type="button"
                    onClick={() => setViewport("desktop")}
                    title="Desktop Viewport"
                    className={`rounded-md p-1.5 transition ${
                      viewport === "desktop"
                        ? "bg-[#0066ff]/30 text-[#00e5ff]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport("mobile")}
                    title="Mobile 390px Viewport"
                    className={`rounded-md p-1.5 transition ${
                      viewport === "mobile"
                        ? "bg-[#0066ff]/30 text-[#00e5ff]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                </div>

                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#00e5ff]/40 bg-[#00e5ff]/10 px-3 py-1.5 font-mono-tech text-[11px] font-semibold text-[#00e5ff] transition hover:bg-[#00e5ff]/20"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </>
            )}

            {isViewOnly && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 font-mono-tech text-[10px] font-semibold text-amber-300">
                <Lock className="h-3 w-3" />
                <span>PRIVATE URL</span>
              </span>
            )}
          </div>
        </div>

        {/* 3. Navigator Viewport Body */}
        <div className="relative flex items-center justify-center bg-[#06070d] p-0 sm:p-4">
          <div
            className={`relative w-full overflow-hidden transition-all duration-300 ${
              viewport === "mobile" && !isViewOnly
                ? "mx-auto h-[620px] max-w-[390px] rounded-[28px] border-2 border-white/15 shadow-2xl"
                : "aspect-[16/10] max-h-[660px] rounded-xl border border-white/10"
            }`}
          >
            {effectiveLive && iframeSrc ? (
              <>
                {!iframeLoaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#08090f]/95 text-center">
                    <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#00e5ff]/30 border-t-[#00e5ff]" />
                    <div className="font-mono-tech text-xs text-[#00e5ff]">
                      Launching {project.displayUrl} ...
                    </div>
                  </div>
                )}
                <iframe
                  key={`${project.id}-${reloadKey}`}
                  src={iframeSrc}
                  title={project.title.en}
                  onLoad={() => setIframeLoaded(true)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full bg-[#08090f]"
                />
              </>
            ) : project.mobileGallery ? (
              <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_50%_15%,rgba(0,102,255,0.28),#08090f_72%)] p-5 sm:p-7">
                <div className="grid flex-1 grid-cols-3 items-center gap-3 sm:gap-6">
                  {project.mobileGallery.map((shot, sIdx) => (
                    <div
                      key={shot.src}
                      className={`flex flex-col items-center gap-2 ${
                        sIdx === 1 ? "scale-[1.04]" : "opacity-95"
                      }`}
                    >
                      <div className="relative aspect-[9/17] w-full max-w-[200px] overflow-hidden rounded-[22px] border border-white/20 bg-[#05060b] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
                        <Image
                          src={shot.src}
                          alt={shot.caption[locale]}
                          fill
                          sizes="220px"
                          className="object-cover"
                        />
                      </div>
                      <span className="font-mono-tech hidden text-center text-[10px] text-sky-200/90 sm:block">
                        {shot.caption[locale]}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white p-1">
                      <Image
                        src={project.logo}
                        alt={project.tabLabel.en}
                        width={32}
                        height={32}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#00e5ff]">
                        {project.category[locale]}
                      </div>
                      <div className="text-sm font-bold text-white">
                        {project.title[locale]}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setViewport("mobile");
                        setLiveMode(true);
                        setIframeLoaded(false);
                      }}
                      className="vrm-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold text-white"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>
                        {locale === "ar"
                          ? "جرّب تطبيق Wafra حي الآن"
                          : "Interact with Wafra Live"}
                      </span>
                    </button>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#00e5ff]"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="group relative h-full w-full select-none bg-[#08090f]">
                <Image
                  src={project.screenshot}
                  alt={project.title[locale]}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1200px"
                  className={
                    isViewOnly
                      ? "pointer-events-none object-contain bg-[#101626]"
                      : "object-cover object-top transition-transform duration-700 group-hover:scale-[1.015]"
                  }
                />

                {/* Top View-Only Shield Pill for Protected POS */}
                {isViewOnly && (
                  <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-[#08090f]/90 px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold text-amber-300 backdrop-blur-md">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ar"
                        ? "عرض مباشر للواجهة فقط · بدون أوامر"
                        : "READ-ONLY SHOWCASE · NO LIVE ORDERS"}
                    </span>
                  </div>
                )}

                {/* Studio Bottom Bar */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090f]/85 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 sm:inset-x-6 sm:bottom-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-[#08090f]/90 p-1.5 backdrop-blur-md">
                      <Image
                        src={project.logo}
                        alt={project.tabLabel.en}
                        width={36}
                        height={36}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#00e5ff]">
                        {project.category[locale]}
                      </div>
                      <div className="text-sm font-bold text-white sm:text-base">
                        {project.title[locale]}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isViewOnly ? (
                      <a
                        href="#demos"
                        className="vrm-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>
                          {locale === "ar"
                            ? "جرّب الطلب في بيئة Sandbox الآمنة ↓"
                            : "Test Ordering in Safe Sandbox ↓"}
                        </span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setLiveMode(true);
                          setIframeLoaded(false);
                        }}
                        className="vrm-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>
                          {locale === "ar"
                            ? "تصفّح الموقع حي داخل النافذة"
                            : "Interact Live Inside Browser"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. Project Telemetry & "Build Similar" Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 px-5 py-4">
          <div className="space-y-1.5">
            <p className="max-w-2xl text-xs leading-relaxed text-[var(--fg-secondary)]">
              {project.subtitle[locale]}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {project.highlights.map((h, i) => (
                <span
                  key={i}
                  className="font-mono-tech rounded-full border border-[var(--border-hairline)] bg-white/[0.03] px-2.5 py-0.5 text-[10px] text-[#00e5ff]"
                >
                  ✦ {h[locale]}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={buildSimilar}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#00e5ff]/45 bg-[#0066ff]/15 px-4 py-2.5 text-xs font-semibold text-[#00e5ff] transition hover:bg-[#0066ff]/30"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {locale === "ar"
                ? "اطلب مشروعاً مشابهاً"
                : "Build a Similar System"}
            </span>
          </button>
        </div>
      </div>

      {/* 5. Quick-Switch Visual Vitrine Strip (Public projects open IRL; POS stays private View-Only) */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {SHOWCASE_PROJECTS.map((item, idx) => {
          const active = idx === activeIdx;
          const cardClass = `glass-panel group block overflow-hidden rounded-2xl border text-start transition ${
            active
              ? "border-[#00e5ff] ring-1 ring-[#00e5ff]/40"
              : "border-[var(--border-hairline)] hover:border-[#00e5ff]/55"
          }`;

          const cardInner = (
            <>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#08090f]">
                <Image
                  src={item.screenshot}
                  alt={item.tabLabel[locale]}
                  fill
                  sizes="260px"
                  className="object-cover object-top transition duration-500 group-hover:scale-105"
                />
                <span
                  className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-lg border border-white/20 p-1 ${
                    item.id.startsWith("wafra") ? "bg-white" : "bg-[#08090f]/85"
                  }`}
                >
                  <Image
                    src={item.logo}
                    alt={item.tabLabel.en}
                    width={18}
                    height={18}
                    className="h-full w-full object-contain"
                  />
                </span>
              </div>
              <div className="p-2.5">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="truncate text-xs font-bold">
                    {item.tabLabel[locale]}
                  </span>
                  {item.viewOnly ? (
                    <Lock className="h-3 w-3 shrink-0 text-amber-400" />
                  ) : (
                    <ExternalLink className="h-3 w-3 shrink-0 text-[#00e5ff] opacity-80 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  )}
                </div>
                <div className="font-mono-tech mt-0.5 flex items-center gap-1 truncate text-[10px] text-[var(--fg-muted)]">
                  {item.viewOnly ? (
                    <ShieldCheck className="h-2.5 w-2.5 shrink-0 text-amber-400" />
                  ) : (
                    <Layers className="h-2.5 w-2.5 shrink-0 text-[#00e5ff]" />
                  )}
                  <span className="truncate">{item.cardCaption[locale]}</span>
                </div>
              </div>
            </>
          );

          if (!item.viewOnly && item.url) {
            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                onClick={() => switchProject(idx)}
                className={cardClass}
              >
                {cardInner}
              </a>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchProject(idx)}
              className={cardClass}
            >
              {cardInner}
            </button>
          );
        })}
      </div>
    </section>
  );
}
