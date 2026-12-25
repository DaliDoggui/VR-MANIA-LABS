"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  FileCode2,
  Globe,
  History,
  Layers,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Monitor,
  Plus,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Tablet,
  Terminal,
  X,
} from "lucide-react";
import { FigmaConceptionBoard } from "@/components/FigmaConceptionBoard";
import type {
  AiSiteBuildResponse,
  BuildFileStep,
  GeneratedSiteSpec,
} from "@/lib/ai-site-builder";
import type { ProductAppType } from "@/lib/llm-coder";
import type { PromptEnhancementResult } from "@/lib/prompt-architect";
import { usePlatform } from "@/lib/platform-store";
import { formatMoney } from "@/lib/pricing-engine";
import type { ForgePrototypeAST, OnlineInspirationRef } from "@/types/forge";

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
  { id: "auto", label: { en: "Auto AI", ar: "تلقائي" } },
  { id: "website", label: { en: "Website", ar: "موقع" } },
  { id: "saas", label: { en: "SaaS App", ar: "منصة SaaS" } },
  { id: "mobile-app", label: { en: "Mobile App", ar: "تطبيق موبايل" } },
  { id: "ecommerce", label: { en: "E-Commerce", ar: "متجر" } },
  { id: "pos-system", label: { en: "POS System", ar: "نظام POS" } },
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
    label: { en: "Exotic Car Rental Website", ar: "موقع تأجير سيارات فاخرة" },
    type: "website",
    prompt:
      "Build a luxury exotic car rental website in Dubai called APEX MOTORS featuring Lamborghini, Ferrari, and Porsche with HD photos, daily AED price filter, and booking drawer",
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

type RightTab = "preview" | "figma" | "research";
type DeviceMode = "desktop" | "tablet" | "mobile";

function adaptToFigmaPrototype(
  build: AiSiteBuildResponse
): ForgePrototypeAST {
  const s = build.spec;
  return {
    sessionId: s.sessionId,
    signedToken: "protected",
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    generatedBy: "vrmania-neural-compiler",
    generationMs: build.generationMs,
    promptUsed: build.searchQuery,
    searchQuery: build.searchQuery,
    onlineReferences: build.onlineReferences,
    agentTrace: [],
    figmaConception: build.figmaConception,
    brand: {
      name: s.brandName,
      industry: s.industry,
      city: s.city,
      designStyle: s.style,
      theme: s.theme,
      primaryColor: s.primaryColor,
      secondaryColor: s.secondaryColor,
      surfaceColor: s.theme === "light" ? "#FFFFFF" : "#0F1320",
      tagline: { en: s.heroBadge, ar: s.heroBadge },
      heroHeadline: { en: s.heroHeadline, ar: s.heroHeadline },
      heroSubheadline: { en: s.heroSubheadline, ar: s.heroSubheadline },
      primaryCta: { en: s.primaryCta, ar: s.primaryCta },
      secondaryCta: { en: s.secondaryCta, ar: s.secondaryCta },
      metrics: s.stats.map((st) => ({
        value: st.value,
        label: { en: st.label, ar: st.label },
      })),
    },
    interactiveMode:
      s.interactiveMode === "cart" ? "commerce_cart" : "booking_scheduler",
    catalogTitle: { en: s.catalogTitle, ar: s.catalogTitle },
    items: s.items.slice(0, 4).map((i) => ({
      id: i.id,
      name: { en: i.title, ar: i.title },
      description: { en: i.description, ar: i.description },
      priceKwd: parseFloat(i.price.replace(/[^0-9.]/g, "")) || 15,
      tag: { en: i.badge, ar: i.badge },
      durationOrMeta: i.meta,
    })),
    bookingSlots: s.bookingSlots,
    dashboardKpis: [
      { label: { en: "Live Daily Revenue", ar: "إيرادات اليوم" }, value: "1,480 KWD", delta: "+28%" },
      { label: { en: "Direct Orders", ar: "طلبات مباشرة" }, value: "76%", delta: "+19%" },
      { label: { en: "VIP Members", ar: "أعضاء VIP" }, value: "3,410", delta: "+320" },
    ],
    recommendedServices: s.recommendedServices,
    recommendedFeatures: s.recommendedFeatures,
    xrayAnnotations: {
      hero: { moduleCode: "MOD-01", layer: "Edge RSC", techSpec: "60 FPS", featureId: "web-custom-ui", setupKwd: 280 },
      interactive: { moduleCode: "MOD-02", layer: "Realtime", techSpec: "Live Filter", featureId: "rest-online-order", setupKwd: 260 },
      checkout: { moduleCode: "MOD-03", layer: "Payments", techSpec: "KNET", featureId: "ecom-payments", setupKwd: 190 },
      dashboard: { moduleCode: "MOD-04", layer: "POS", techSpec: "Sync", featureId: "pos-sales", setupKwd: 380 },
    },
    pricingKwd: build.pricingKwd,
    pricingAed: build.pricingAed,
  };
}

