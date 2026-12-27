"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  DoorOpen,
  Globe,
  History,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Monitor,
  Plus,
  Presentation,
  Send,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import type { CreativeDirectionId } from "@/lib/room-store";
import { UiDeckSliderModal } from "@/components/UiDeckSliderModal";
import {
  VisualConceptViewer,
  type ConceptDevice,
} from "@/components/VisualConceptViewer";
import type {
  AiSiteBuildResponse,
  BuildFileStep,
  GeneratedSiteSpec,
} from "@/lib/ai-site-builder";
import type { ProductAppType } from "@/lib/llm-coder";
import type { PromptEnhancementResult } from "@/lib/prompt-architect";
import { usePlatform } from "@/lib/platform-store";
import { formatMoney } from "@/lib/pricing-engine";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  version?: number;
  fileSteps?: BuildFileStep[];
  generationMs?: number;
  promptEnhancement?: PromptEnhancementResult;
}

const PRODUCT_TYPES: {
  id: ProductAppType;
  label: { en: string; ar: string };
}[] = [
  { id: "auto", label: { en: "Smart", ar: "تلقائي" } },
  { id: "website", label: { en: "Website", ar: "موقع" } },
  { id: "saas", label: { en: "Platform", ar: "منصة" } },
  { id: "mobile-app", label: { en: "Mobile App", ar: "تطبيق موبايل" } },
  { id: "ecommerce", label: { en: "E-Commerce", ar: "متجر" } },
  { id: "pos-system", label: { en: "POS System", ar: "نظام POS" } },
];

const CREATIVE_DIRECTIONS: {
  id: CreativeDirectionId;
  en: string;
  ar: string;
  briefHint: string;
}[] = [
  {
    id: "premium-sophisticated",
    en: "Premium & Sophisticated",
    ar: "فاخر وراقٍ",
    briefHint: "Creative direction: Premium & Sophisticated, refined editorial contrast, luxury negative space",
  },
  {
    id: "modern-minimal",
    en: "Modern & Minimal",
    ar: "عصري وبسيط",
    briefHint: "Creative direction: Modern & Minimal, Swiss grid discipline, razor-sharp clarity and fast conversion",
  },
  {
    id: "bold-unconventional",
    en: "Bold & Unconventional",
    ar: "جريء ومختلف",
    briefHint: "Creative direction: Bold & Unconventional, confident graphic authority, distinctive asymmetric composition",
  },
  {
    id: "immersive-cinematic",
    en: "Immersive & Cinematic",
    ar: "سينمائي وتفاعلي",
    briefHint: "Creative direction: Immersive & Cinematic, deep atmospheric lighting, spatial storytelling and dramatic scale",
  },
];

const STARTER_IDEAS: {
  label: { en: string; ar: string };
  type: ProductAppType;
  prompt: string;
}[] = [
  {
    label: { en: "SaaS CRM & Analytics App", ar: "منصة SaaS وإدارة عملاء" },
    type: "saas",
    prompt:
      "Build a modern SaaS CRM & revenue analytics web app called OrbitFlow with Overview KPIs, interactive SVG charts, live searchable deals table, + New Deal modal, and Analytics tab",
  },
  {
    label: { en: "Native Mobile Food App", ar: "تطبيق موبايل للطلب" },
    type: "mobile-app",
    prompt:
      "Build a luxury mobile app for Kuro Sushi delivery in Kuwait with 4 bottom tabs (Home, Menu, Cart, Profile), HD dish photos, live cart total calculator, and instant KNET checkout",
  },
  {
    label: { en: "Cloud Café POS + KDS", ar: "نظام كاشير POS ومطبخ" },
    type: "pos-system",
    prompt:
      "Build a touchscreen Cloud POS & Kitchen Display System for Velvet Roast Café in Kuwait with category tabs, tap-to-add coffee & desserts, KWD receipt math, and live Kitchen Queue view",
  },
  {
    label: { en: "3D Exotic Supercar Showroom", ar: "معرض سيارات 3D تفاعلي" },
    type: "website",
    prompt:
      "Build a luxury 3D exotic car showroom in Dubai called APEX MOTORS with an interactive 360° 3D supercar inspector (drag to rotate, wireframe X-ray, live paint color switcher), accurate Lamborghini Revuelto, Ferrari SF90 Stradale, and Porsche 911 photos, daily AED filter, and booking drawer",
  },
];

const FOLLOWUP_CHIPS = [
  { label: { en: "Switch to Light Mode", ar: "الوضع النهاري" }, prompt: "Switch to clean light mode" },
  { label: { en: "Crimson Red Accent", ar: "لون أحمر فاخر" }, prompt: "Change primary color to crimson red" },
  { label: { en: "+ Pricing Section", ar: "+ قسم الباقات" }, prompt: "Add a 3-tier pricing plans section" },
  { label: { en: "+ 20% Promo Banner", ar: "+ شريط خصم 20%" }, prompt: "Add a launch 20% discount promo banner at the top" },
  { label: { en: "+ FAQ Accordion", ar: "+ الأسئلة الشائعة" }, prompt: "Add an interactive FAQ accordion section" },
  { label: { en: "Convert to Arabic RTL", ar: "تحويل للعربية" }, prompt: "Convert the entire website to native Arabic RTL" },
];