export function AiWorkspaceBuilder() {
  const searchParams = useSearchParams();
  const { locale, currency, addLead } = usePlatform();
  const isAr = locale === "ar";

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [versions, setVersions] = useState<
    (AiSiteBuildResponse & { resolvedImages?: Record<string, string> })[]
  >([]);
  const [activeVersionIdx, setActiveVersionIdx] = useState<number>(-1);
  const [onlineRefs, setOnlineRefs] = useState<OnlineInspirationRef[]>([]);

  const [isBuilding, setIsBuilding] = useState(false);
  const [liveStage, setLiveStage] = useState(0);
  const [rightTab, setRightTab] = useState<RightTab>("preview");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [productType, setProductType] = useState<ProductAppType>("auto");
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
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [shipped, setShipped] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const didInitRef = useRef(false);

  const activeBuild =
    activeVersionIdx >= 0 ? versions[activeVersionIdx] ?? null : null;

  const figmaAdapter = useMemo(
    () => (activeBuild ? adaptToFigmaPrototype(activeBuild) : null),
    [activeBuild]
  );

  useEffect(() => {
    const el = chatContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isBuilding]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreenBrowser) {
        setIsFullscreenBrowser(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreenBrowser]);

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

    try {
      const res = await fetch("/api/ai/build-site", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: clean,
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
        setDevice("mobile");
      } else if (options?.resetProject && data.productType) {
        setDevice("desktop");
      }

      if (data.llmProvider) {
        setLlmStatus({
          checked: true,
          connected: true,
          provider: data.llmProvider,
        });
      }

      if (data.onlineReferences && data.onlineReferences.length > 0) {
        setOnlineRefs(data.onlineReferences);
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
      setRightTab("preview");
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

  const activePricing =
    activeBuild &&
    (currency === "KWD" ? activeBuild.pricingKwd : activeBuild.pricingAed);

  const stageSteps = activeBuild
    ? [
        isAr ? "المرحلة 1: مهندس الـ Prompt يحسّن طلب التعديل..." : "Stage 1: AI Prompt Architect refining edit brief...",
        isAr ? "المرحلة 2: تحديث الكود والمكونات الحية..." : "Stage 2: AI Engineer updating live components...",
        isAr ? "مزامنة لوحة Figma..." : "Syncing Figma Conception Board...",
        isAr ? "تحديث المتصفح المدمج..." : "Hot-reloading Built-In Browser...",
      ]
    : [
        isAr ? "المرحلة 1: AI Prompt Architect يعيد صياغة فكرتك باحترافية..." : "Stage 1: AI Prompt Architect reformulating your prompt...",
        isAr ? "المرحلة 2: البحث أونلاين وجلب صور HD حقيقية..." : "Stage 2: Searching inspiration & fetching HD photos...",
        isAr ? "المرحلة 3: برمجة المنتج التفاعلي الكامل..." : "Stage 3: AI Engineer coding interactive product...",
        isAr ? "المرحلة 4: تشغيل المتصفح المدمج ولوحة Figma..." : "Stage 4: Launching Built-In Browser & Figma Board...",
      ];

  return (
    <div className="mx-auto max-w-[1600px] px-3 sm:px-5 pb-6 pt-2">
      {/* Top IDE Workspace Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#0D101B]/95 px-3.5 py-2.5 backdrop-blur-md">
        {/* Project & Version Time-Travel */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full shadow-[0_0_10px_currentColor]"
              style={{
                backgroundColor: activeBuild?.spec.primaryColor || "#00E5FF",
                color: activeBuild?.spec.primaryColor || "#00E5FF",
              }}
            />
            <span className="text-sm font-bold text-white">
              {activeBuild?.spec.brandName || (isAr ? "مشروع جديد" : "New AI Project")}
            </span>
          </div>

          {versions.length > 0 && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px] font-mono">
              <History className="w-3 h-3 text-slate-400 ms-1.5" />
              {versions.map((v, idx) => (
                <button
                  key={v.spec.version}
                  type="button"
                  onClick={() => setActiveVersionIdx(idx)}
                  className={`rounded-md px-2 py-0.5 transition cursor-pointer ${
                    idx === activeVersionIdx
                      ? "bg-[#751FFF] text-white font-bold"
                      : "text-slate-400 hover:text-white"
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
              setOnlineRefs([]);
              setInput("");
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300 hover:border-[#00E5FF]/50 hover:text-white transition cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{isAr ? "مشروع جديد" : "New"}</span>
          </button>
        </div>

        {/* Center Stage View Switcher */}
        <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
          <button
            type="button"
            onClick={() => setRightTab("preview")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              rightTab === "preview"
                ? "bg-[#751FFF] text-white shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            {isAr ? "المعاينة الحية" : "Live Preview"}
          </button>
          <button
            type="button"
            onClick={() => setRightTab("figma")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              rightTab === "figma"
                ? "bg-[#751FFF] text-white shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {isAr ? "لوحة Figma" : "Figma Board"}
          </button>
          <button
            type="button"
            onClick={() => setRightTab("research")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              rightTab === "research"
                ? "bg-[#751FFF] text-white shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            {isAr ? "الملفات والبحث" : "Files & Research"}
          </button>
        </div>

        {/* Right: Estimate + Ship CTA */}
        <div className="flex items-center gap-2.5">
          {activePricing && (
            <div className="hidden xl:block text-end">
              <div className="font-mono text-[10px] text-slate-400">
                {isAr ? "التكلفة التقديرية" : "EST. PRODUCTION"}
              </div>
              <div className="text-xs font-bold text-white font-mono">
                {formatMoney(activePricing.totalSetup, currency)} · ~
                {activePricing.estimatedWeeks}w
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!activeBuild}
            onClick={() => {
              setShipped(false);
              setShowShipModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#751FFF] via-[#0066FF] to-[#00E5FF] px-4 py-2 text-xs font-bold text-white shadow-lg hover:brightness-110 disabled:opacity-40 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? "نفّذ مع VR Mania" : "Ship With VR Mania"}</span>
          </button>
        </div>
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="grid gap-3 lg:grid-cols-12 lg:h-[calc(100vh-158px)] lg:min-h-[640px]">
        {/* LEFT PANE: Conversational AI Software Engineer Chat */}
        <div className="lg:col-span-4 flex flex-col rounded-2xl border border-white/10 bg-[#0B0E18]/95 overflow-hidden">
          {/* Chat Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#101423]">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#751FFF] to-[#00E5FF] text-white">
                <Terminal className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-xs font-bold text-white">
                  {isAr ? "مهندس الذكاء الاصطناعي" : "VR Mania AI Engineer"}
                </div>
                <div className="text-[10px] font-mono">
                  {llmStatus.connected ? (
                    <span className="text-emerald-400">
                      ● LIVE LLM: {llmStatus.provider}
                    </span>
                  ) : llmStatus.checked ? (
                    <span className="text-cyan-300">
                      ● AI STUDIO READY · PROMPT-TO-PRODUCT
                    </span>
                  ) : (
                    <span className="text-slate-400">Connecting AI Studio...</span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowImport((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300 hover:border-[#00E5FF]/50 hover:text-white transition cursor-pointer"
              title="Import Brand DNA from Website URL or Figma Link"
            >
              <Globe className="w-3 h-3 text-[#00E5FF]" />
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
              <div className="space-y-3 py-4">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center">
                  <Sparkles className="w-6 h-6 text-[#00E5FF] mx-auto mb-2" />
                  <h3 className="text-sm font-bold text-white">
                    {isAr ? "ماذا تريد أن نبني اليوم؟" : "What should we build today?"}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {isAr
                      ? "اكتب فكرتك كأنك تتحدث مع مبرمج، وسأبني لك الموقع الحي وتصميم Figma فوراً."
                      : "Prompt me like your senior engineer — I'll research online, build the live site, and iterate on every message."}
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
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-start hover:border-[#00E5FF]/50 hover:bg-white/[0.06] transition cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-white">
                        {idea.label[locale]}
                      </div>
                      <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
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
                      ? "bg-gradient-to-r from-[#751FFF] to-[#0066FF] text-white"
                      : "border border-white/10 bg-[#121626] text-slate-200"
                  }`}
                >
                  {msg.role === "assistant" && msg.version && (
                    <div className="mb-2 flex items-center justify-between gap-2 pb-1.5 border-b border-white/10 font-mono text-[10px]">
                      <span className="text-[#00E5FF] font-bold">
                        BUILD v{msg.version} COMPLETE
                      </span>
                      {msg.generationMs && (
                        <span className="text-slate-400">{msg.generationMs}ms</span>
                      )}
                    </div>
                  )}

                  <div>{msg.content}</div>

                  {/* Stage-1 Reformulated Prompt Preview (Collapsible) */}
                  {msg.promptEnhancement?.wasEnhanced && (
                    <details className="mt-2.5 rounded-xl border border-[#00E5FF]/25 bg-[#00E5FF]/[0.05] px-2.5 py-2 text-[11px]">
                      <summary className="cursor-pointer font-mono text-[10px] font-semibold text-[#00E5FF] flex items-center justify-between gap-2 list-none">
                        <span>
                          ✦ {isAr ? "الـ Prompt المحسّن (AI Architect)" : "Refined Prompt · AI Architect"}
                        </span>
                        <span className="text-slate-400">
                          {msg.promptEnhancement.durationMs}ms
                        </span>
                      </summary>
                      <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
                        <div className="font-mono text-[9.5px] text-slate-400">
                          MODEL: {msg.promptEnhancement.architectModel}
                        </div>
                        {msg.promptEnhancement.keyUpgrades.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {msg.promptEnhancement.keyUpgrades.map((u, idx) => (
                              <span
                                key={idx}
                                className="rounded-full bg-[#751FFF]/25 border border-[#751FFF]/40 px-2 py-0.5 text-[9.5px] text-purple-200"
                              >
                                + {u}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="text-[10.5px] text-slate-300 leading-relaxed">
                          {msg.promptEnhancement.enhancedPrompt}
                        </p>
                      </div>
                    </details>
                  )}

                  {/* Real File Execution Diff Cards */}
                  {msg.fileSteps && msg.fileSteps.length > 0 && (
                    <div className="mt-2.5 space-y-1 pt-2 border-t border-white/10">
                      {msg.fileSteps.map((step, i) => (
                        <div
                          key={`${step.path}-${i}`}
                          className="flex items-center justify-between gap-2 rounded-lg bg-black/35 px-2.5 py-1.5 font-mono text-[10px]"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span
                              className={`rounded px-1 text-[9px] font-bold ${
                                step.action === "CREATE"
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : step.action === "UPDATE"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-cyan-500/20 text-cyan-300"
                              }`}
                            >
                              {step.action}
                            </span>
                            <span className="text-slate-200 truncate">
                              {step.path}
                            </span>
                          </div>
                          <span className="text-slate-500 shrink-0">
                            +{step.lines}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Live Streaming Build Progress Indicator */}
            {isBuilding && (
              <div className="rounded-2xl border border-[#00E5FF]/30 bg-[#0F1526] p-3 space-y-2">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[#00E5FF]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{isAr ? "جاري التنفيذ الحي..." : "AI ENGINEER BUILDING..."}</span>
                </div>
                <div className="space-y-1">
                  {stageSteps.map((st, idx) => (
                    <div
                      key={st}
                      className={`flex items-center gap-2 text-[11px] ${
                        idx < liveStage
                          ? "text-emerald-300"
                          : idx === liveStage
                          ? "text-white font-semibold"
                          : "text-slate-500"
                      }`}
                    >
                      {idx < liveStage ? (
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                      ) : idx === liveStage ? (
                        <Loader2 className="w-3 h-3 animate-spin shrink-0 text-[#00E5FF]" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-600 ms-1" />
                      )}
                      <span>{st}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Follow-Up Edit Chips (Shown when a site is live) */}
          {activeBuild && !isBuilding && (
            <div className="px-3 py-2 border-t border-white/10 bg-[#0D111D]">
              <div className="flex flex-wrap items-center gap-1.5">
                {FOLLOWUP_CHIPS.map((chip) => (
                  <button
                    key={chip.label.en}
                    type="button"
                    onClick={() => void sendPrompt(chip.prompt)}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-slate-300 hover:border-[#00E5FF]/60 hover:text-white transition cursor-pointer"
                  >
                    {chip.label[locale]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Input Footer with Product Type Selector (Web / SaaS / Mobile / E-Com / POS) */}
          <div className="p-3 border-t border-white/10 bg-[#0F1322] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1">
                {PRODUCT_TYPES.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setProductType(pt.id)}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                      productType === pt.id
                        ? "bg-[#751FFF] text-white font-semibold"
                        : "bg-white/[0.04] text-slate-400 hover:text-white"
                    }`}
                  >
                    {pt.label[locale]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAutoEnhance((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[9.5px] transition cursor-pointer ${
                  autoEnhance
                    ? "border-[#00E5FF]/50 bg-[#00E5FF]/10 text-[#00E5FF]"
                    : "border-white/10 bg-white/[0.03] text-slate-500"
                }`}
                title="AI Prompt Architect reformulates your prompt before coding for higher accuracy"
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>{autoEnhance ? "Architect: ON" : "Architect: OFF"}</span>
              </button>
            </div>
            <div className="flex items-end gap-2 rounded-xl border border-white/15 bg-black/40 p-2 focus-within:border-[#00E5FF]/60 transition">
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
                      ? "اطلب أي تعديل حي... (مثلاً: خليه فاتح، زيد قسم الباقات، بدل اللون للأخضر)"
                      : "Ask AI to edit anything... (e.g. 'light mode', 'add pricing', 'rename to Aura')"
                    : isAr
                    ? "اوصف الموقع أو التطبيق اللي تحب نبنيوه..."
                    : "Describe the website or app you want to build..."
                }
                className="flex-1 resize-none bg-transparent px-1.5 py-1 text-xs text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void sendPrompt(input)}
                disabled={isBuilding || !input.trim()}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-[#751FFF] to-[#00E5FF] text-white shadow hover:brightness-110 disabled:opacity-40 transition cursor-pointer"
                aria-label="Send prompt"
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

        {/* RIGHT PANE: Pure Built-In Preview Browser (Supports True Fullscreen Mode!) */}
        <div
          className={
            isFullscreenBrowser
              ? "fixed inset-0 z-[100] flex flex-col bg-[#06080E]"
              : "lg:col-span-8 flex flex-col rounded-2xl border border-white/10 bg-[#090B13] overflow-hidden shadow-2xl min-h-[580px]"
          }
        >
          {/* Built-In Browser Top Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-white/10 bg-[#111524]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/40 px-3 py-1 font-mono text-[11px] text-slate-300 truncate max-w-[240px] sm:max-w-[360px]">
                <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">
                  {activeBuild
                    ? `preview.vrmania.labs/${activeBuild.spec.brandName
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")}/v${activeBuild.spec.version}`
                    : "preview.vrmania.labs/ready"}
                </span>
              </div>
              {isFullscreenBrowser && versions.length > 0 && (
                <div className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px] font-mono">
                  {versions.map((v, idx) => (
                    <button
                      key={v.spec.version}
                      type="button"
                      onClick={() => setActiveVersionIdx(idx)}
                      className={`rounded-md px-2 py-0.5 transition cursor-pointer ${
                        idx === activeVersionIdx
                          ? "bg-[#751FFF] text-white font-bold"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      v{v.spec.version}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {rightTab === "preview" ? (
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-0.5 text-xs">
                  {(
                    [
                      { id: "desktop", icon: Monitor, label: "Desktop" },
                      { id: "tablet", icon: Tablet, label: "Tablet" },
                      { id: "mobile", icon: Smartphone, label: "Mobile" },
                    ] as const
                  ).map((d) => {
                    const Icon = d.icon;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDevice(d.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition cursor-pointer ${
                          device === d.id
                            ? "bg-white/15 text-white"
                            : "text-slate-400 hover:text-white"
                        }`}
                        title={d.label}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setIsFullscreenBrowser((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    isFullscreenBrowser
                      ? "border-[#00E5FF]/60 bg-[#00E5FF]/15 text-[#00E5FF]"
                      : "border-white/15 bg-white/[0.06] text-white hover:border-[#00E5FF]/60"
                  }`}
                  title={isFullscreenBrowser ? "Exit Fullscreen Browser (Esc)" : "Open Pure Fullscreen Built-In Browser"}
                >
                  {isFullscreenBrowser ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>{isAr ? "العودة للشات" : "Back to Chat"}</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{isAr ? "ملء الشاشة" : "Fullscreen"}</span>
                    </>
                  )}
                </button>
                <span className="hidden md:inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 font-mono text-[10px] text-emerald-300">
                  <Lock className="w-3 h-3" />
                  INSPECT ONLY
                </span>
              </div>
            ) : (
              <span className="font-mono text-[10px] text-[#00E5FF]">
                {rightTab === "figma" ? "FIGMA AUTO-LAYOUT CANVAS" : "PROTECTED ARCHITECTURE"}
              </span>
            )}
          </div>

          {/* Stage Content Area */}
          <div className="flex-1 overflow-auto bg-[#06080E] relative">
            {!activeBuild ? (
              <div className="flex h-full min-h-[500px] items-center justify-center p-8 text-center">
                <div className="space-y-2.5 max-w-sm">
                  {isBuilding ? (
                    <>
                      <Loader2 className="w-8 h-8 animate-spin text-[#00E5FF] mx-auto" />
                      <p className="text-sm font-semibold text-white">
                        {isAr
                          ? "الذكاء الاصطناعي يكتب موقعك ويجلب الصور HD الآن..."
                          : "Live AI is coding your website & fetching HD photos..."}
                      </p>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-8 h-8 text-[#00E5FF] mx-auto" />
                      <p className="text-sm font-semibold text-white">
                        {isAr
                          ? "جاهز لبناء أي فكرة تكتبها"
                          : "Ready to build anything you prompt"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {isAr
                          ? "اكتب فكرتك في الشات على اليسار وسيبنيها الذكاء الاصطناعي بالكامل مع صور HD حقيقية."
                          : "Describe any website or app in the chat on the left — the AI will build it complete with real HD photography."}
                      </p>
                    </>
                  )}
                </div>
              </div>
            ) : rightTab === "preview" ? (
              <div
                className={`flex justify-center h-full ${
                  isFullscreenBrowser
                    ? device === "desktop"
                      ? "p-0"
                      : "p-4 bg-[#05070D]"
                    : device === "desktop"
                    ? "min-h-[560px] p-0"
                    : "min-h-[560px] p-3 bg-[#05070D]"
                }`}
              >
                <iframe
                  key={`${activeBuild.spec.sessionId}-v${activeBuild.spec.version}`}
                  title={`${activeBuild.spec.brandName} Live Interactive Preview`}
                  sandbox="allow-scripts"
                  srcDoc={activeBuild.previewHtml}
                  className={`h-full bg-black transition-all duration-300 ${
                    isFullscreenBrowser ? "min-h-[calc(100vh-48px)]" : "min-h-[560px]"
                  } ${
                    device === "desktop"
                      ? "w-full border-0"
                      : device === "tablet"
                      ? "w-[768px] max-w-full rounded-2xl border-4 border-slate-800 shadow-2xl"
                      : "w-[390px] max-w-full rounded-[32px] border-[6px] border-slate-800 shadow-2xl"
                  }`}
                />
              </div>
            ) : rightTab === "figma" && figmaAdapter ? (
              <div className="p-4">
                <FigmaConceptionBoard prototype={figmaAdapter} locale={locale} />
              </div>
            ) : (
              <div className="p-5 space-y-5">
                {/* Online Inspiration References */}
                {onlineRefs.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs text-[#00E5FF] mb-3">
                      <Search className="w-3.5 h-3.5" />
                      <span>
                        {isAr
                          ? "مراجع الإلهام المكتشفة أونلاين"
                          : "LIVE ONLINE DESIGN INSPIRATION"}
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {onlineRefs.map((ref) => (
                        <div
                          key={ref.domain}
                          className="rounded-xl border border-white/10 bg-[#101423] p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between text-[11px] font-mono">
                            <span className="text-[#00E5FF] truncate">{ref.domain}</span>
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-white"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                          <div className="text-xs font-bold text-white line-clamp-1">
                            {ref.title}
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed">
                            {ref.designTakeaway[locale]}
                          </p>
                          <div className="flex items-center gap-1.5 pt-1">
                            {ref.extractedColors.map((hex) => (
                              <span
                                key={hex}
                                className="h-3.5 w-3.5 rounded-full border border-white/20"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Protected Architecture File Tree (Zero Raw Code Theft) */}
                <div className="rounded-2xl border border-white/10 bg-[#0E1220] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#13182A] text-xs">
                    <span className="inline-flex items-center gap-2 font-mono text-white">
                      <FileCode2 className="w-4 h-4 text-[#00E5FF]" />
                      {activeBuild.spec.brandName} · Protected Source Tree
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 font-mono text-[10px] text-amber-300">
                      <Lock className="w-3 h-3" />
                      EXPORT LOCKED · INSPECT ONLY
                    </span>
                  </div>

                  <div className="grid md:grid-cols-12">
                    <div className="md:col-span-5 border-b md:border-b-0 md:border-e border-white/10 p-3 space-y-1.5 font-mono text-[11px]">
                      {activeBuild.fileSteps.map((f, i) => (
                        <div
                          key={`${f.path}-${i}`}
                          className="rounded-lg bg-white/[0.03] px-2.5 py-2 border border-white/5"
                        >
                          <div className="text-white truncate">{f.path}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {f.summary}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="md:col-span-7 relative p-4 select-none overflow-hidden">
                      <pre className="text-[11px] font-mono text-slate-400 blur-[4px] opacity-60 pointer-events-none leading-6">
{`export default function ${activeBuild.spec.brandName.replace(/[^A-Za-z]/g, "") || "App"}() {
  const theme = { primary: "${activeBuild.spec.primaryColor}", mode: "${activeBuild.spec.theme}" };
  const sections = ${JSON.stringify(activeBuild.spec.sections)};
  // VR Mania Labs Protected Runtime Compiler v${activeBuild.spec.version}
  return <ProductionEdgeRuntime tokens={theme} sections={sections} />;
}`}
                      </pre>
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090C16]/65 backdrop-blur-[1px] p-5 text-center">
                        <Lock className="w-7 h-7 text-[#00E5FF] mb-2" />
                        <div className="text-sm font-bold text-white">
                          {isAr
                            ? "الكود المصدري وملفات Figma محمية"
                            : "Source Code & Figma Files Protected"}
                        </div>
                        <p className="text-xs text-slate-300 mt-1 max-w-xs">
                          {isAr
                            ? "يمكنك تجربة الموقع وتعديله بالـ Prompt بحرية كاملة هنا. يتم تسليم الكود الكامل وملف Figma عند بدء التنفيذ مع VR Mania Labs."
                            : "Inspect and iterate freely live right here. Full production codebase & editable Figma files unlock when you build with VR Mania Labs."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShipped(false);
                            setShowShipModal(true);
                          }}
                          className="mt-3 rounded-full bg-gradient-to-r from-[#751FFF] to-[#00E5FF] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                        >
                          {isAr ? "اطلب التنفيذ الكامل" : "Build Production Version →"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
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
                    ? `تم حفظ الإصدار v${activeBuild.spec.version} وتصميم Figma (${activeBuild.spec.sessionId}) لفريق VR Mania Labs. سنتواصل معك فوراً.`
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
    </div>
  );
}