export function AiWorkspaceBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, currency, addLead } = usePlatform();
  const isAr = locale === "ar";

  const initialDirParam = searchParams.get("direction") as CreativeDirectionId | null;
  const validInitialDir: CreativeDirectionId = CREATIVE_DIRECTIONS.some(
    (d) => d.id === initialDirParam
  )
    ? (initialDirParam as CreativeDirectionId)
    : "premium-sophisticated";

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [versions, setVersions] = useState<
    (AiSiteBuildResponse & { resolvedImages?: Record<string, string> })[]
  >([]);
  const [activeVersionIdx, setActiveVersionIdx] = useState<number>(-1);

  const [isBuilding, setIsBuilding] = useState(false);
  const [openingRoom, setOpeningRoom] = useState(false);
  const [liveStage, setLiveStage] = useState(0);
  const [conceptDevice, setConceptDevice] = useState<ConceptDevice>("pc");
  const [productType, setProductType] = useState<ProductAppType>("auto");
  const [creativeDirection, setCreativeDirection] =
    useState<CreativeDirectionId>(validInitialDir);
  const [autoEnhance, setAutoEnhance] = useState(true);
  const [isFullscreenBrowser, setIsFullscreenBrowser] = useState(false);
  const [llmStatus, setLlmStatus] = useState<{
    checked: boolean;
    connected: boolean;
    provider: string;
  }>({ checked: false, connected: false, provider: "none" });

  // Optional 1-click Website / Figma DNA import popover
  const [showImport, setShowImport] = useState(false);
  const [importMode, setImportMode] = useState<"website" | "figma">("website");
  const [importUrl, setImportUrl] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Ship / Request Quote modal
  const [showShipModal, setShowShipModal] = useState(false);
  const [showDeckModal, setShowDeckModal] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [shipped, setShipped] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const didInitRef = useRef(false);

  const activeBuild =
    activeVersionIdx >= 0 ? versions[activeVersionIdx] ?? null : null;

  useEffect(() => {
    const el = chatContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isBuilding]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreenBrowser && !showDeckModal) {
        setIsFullscreenBrowser(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreenBrowser, showDeckModal]);

  const sendPrompt = async (
    rawPrompt: string,
    options?: {
      resetProject?: boolean;
      overrideType?: ProductAppType;
      explicitBrandName?: string;
      explicitPrimary?: string;
      explicitSecondary?: string;
    }
  ) => {
    const clean = rawPrompt.trim();
    if (!clean || isBuilding) return;

    const currentSpec: GeneratedSiteSpec | null = options?.resetProject
      ? null
      : activeBuild?.spec ?? null;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };

    if (options?.resetProject) {
      setMessages([userMsg]);
      setVersions([]);
      setActiveVersionIdx(-1);
    } else {
      setMessages((prev) => [...prev, userMsg]);
    }

    setInput("");
    setIsBuilding(true);
    setLiveStage(0);

    const t1 = setTimeout(() => setLiveStage(1), 350);
    const t2 = setTimeout(() => setLiveStage(2), 850);
    const t3 = setTimeout(() => setLiveStage(3), 1350);

    const directionObj = CREATIVE_DIRECTIONS.find((d) => d.id === creativeDirection);
    const enrichedPrompt =
      !currentSpec && directionObj
        ? `${clean} — ${directionObj.briefHint}`
        : clean;

    try {
      const res = await fetch("/api/ai/build-site", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: enrichedPrompt,
          enhancePrompt: autoEnhance,
          productType: options?.overrideType ?? productType,
          currentSpec,
          previousHtml: options?.resetProject ? null : activeBuild?.previewHtml ?? null,
          existingImages: options?.resetProject ? {} : activeBuild?.resolvedImages ?? {},
          chatHistory: options?.resetProject
            ? []
            : messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          explicitBrandName: options?.explicitBrandName,
          explicitPrimary: options?.explicitPrimary,
          explicitSecondary: options?.explicitSecondary,
        }),
      });
      const data = (await res.json()) as AiSiteBuildResponse & {
        error?: string;
        llmProvider?: string;
        productType?: Exclude<ProductAppType, "auto">;
        resolvedImages?: Record<string, string>;
        promptEnhancement?: PromptEnhancementResult;
      };

      if (!res.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            content: data.error || "Something went wrong while building. Please retry.",
          },
        ]);
        return;
      }

      if (data.productType === "mobile-app") {
        setConceptDevice("phone");
      } else if (options?.resetProject && data.productType) {
        setConceptDevice("pc");
      }

      if (data.llmProvider) {
        setLlmStatus({
          checked: true,
          connected: true,
          provider: data.llmProvider,
        });
      }

      setVersions((prev) => {
        const nextList = options?.resetProject ? [data] : [...prev, data];
        setActiveVersionIdx(nextList.length - 1);
        return nextList;
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.assistantReply,
          version: data.spec.version,
          fileSteps: data.fileSteps,
          generationMs: data.generationMs,
          promptEnhancement: data.promptEnhancement,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: isAr
            ? "حدث خطأ مؤقت في الاتصال. يرجى المحاولة مرة أخرى."
            : "Connection interrupted. Please try sending your prompt again.",
        },
      ]);
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setIsBuilding(false);
    }
  };

  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;

    fetch("/api/ai/build-site", { cache: "no-store" })
      .then((r) => r.json())
      .then((status) => {
        setLlmStatus({
          checked: true,
          connected: Boolean(status.connected),
          provider: String(status.provider || "vrmania-smart-compiler"),
        });
        const urlPrompt = searchParams.get("prompt");
        if (urlPrompt && urlPrompt.trim()) {
          void sendPrompt(urlPrompt.trim(), { resetProject: true });
        }
      })
      .catch(() => {
        setLlmStatus({ checked: true, connected: false, provider: "vrmania-smart-compiler" });
        const urlPrompt = searchParams.get("prompt");
        if (urlPrompt && urlPrompt.trim()) {
          void sendPrompt(urlPrompt.trim(), { resetProject: true });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBrandImport = async () => {
    if (!importUrl.trim() || isImporting) return;
    setIsImporting(true);
    setImportError(null);
    try {
      const endpoint =
        importMode === "website" ? "/api/brand/extract" : "/api/figma/extract";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: importUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportError(data.error || "Could not import brand DNA.");
        return;
      }
      setShowImport(false);
      setImportUrl("");
      const promptText =
        importMode === "website"
          ? `Redesign ${data.brandName} (${data.domain}) into an ultra-modern interactive 2026 platform: ${data.description || ""}`
          : `Build an interactive web platform from Figma file "${data.fileName}" (${(data.frameNames || []).slice(0, 4).join(", ")})`;

      await sendPrompt(promptText, {
        resetProject: true,
        explicitBrandName: importMode === "website" ? data.brandName : data.fileName,
        explicitPrimary: data.primaryColor,
        explicitSecondary: data.secondaryColor,
      });
    } catch {
      setImportError("Import endpoint unreachable.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleShipProject = () => {
    if (!activeBuild || !clientContact.trim()) return;
    const s = activeBuild.spec;
    const figmaBlueprintJson = JSON.stringify(
      {
        brandName: s.brandName,
        headline: s.heroHeadline,
        subheadline: s.heroSubheadline,
        primaryColor: s.primaryColor,
        secondaryColor: s.secondaryColor,
        theme: s.theme,
        version: s.version,
        artboards: activeBuild.figmaConception.artboards.map((a) => ({
          name: `${a.code} ${a.name}`,
          width: a.width,
          height: a.height,
        })),
        colorTokens: activeBuild.figmaConception.colorTokens,
        chatPrompts: messages
          .filter((m) => m.role === "user")
          .map((m) => m.content),
      },
      null,
      2
    );

    const slug = `${s.brandName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "project"}-${Date.now().toString(36).slice(-4)}`;

    addLead({
      id: `lead-${Date.now()}`,
      slug,
      businessName: clientName.trim() || s.brandName,
      industry: s.industry,
      country: s.city === "Dubai" ? "UAE" : "Kuwait",
      city: s.city,
      branches: 1,
      websiteStatus: "outdated",
      source: `AI Workspace Builder (v${s.version})`,
      collectedAt: new Date().toISOString().slice(0, 10),
      stage: "interested",
      scores: { need: 30, weakness: 22, fit: 20, size: 14, reachability: 10 },
      recommendedServices: s.recommendedServices,
      selectedFeatures: s.recommendedFeatures,
      primaryColor: s.primaryColor,
      secondaryColor: s.secondaryColor,
      designStyle: s.style,
      opportunities: [
        {
          en: `Built live interactive site v${s.version} + Figma board (${s.sessionId})`,
          ar: `تم بناء موقع حي v${s.version} ولوحة Figma (${s.sessionId})`,
        },
      ],
      engagement: {
        previewVisits: 1,
        demoInteractions: versions.length + 2,
        quoteRequested: true,
        meetingBooked: false,
        lastActivity: "Just now",
      },
      contactInfo: clientContact.trim(),
      figmaBlueprintJson,
    });

    setShipped(true);
  };

  const handleOpenPrivateRoom = async () => {
    if (!activeBuild || openingRoom) return;
    setOpeningRoom(true);
    try {
      const firstUserBrief =
        messages.find((m) => m.role === "user")?.content ||
        activeBuild.spec.heroSubheadline ||
        activeBuild.spec.brandName;
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: activeBuild.spec.brandName,
          businessBrief: firstUserBrief,
          productType: activeBuild.spec.industry,
          creativeDirection,
          primaryColor: activeBuild.spec.primaryColor,
          secondaryColor: activeBuild.spec.secondaryColor,
          estimatedKwd: activeBuild.pricingKwd.totalSetup,
          timelineWeeks: `${activeBuild.pricingKwd.estimatedWeeks} Weeks`,
          features: activeBuild.spec.recommendedFeatures.slice(0, 6),
          previewHtml: activeBuild.previewHtml,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.slug) {
          router.push(`/room/${encodeURIComponent(data.slug)}`);
          return;
        }
      }
    } finally {
      setOpeningRoom(false);
    }
  };

  const activePricing =
    activeBuild &&
    (currency === "KWD" ? activeBuild.pricingKwd : activeBuild.pricingAed);

  const stageSteps = activeBuild
    ? [
        isAr ? "المرحلة 1: مراجعة تفاصيل التعديل..." : "Stage 1: Refining creative adjustment brief...",
        isAr ? "المرحلة 2: تحديث التكوين البصري والمكونات..." : "Stage 2: Updating layout & visual architecture...",
        isAr ? "تحديث الأبعاد للكمبيوتر والآيباد والموبايل..." : "Syncing PC, iPad & Phone dimensions...",
        isAr ? "تجهيز المعاينة البصرية..." : "Finalizing visual concept preview...",
      ]
    : [
        isAr ? "المرحلة 1: صياغة التوجه الإبداعي للمشروع..." : "Stage 1: Structuring creative direction & brief...",
        isAr ? "المرحلة 2: اختيار المراجع البصرية والصور المناسبة..." : "Stage 2: Curating visual references & imagery...",
        isAr ? "المرحلة 3: بناء التصور البصري للمشروع..." : "Stage 3: Composing visual concept architecture...",
        isAr ? "المرحلة 4: تجهيز العرض بأبعاد PC و iPad و Phone..." : "Stage 4: Preparing PC, iPad & Phone captures...",
      ];

  return (
    <div className="mx-auto max-w-[1600px] px-3 sm:px-5 pb-6 pt-4">
      {/* Top Private Concept Studio Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#FF9146]/20 bg-[#0D0806]/95 px-3.5 py-2.5 backdrop-blur-md">
        {/* Project & Version Time-Travel */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full shadow-[0_0_10px_currentColor]"
              style={{
                backgroundColor: activeBuild?.spec.primaryColor || "#FF9500",
                color: activeBuild?.spec.primaryColor || "#FF9500",
              }}
            />
            <span className="text-sm font-bold text-white">
              {activeBuild?.spec.brandName ||
                (isAr ? "استوديو التصور الخاص" : "Private Concept Studio")}
            </span>
          </div>

          {versions.length > 0 && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px] font-mono-tech">
              <History className="w-3 h-3 text-white/45 ms-1.5" />
              {versions.map((v, idx) => (
                <button
                  key={v.spec.version}
                  type="button"
                  onClick={() => setActiveVersionIdx(idx)}
                  className={`rounded-md px-2 py-0.5 transition cursor-pointer ${
                    idx === activeVersionIdx
                      ? "bg-[#FF4D00] text-white font-bold"
                      : "text-white/55 hover:text-white"
                  }`}
                >
                  v{v.spec.version}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setVersions([]);
              setActiveVersionIdx(-1);
              setInput("");
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/75 hover:border-[#FF9500]/60 hover:text-white transition cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{isAr ? "مشروع جديد" : "New"}</span>
          </button>
        </div>

        {/* Center Visual Preview Label */}
        <div className="hidden md:inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3.5 py-1.5 text-xs font-semibold text-white">
          <Monitor className="w-3.5 h-3.5 text-[#FF9500]" />
          <span>{isAr ? "معاينة بصرية (لقطات وفيديو)" : "Visual Snapshots & Screen Reel"}</span>
        </div>

        {/* Right: Estimate + Private Project Room + Ship CTA */}
        <div className="flex flex-wrap items-center gap-2">
          {activePricing && (
            <div className="hidden xl:block text-end me-1">
              <div className="font-mono-tech text-[10px] text-white/45">
                {isAr ? "التكلفة التقديرية" : "EST. PRODUCTION"}
              </div>
              <div className="text-xs font-bold text-[#F0BC88] font-mono-tech">
                {formatMoney(activePricing.totalSetup, currency)} · ~
                {activePricing.estimatedWeeks}w
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!activeBuild || openingRoom}
            onClick={() => void handleOpenPrivateRoom()}
            className="obs-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs disabled:opacity-40 cursor-pointer"
          >
            {openingRoom ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF9500]" />
            ) : (
              <DoorOpen className="w-3.5 h-3.5 text-[#FF9500]" />
            )}
            <span>
              {isAr ? "افتح غرفة المشروع الخاصة" : "Open Private Project Room"}
            </span>
          </button>

          <button
            type="button"
            disabled={!activeBuild}
            onClick={() => {
              setShipped(false);
              setShowShipModal(true);
            }}
            className="q8-cta-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs disabled:opacity-40 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? "نفّذ مع Q8 Tech Labs" : "Build With Q8 Tech Labs"}</span>
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="grid gap-3 lg:grid-cols-12 lg:h-[calc(100vh-158px)] lg:min-h-[640px]">
        {/* LEFT PANE: Private Concept Brief Studio */}
        <div className="lg:col-span-4 flex flex-col rounded-2xl border border-[#FF9146]/20 bg-[#0B0705]/95 overflow-hidden">
          {/* Studio Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#140B07]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF4D00] to-[#FF9500] text-white">
                <Terminal className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-xs font-bold text-white">
                  {isAr ? "استوديو التصور الخاص" : "Private Concept Studio"}
                </div>
                <div className="text-[10px] font-mono-tech">
                  {llmStatus.connected ? (
                    <span className="text-[#F0BC88]">
                      ● STUDIO ENGINE READY · KUWAIT
                    </span>
                  ) : llmStatus.checked ? (
                    <span className="text-[#FF9500]">
                      ● CONCEPT ENGINE READY
                    </span>
                  ) : (
                    <span className="text-white/45">Initializing Studio...</span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowImport((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/75 hover:border-[#FF9500]/60 hover:text-white transition cursor-pointer"
              title="Import Brand DNA from Website URL or Figma Link"
            >
              <Globe className="w-3 h-3 text-[#FF9500]" />
              <span>{isAr ? "استيراد" : "Import DNA"}</span>
            </button>
          </div>

          {/* Optional Compact Website / Figma DNA Importer */}
          {showImport && (
            <div className="border-b border-white/10 bg-[#12172A] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setImportMode("website")}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      importMode === "website"
                        ? "bg-[#751FFF] text-white font-semibold"
                        : "text-slate-400"
                    }`}
                  >
                    Website URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode("figma")}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      importMode === "figma"
                        ? "bg-[#751FFF] text-white font-semibold"
                        : "text-slate-400"
                    }`}
                  >
                    Figma Link
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowImport(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="url"
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                  placeholder={
                    importMode === "website"
                      ? "https://q8techstore.com"
                      : "https://www.figma.com/design/..."
                  }
                  className="flex-1 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="button"
                  onClick={() => void handleBrandImport()}
                  disabled={isImporting}
                  className="rounded-lg bg-[#00E5FF] px-3 py-1.5 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  {isImporting ? "..." : importMode === "website" ? "Scan" : "Sync"}
                </button>
              </div>
              {importError && (
                <div className="text-[11px] text-rose-300">{importError}</div>
              )}
            </div>
          )}

          {/* Chat Timeline */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-[280px]"
          >
            {messages.length === 0 && !isBuilding && (
              <div className="space-y-3 py-3">
                <div className="rounded-2xl border border-[#FF9500]/20 bg-[#160B06]/80 p-4 text-center">
                  <Sparkles className="w-5 h-5 text-[#FF9500] mx-auto mb-2" />
                  <h3 className="text-sm font-bold text-white">
                    {isAr
                      ? "كل مشروع استثنائي يبدأ برؤية واضحة"
                      : "Every extraordinary project starts with a vision."}
                  </h3>
                  <p className="text-xs text-white/65 mt-1">
                    {isAr
                      ? "شاركنا فكرة مشروعك واختر التوجه الإبداعي لمشاهدة تصور أولي قبل التنفيذ الكامل."
                      : "Tell us about yours, choose a creative direction below, and inspect an initial visual direction before full production."}
                  </p>
                </div>
                <div className="grid gap-1.5">
                  {STARTER_IDEAS.map((idea) => (
                    <button
                      key={idea.label.en}
                      type="button"
                      onClick={() => {
                        setProductType(idea.type);
                        void sendPrompt(idea.prompt, {
                          resetProject: true,
                          overrideType: idea.type,
                        });
                      }}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-start hover:border-[#FF9500]/55 hover:bg-[#FF4D00]/8 transition cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-white">
                        {idea.label[locale]}
                      </div>
                      <div className="text-[11px] text-white/50 line-clamp-1 mt-0.5">
                        {idea.prompt}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[94%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-[#FF4D00] to-[#FF9500] text-white"
                      : "border border-white/10 bg-[#150C08] text-white/85"
                  }`}
                >
                  {msg.role === "assistant" && msg.version && (
                    <div className="mb-2 flex items-center justify-between gap-2 pb-1.5 border-b border-white/10 font-mono-tech text-[10px]">
                      <span className="text-[#FF9500] font-bold">
                        CONCEPT v{msg.version} READY
                      </span>
                      {msg.generationMs && (
                        <span className="text-white/45">{msg.generationMs}ms</span>
                      )}
                    </div>
                  )}

                  <div>{msg.content}</div>

                  {/* Stage-1 Refined Creative Brief (Collapsible) */}
                  {msg.promptEnhancement?.wasEnhanced && (
                    <details className="mt-2.5 rounded-xl border border-[#FF9500]/25 bg-[#FF4D00]/[0.06] px-2.5 py-2 text-[11px]">
                      <summary className="cursor-pointer font-mono-tech text-[10px] font-semibold text-[#F0BC88] flex items-center justify-between gap-2 list-none">
                        <span>
                          ✦ {isAr ? "تفاصيل الموجز الإبداعي" : "Refined Creative Brief"}
                        </span>
                        <span className="text-white/45">
                          {msg.promptEnhancement.durationMs}ms
                        </span>
                      </summary>
                      <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
                        {msg.promptEnhancement.keyUpgrades.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {msg.promptEnhancement.keyUpgrades.map((u, idx) => (
                              <span
                                key={idx}
                                className="rounded-full bg-[#FF4D00]/20 border border-[#FF9500]/40 px-2 py-0.5 text-[9.5px] text-[#F0BC88]"
                              >
                                + {u}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="text-[10.5px] text-white/75 leading-relaxed">
                          {msg.promptEnhancement.enhancedPrompt}
                        </p>
                      </div>
                    </details>
                  )}

                  {/* Architecture Steps */}
                  {msg.fileSteps && msg.fileSteps.length > 0 && (
                    <div className="mt-2.5 space-y-1 pt-2 border-t border-white/10">
                      {msg.fileSteps.map((step, i) => (
                        <div
                          key={`${step.path}-${i}`}
                          className="flex items-center justify-between gap-2 rounded-lg bg-black/35 px-2.5 py-1.5 font-mono-tech text-[10px]"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <CheckCircle2 className="w-3 h-3 text-[#FF9500] shrink-0" />
                            <span className="rounded px-1 text-[9px] font-bold bg-[#FF4D00]/20 text-[#F0BC88]">
                              {step.action}
                            </span>
                            <span className="text-white/80 truncate">
                              {step.path}
                            </span>
                          </div>
                          <span className="text-white/40 shrink-0">
                            +{step.lines}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Live Progress Indicator */}
            {isBuilding && (
              <div className="rounded-2xl border border-[#FF9500]/30 bg-[#150B06] p-3 space-y-2">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#FF9500]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{isAr ? "جاري إعداد التصور البصري..." : "COMPOSING VISUAL CONCEPT..."}</span>
                </div>
                <div className="space-y-1">
                  {stageSteps.map((st, idx) => (
                    <div
                      key={st}
                      className={`flex items-center gap-2 text-[11px] ${
                        idx < liveStage
                          ? "text-[#F0BC88]"
                          : idx === liveStage
                          ? "text-white font-semibold"
                          : "text-white/40"
                      }`}
                    >
                      {idx < liveStage ? (
                        <CheckCircle2 className="w-3 h-3 shrink-0 text-[#FF9500]" />
                      ) : idx === liveStage ? (
                        <Loader2 className="w-3 h-3 animate-spin shrink-0 text-[#FF9500]" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-white/25 ms-1" />
                      )}
                      <span>{st}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Follow-Up Edit Chips */}
          {activeBuild && !isBuilding && (
            <div className="px-3 py-2 border-t border-white/10 bg-[#0E0806]">
              <div className="flex flex-wrap items-center gap-1.5">
                {FOLLOWUP_CHIPS.map((chip) => (
                  <button
                    key={chip.label.en}
                    type="button"
                    onClick={() => void sendPrompt(chip.prompt)}
                    className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-white/75 hover:border-[#FF9500]/60 hover:text-white transition cursor-pointer"
                  >
                    {chip.label[locale]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Composer Footer with 4 Creative Directions + Product Type Selector */}
          <div className="p-3 border-t border-white/10 bg-[#120A07] space-y-2.5">
            {/* Creative Direction Selector */}
            <div className="space-y-1">
              <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[#FF9500]">
                {isAr ? "التوجه الإبداعي" : "CREATIVE DIRECTION"}
              </div>
              <div className="grid grid-cols-2 gap-1">
                {CREATIVE_DIRECTIONS.map((dir) => (
                  <button
                    key={dir.id}
                    type="button"
                    onClick={() => setCreativeDirection(dir.id)}
                    className={`rounded-lg border px-2 py-1 text-[10px] font-medium text-start truncate transition cursor-pointer ${
                      creativeDirection === dir.id
                        ? "border-[#FF9500] bg-[#FF4D00]/20 text-white font-semibold"
                        : "border-white/10 bg-black/35 text-white/60 hover:text-white"
                    }`}
                  >
                    {isAr ? dir.ar : dir.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1">
                {PRODUCT_TYPES.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setProductType(pt.id)}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                      productType === pt.id
                        ? "bg-[#FF4D00] text-white font-semibold"
                        : "bg-white/[0.05] text-white/60 hover:text-white"
                    }`}
                  >
                    {pt.label[locale]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAutoEnhance((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono-tech text-[9.5px] transition cursor-pointer ${
                  autoEnhance
                    ? "border-[#FF9500]/50 bg-[#FF4D00]/12 text-[#F0BC88]"
                    : "border-white/10 bg-white/[0.03] text-white/40"
                }`}
                title="Automatically refine project brief structure before generating concept"
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>{autoEnhance ? "Brief Refiner: ON" : "Brief Refiner: OFF"}</span>
              </button>
            </div>
            <div className="flex items-end gap-2 rounded-xl border border-white/15 bg-black/45 p-2 focus-within:border-[#FF9500]/75 transition">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendPrompt(input);
                  }
                }}
                rows={2}
                placeholder={
                  activeBuild
                    ? isAr
                      ? "اطلب أي تعديل على التصور... (مثلاً: خليه فاتح، زيد قسم الباقات، بدل اللون)"
                      : "Refine your direction... (e.g. 'light mode', 'add pricing', 'rename to Aura')"
                    : isAr
                    ? "شاركنا رؤية مشروعك... (مثال: مطعم فاخر أو متجر إلكتروني في الكويت)"
                    : "Tell us about your vision... (e.g. flagship restaurant or commerce platform in Kuwait)"
                }
                className="flex-1 resize-none bg-transparent px-1.5 py-1 text-xs text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void sendPrompt(input)}
                disabled={isBuilding || !input.trim()}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-[#FF4D00] to-[#FF9500] text-white shadow hover:brightness-110 disabled:opacity-40 transition cursor-pointer"
                aria-label="Explore My Vision"
              >
                {isBuilding ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANE: Visual Concept Stage */}
        <div
          className={
            isFullscreenBrowser
              ? "fixed inset-0 z-[100] flex flex-col bg-[#060504]"
              : "lg:col-span-8 flex flex-col rounded-2xl border border-[#FF9146]/20 bg-[#0A0705] overflow-hidden shadow-2xl min-h-[580px]"
          }
        >
          {/* Top Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-white/10 bg-[#140B07]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF4D00]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF9500]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#F0BC88]/80" />
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/40 px-3 py-1 font-mono-tech text-[11px] text-white/70 truncate max-w-[240px] sm:max-w-[360px]">
                <Lock className="w-3 h-3 text-[#FF9500] shrink-0" />
                <span className="truncate">
                  {activeBuild
                    ? `concept.q8tech.labs/${activeBuild.spec.brandName
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")}/v${activeBuild.spec.version}`
                    : "concept.q8tech.labs/studio"}
                </span>
              </div>
              {isFullscreenBrowser && versions.length > 0 && (
                <div className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px] font-mono-tech">
                  {versions.map((v, idx) => (
                    <button
                      key={v.spec.version}
                      type="button"
                      onClick={() => setActiveVersionIdx(idx)}
                      className={`rounded-md px-2 py-0.5 transition cursor-pointer ${
                        idx === activeVersionIdx
                          ? "bg-[#FF4D00] text-white font-bold"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      v{v.spec.version}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {activeBuild && (
                <button
                  type="button"
                  onClick={() => setShowDeckModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#190E09] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#FF9500] transition cursor-pointer"
                  title={isAr ? "تصدير التصميم كسلايدر PDF (16:9)" : "Open 16:9 UI Pitch-Deck Slider & Export PDF"}
                >
                  <Presentation className="w-3.5 h-3.5 text-[#FF9500]" />
                  <span>{isAr ? "سلايدر PDF" : "UI Deck PDF"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFullscreenBrowser((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  isFullscreenBrowser
                    ? "border-[#FF9500]/70 bg-[#FF4D00]/20 text-[#F0BC88]"
                    : "border-white/15 bg-white/[0.06] text-white hover:border-[#FF9500]/60"
                }`}
                title={isFullscreenBrowser ? "Exit Fullscreen (Esc)" : "Open Fullscreen Visual Showcase"}
              >
                {isFullscreenBrowser ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>{isAr ? "العودة للموجز" : "Back to Studio"}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{isAr ? "ملء الشاشة" : "Fullscreen"}</span>
                  </>
                )}
              </button>
              <span className="hidden md:inline-flex items-center gap-1 rounded-md border border-[#FF9500]/35 bg-[#FF4D00]/12 px-2 py-1 font-mono-tech text-[10px] text-[#F0BC88]">
                <Lock className="w-3 h-3" />
                CONCEPT PREVIEW
              </span>
            </div>
          </div>

          {/* Non-Interactive Visual Snapshot & Screen-Record Reel Stage (PC / iPad / Phone) */}
          <div className="flex-1 overflow-auto bg-[var(--bg-void)] relative flex flex-col">
            {!activeBuild ? (
              <div className="flex flex-1 min-h-[500px] items-center justify-center p-8 text-center">
                <div className="space-y-3 max-w-md">
                  {isBuilding ? (
                    <>
                      <Loader2 className="w-8 h-8 animate-spin text-[#FF9500] mx-auto" />
                      <p className="text-sm font-semibold text-white">
                        {isAr
                          ? "جاري إعداد التصور البصري للكمبيوتر والآيباد والموبايل..."
                          : "Composing your initial visual concept across PC, iPad & Phone..."}
                      </p>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-8 h-8 text-[#FF9500] mx-auto" />
                      <p className="font-display text-base uppercase text-white">
                        {isAr
                          ? "استوديو التصور الخاص · Q8 TECH LABS"
                          : "PRIVATE CONCEPT STUDIO · Q8 TECH LABS"}
                      </p>
                      <p className="text-xs text-white/65 leading-relaxed">
                        {isAr
                          ? "شاركنا وصف مشروعك واختر التوجه الإبداعي لمشاهدة لقطات ثابتة وتسجيل عرض آلي بأبعاد الكمبيوتر والآيباد والموبايل، ثم احفظه في غرفة مشروعك الخاصة."
                          : "Describe your website, platform, mobile app, or POS on the left — inspect locked visual captures across PC, iPad & Phone, then save directly to your Private Project Room."}
                      </p>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <VisualConceptViewer
                html={activeBuild.previewHtml}
                brandName={activeBuild.spec.brandName}
                version={activeBuild.spec.version}
                device={conceptDevice}
                onDeviceChange={setConceptDevice}
                isAr={isAr}
                isFullscreen={isFullscreenBrowser}
              />
            )}
          </div>
        </div>
      </div>

      {/* Ship / Request Production Modal */}
      {showShipModal && activeBuild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0F1320] p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowShipModal(false)}
              className="absolute top-4 end-4 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {shipped ? (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-lg font-bold text-white">
                  {isAr ? "تم إرسال مشروعك بنجاح!" : "Project Blueprint Received!"}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isAr
                    ? `تم حفظ الإصدار v${activeBuild.spec.version} وتصميم Figma (${activeBuild.spec.sessionId}) لفريق Q8 Tech Labs. سنتواصل معك فوراً.`
                    : `Version v${activeBuild.spec.version} and its Figma Blueprint (${activeBuild.spec.sessionId}) are saved for our engineering team.`}
                </p>
                <button
                  type="button"
                  onClick={() => setShowShipModal(false)}
                  className="rounded-xl bg-white/10 px-5 py-2 text-xs font-semibold text-white hover:bg-white/20"
                >
                  {isAr ? "إغلاق" : "Done"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className="font-mono text-[11px] text-[#00E5FF]">
                    {activeBuild.spec.brandName} · v{activeBuild.spec.version} ·{" "}
                    {activeBuild.spec.sessionId}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    {isAr
                      ? "خلّي VR Mania تبنيلك المشروع الحقيقي"
                      : "Let VR Mania Ship Your Real Product"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {isAr
                      ? "فريقنا سيستورد هذا التصميم مباشرة في Figma ويبدأ التطوير الحقيقي (Backend, POS, Payments, App Store)."
                      : "Our team opens your exact v" +
                        activeBuild.spec.version +
                        " blueprint directly in Figma and delivers the real production system."}
                  </p>
                </div>

                {activePricing && (
                  <div className="rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">
                      {isAr ? "التكلفة التقديرية:" : "Estimated Build:"}
                    </span>
                    <span className="font-mono font-bold text-[#00E5FF]">
                      {formatMoney(activePricing.totalSetup, currency)} · ~
                      {activePricing.estimatedWeeks}w
                    </span>
                  </div>
                )}

                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={isAr ? "اسمك أو اسم الشركة" : "Your name or company"}
                    className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                  />
                  <input
                    type="text"
                    value={clientContact}
                    onChange={(e) => setClientContact(e.target.value)}
                    placeholder={
                      isAr
                        ? "رقم واتساب (+965 / +971) أو الإيميل"
                        : "WhatsApp (+965 / +971) or Email"
                    }
                    className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleShipProject}
                  disabled={!clientContact.trim()}
                  className="w-full rounded-xl bg-gradient-to-r from-[#751FFF] to-[#00E5FF] py-3 text-sm font-bold text-white disabled:opacity-40 hover:brightness-110 transition cursor-pointer"
                >
                  {isAr ? "إرسال التصميم وبدء التنفيذ" : "Send Blueprint & Get Roadmap"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Interactive 16:9 UI Pitch-Deck Slider & PDF Exporter */}
      {showDeckModal && activeBuild && (
        <UiDeckSliderModal
          build={activeBuild}
          currency={currency}
          isAr={isAr}
          onClose={() => setShowDeckModal(false)}
          onRequestProduction={() => {
            setShipped(false);
            setShowShipModal(true);
          }}
        />
      )}
    </div>
  );
}
