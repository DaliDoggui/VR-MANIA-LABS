"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Figma,
  Globe,
  Layers,
  Loader2,
  Lock,
  Monitor,
  ScanSearch,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { FigmaConceptionBoard } from "@/components/FigmaConceptionBoard";
import { PrototypeStageRenderer } from "@/components/PrototypeStageRenderer";
import { usePlatform } from "@/lib/platform-store";
import { formatMoney } from "@/lib/pricing-engine";
import type { ForgePrototypeAST } from "@/types/forge";

const STARTER_PROMPTS = [
  {
    label: { en: "Luxury Café & POS", ar: "كافيه فاخر + POS" },
    prompt:
      "Build a luxury specialty coffee & dessert brand called Velvet Roast in Kuwait with dark gold aesthetic, direct QR menu ordering, and cloud POS",
  },
  {
    label: { en: "Dubai Real Estate", ar: "عقارات فاخرة دبي" },
    prompt:
      "Create a minimalist luxury real estate portal for Horizon Estates in Dubai with seafront villas, private viewing booking, and sleek dark theme",
  },
  {
    label: { en: "Modern Tech Store", ar: "متجر إلكترونيات" },
    prompt:
      "Build a high-speed electronics e-commerce store for Pulse Tech in Kuwait with neon cyan accent, KNET express checkout, and live inventory",
  },
  {
    label: { en: "Aesthetic Clinic App", ar: "عيادة تجميل وحجز" },
    prompt:
      "Design an elegant beauty & aesthetic clinic booking platform for Maison Aura in Dubai with rose gold accents, instant slot booking, and VIP loyalty",
  },
];

const AGENT_PIPELINE_STAGES = [
  {
    en: "Searching online for live design inspiration...",
    ar: "جاري البحث أونلاين عن أحدث مراجع التصميم...",
  },
  {
    en: "Extracting color palettes & UX patterns from live sites...",
    ar: "استخلاص الألوان وأنماط تجربة المستخدم من المواقع...",
  },
  {
    en: "Designing Figma Conception Board (Desktop, Mobile & POS)...",
    ar: "تصميم لوحة Figma الكاملة (ويب، موبايل، لوحة تحكم)...",
  },
  {
    en: "Building clickable interactive prototype...",
    ar: "برمجة وبناء النموذج التفاعلي القابل للتجربة...",
  },
];

type StudioTab = "prototype" | "figma" | "research";
type ViewportMode = "desktop" | "mobile";

export function PromptStudio() {
  const router = useRouter();
  const { locale: lang, currency, updateBuilder, addLead } = usePlatform();
  const isAr = lang === "ar";

  const [prompt, setPrompt] = useState(STARTER_PROMPTS[0].prompt);
  const [prototype, setPrototype] = useState<ForgePrototypeAST | null>(null);
  const [isForging, setIsForging] = useState(false);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<StudioTab>("prototype");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [xrayMode, setXrayMode] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  // Optional 1-click Website / Figma brand importer (hidden by default to keep UI clean)
  const [showImport, setShowImport] = useState(false);
  const [importMode, setImportMode] = useState<"website" | "figma">("website");
  const [importUrl, setImportUrl] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [importNote, setImportNote] = useState<string | null>(null);

  // Simple post-wow conversion modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [requestSent, setRequestSent] = useState(false);

  const didAutoRun = useRef(false);

  const runPromptForge = async (overrides?: {
    prompt?: string;
    businessName?: string;
    primaryColor?: string;
    secondaryColor?: string;
  }) => {
    const finalPrompt = (overrides?.prompt ?? prompt).trim();
    if (!finalPrompt) return;

    setIsForging(true);
    setError(null);
    setActiveStageIdx(0);

    const t1 = setTimeout(() => setActiveStageIdx(1), 450);
    const t2 = setTimeout(() => setActiveStageIdx(2), 1050);
    const t3 = setTimeout(() => setActiveStageIdx(3), 1650);

    try {
      const res = await fetch("/api/ai/forge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          businessName: overrides?.businessName,
          primaryColor: overrides?.primaryColor,
          secondaryColor: overrides?.secondaryColor,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not generate prototype.");
        return;
      }
      setPrototype(data as ForgePrototypeAST);
      setActiveTab("prototype");
    } catch {
      setError(
        isAr
          ? "حدث خطأ مؤقت في الاتصال. يرجى المحاولة مرة أخرى."
          : "Temporary connection error. Please try again."
      );
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setIsForging(false);
    }
  };

  useEffect(() => {
    if (didAutoRun.current) return;
    didAutoRun.current = true;
    void runPromptForge({ prompt: STARTER_PROMPTS[0].prompt });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBrandImport = async () => {
    if (!importUrl.trim()) return;
    setIsImporting(true);
    setError(null);
    setImportNote(null);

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
        setError(data.error || "Import failed.");
        return;
      }

      const nextPrompt =
        importMode === "website"
          ? `Redesign ${data.brandName} (${data.domain}) into a modern 2026 high-conversion platform: ${data.description || ""}`
          : `Build an interactive web & mobile platform from Figma design "${data.fileName}" with frames: ${(data.frameNames || []).slice(0, 4).join(", ")}`;

      setPrompt(nextPrompt);
      setImportNote(
        importMode === "website"
          ? `Imported ${data.domain} (${data.primaryColor})`
          : `Synced Figma "${data.fileName}" (${data.primaryColor})`
      );
      setShowImport(false);
      await runPromptForge({
        prompt: nextPrompt,
        businessName: importMode === "website" ? data.brandName : data.fileName,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
      });
    } catch {
      setError("Could not reach importer endpoint.");
    } finally {
      setIsImporting(false);
    }
  };

  const saveBlueprintLead = (name: string, contact: string) => {
    if (!prototype || !contact.trim()) return;

    const figmaBlueprintJson = JSON.stringify(
      {
        brandName: prototype.brand.name,
        headline: prototype.brand.heroHeadline.en,
        subheadline: prototype.brand.heroSubheadline.en,
        primaryColor: prototype.brand.primaryColor,
        secondaryColor: prototype.brand.secondaryColor,
        theme: prototype.brand.theme,
        artboards: prototype.figmaConception.artboards.map((a) => ({
          name: `${a.code} ${a.name}`,
          width: a.width,
          height: a.height,
        })),
        colorTokens: prototype.figmaConception.colorTokens,
        prompt: prototype.promptUsed,
      },
      null,
      2
    );

    const slug = `${prototype.brand.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "client"}-${Date.now().toString(36).slice(-4)}`;

    addLead({
      id: `lead-${Date.now()}`,
      slug,
      businessName: name.trim() || prototype.brand.name,
      industry: prototype.brand.industry,
      country: prototype.brand.city === "Dubai" ? "UAE" : "Kuwait",
      city: prototype.brand.city,
      branches: Number(prototype.brand.metrics[1]?.value) || 1,
      websiteStatus: "outdated",
      source: "AI Prompt Studio (Prototype + Figma)",
      collectedAt: new Date().toISOString().slice(0, 10),
      stage: "interested",
      scores: { need: 29, weakness: 22, fit: 20, size: 13, reachability: 10 },
      recommendedServices: prototype.recommendedServices,
      selectedFeatures: prototype.recommendedFeatures,
      primaryColor: prototype.brand.primaryColor,
      secondaryColor: prototype.brand.secondaryColor,
      designStyle: prototype.brand.designStyle,
      opportunities: [
        {
          en: `Generated live prototype & Figma conception (${prototype.sessionId})`,
          ar: `تم إنشاء نموذج حي وتصميم Figma (${prototype.sessionId})`,
        },
      ],
      engagement: {
        previewVisits: 1,
        demoInteractions: 3,
        quoteRequested: true,
        meetingBooked: false,
        lastActivity: "Just now",
      },
      contactInfo: contact.trim(),
      figmaBlueprintJson,
    });
  };

  const handleSubmitProjectRequest = () => {
    if (!prototype || !clientContact.trim()) return;
    saveBlueprintLead(clientName, clientContact);
    setUnlocked(true);
    setRequestSent(true);
  };

  const handleOpenInBuilder = () => {
    if (!prototype) return;
    updateBuilder({
      businessName: prototype.brand.name,
      industry: prototype.brand.industry,
      primaryColor: prototype.brand.primaryColor,
      secondaryColor: prototype.brand.secondaryColor,
      designStyle: prototype.brand.designStyle,
      previewTheme: prototype.brand.theme,
      selectedServices: prototype.recommendedServices,
      selectedFeatures: prototype.recommendedFeatures,
    });
    router.push("/builder");
  };

  const activePricing =
    prototype && (currency === "KWD" ? prototype.pricingKwd : prototype.pricingAed);

  return (
    <section
      id="studio"
      className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16"
    >
      {/* Clean Minimal Headline */}
      <div className="text-center max-w-3xl mx-auto mb-7">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-slate-300 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>
            {isAr
              ? "بحث حي أونلاين · تصميم Figma · نموذج تفاعلي فوري"
              : "Live Web Research · Figma Conception · Interactive Prototype"}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
          {isAr
            ? "اوصف مشروعك… والذكاء الاصطناعي يبنيه قدامك."
            : "Describe what you want to build."}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-400">
          {isAr
            ? "يبحث أونلاين عن أفضل الإلهامات، يصمم لوحة Figma كاملة، ويبني لك نموذجاً تفاعلياً حقيقياً في ثوانٍ."
            : "Our AI searches the live web for design inspiration, creates a full Figma conception board, and builds a clickable prototype in seconds."}
        </p>
      </div>

      {/* Single Iconic Prompt Box (Lovable / v0 Style) */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="rounded-2xl border border-white/15 bg-[#0F121D]/90 backdrop-blur-md p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.45)] focus-within:border-[#00E5FF]/60 transition">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void runPromptForge();
              }
            }}
            rows={2}
            placeholder={
              isAr
                ? "مثال: ابني لي موقع وتطبيق لمطعم سوشي فاخر في الكويت باللون الذهبي والأسود مع منيو QR..."
                : "e.g. Build a luxury sushi restaurant website & QR ordering app in Kuwait with dark gold aesthetic..."
            }
            className="w-full resize-none bg-transparent px-3 py-2 text-sm sm:text-base text-white placeholder:text-slate-500 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 px-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item.label.en}
                  type="button"
                  onClick={() => {
                    setPrompt(item.prompt);
                    void runPromptForge({ prompt: item.prompt });
                  }}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300 hover:border-[#00E5FF]/50 hover:text-white transition"
                >
                  {item.label[lang]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void runPromptForge()}
              disabled={isForging}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#751FFF] via-[#0066FF] to-[#00E5FF] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
            >
              {isForging ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isAr ? "جاري البناء..." : "Building..."}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {isAr ? "إنشاء بالذكاء الاصطناعي" : "Create with AI"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Optional Collapsible Website / Figma Importer — Zero Visual Clutter */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
          <button
            type="button"
            onClick={() => setShowImport((v) => !v)}
            className="inline-flex items-center gap-1.5 hover:text-[#00E5FF] transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? "هل لديك موقع حالي أو رابط Figma تريد استلهام الهوية منه؟"
                : "Have an existing website or Figma link to import brand DNA?"}
            </span>
          </button>

          {importNote && (
            <span className="inline-flex items-center gap-1 text-emerald-400 font-mono text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {importNote}
            </span>
          )}
        </div>

        {showImport && (
          <div className="mt-2 rounded-xl border border-white/10 bg-[#0E111B] p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="inline-flex rounded-lg border border-white/10 bg-black/30 p-0.5 text-xs shrink-0">
              <button
                type="button"
                onClick={() => setImportMode("website")}
                className={`px-3 py-1.5 rounded-md transition ${
                  importMode === "website"
                    ? "bg-[#751FFF] text-white font-semibold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Website
              </button>
              <button
                type="button"
                onClick={() => setImportMode("figma")}
                className={`px-3 py-1.5 rounded-md transition ${
                  importMode === "figma"
                    ? "bg-[#751FFF] text-white font-semibold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Figma
              </button>
            </div>
            <input
              type="url"
              value={importUrl}
              onChange={(e) => setImportUrl(e.target.value)}
              placeholder={
                importMode === "website"
                  ? "https://q8techstore.com"
                  : "https://www.figma.com/design/..."
              }
              className="flex-1 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
            />
            <button
              type="button"
              onClick={() => void handleBrandImport()}
              disabled={isImporting}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold text-white transition cursor-pointer"
            >
              {isImporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : importMode === "website" ? (
                <Globe className="w-3.5 h-3.5 text-[#00E5FF]" />
              ) : (
                <Figma className="w-3.5 h-3.5 text-purple-300" />
              )}
              {importMode === "website"
                ? isAr
                  ? "استخراج"
                  : "Extract"
                : isAr
                ? "مزامنة"
                : "Sync"}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
      </div>

      {/* Live AI Agent Execution Pipeline (Real-time progress while building OR compact trace bar once built) */}
      {isForging && (
        <div className="max-w-4xl mx-auto mb-6 rounded-2xl border border-[#00E5FF]/25 bg-[#0C101B] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#00E5FF]">
            <Terminal className="w-4 h-4 animate-pulse" />
            <span>VR MANIA AI AGENT · LIVE BUILD SESSION</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {AGENT_PIPELINE_STAGES.map((st, idx) => {
              const done = idx < activeStageIdx;
              const current = idx === activeStageIdx;
              return (
                <div
                  key={st.en}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs border transition ${
                    current
                      ? "border-[#00E5FF]/50 bg-[#00E5FF]/10 text-white"
                      : done
                      ? "border-emerald-500/25 bg-emerald-500/5 text-emerald-300"
                      : "border-white/5 bg-white/[0.02] text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : current ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-[#00E5FF]" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-slate-600 shrink-0" />
                  )}
                  <span className="truncate">{st[lang]}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Clean Output Stage: 3 Tabs (Interactive Prototype | Figma Conception | Online Research) */}
      {prototype && (
        <div className="rounded-3xl border border-white/10 bg-[#0B0E17]/90 overflow-hidden shadow-2xl">
          {/* Clean Studio Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-white/10 bg-[#101422]">
            {/* 3 Primary View Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-black/40 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab("prototype")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "prototype"
                    ? "bg-[#751FFF] text-white shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isAr ? "النموذج التفاعلي" : "Interactive Prototype"}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("figma")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "figma"
                    ? "bg-[#751FFF] text-white shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {isAr ? "تصميم Figma" : "Figma Conception"}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("research")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === "research"
                    ? "bg-[#751FFF] text-white shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                {isAr
                  ? `بحث أونلاين (${prototype.onlineReferences.length})`
                  : `Online Research (${prototype.onlineReferences.length})`}
              </button>
            </div>

            {/* Viewport & X-Ray controls (shown on prototype tab) */}
            {activeTab === "prototype" ? (
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-white/10 bg-black/40 p-0.5 text-xs">
                  {(
                    [
                      { id: "desktop", icon: Monitor, label: "Desktop" },
                      { id: "mobile", icon: Smartphone, label: "Mobile" },
                    ] as const
                  ).map((v) => {
                    const Icon = v.icon;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setViewport(v.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition cursor-pointer ${
                          viewport === v.id
                            ? "bg-white/15 text-white font-semibold"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{v.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setXrayMode((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    xrayMode
                      ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                      : "border-white/10 bg-black/30 text-slate-300 hover:text-white"
                  }`}
                >
                  <ScanSearch className="w-3.5 h-3.5" />
                  <span>X-Ray</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <Cpu className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>
                  {prototype.brand.name} · {prototype.generationMs}ms
                </span>
              </div>
            )}
          </div>

          {/* Compact Live Inspiration Strip */}
          {prototype.onlineReferences.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2 border-b border-white/5 bg-white/[0.02] text-[11px] text-slate-400">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[#00E5FF]">
                  {isAr ? "إلهام حي أونلاين:" : "INSPIRED ONLINE BY:"}
                </span>
                {prototype.onlineReferences.map((ref) => (
                  <button
                    key={ref.domain}
                    type="button"
                    onClick={() => setActiveTab("research")}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-slate-200 hover:border-[#00E5FF]/50 transition cursor-pointer"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: ref.extractedColors[0] || "#00E5FF",
                      }}
                    />
                    {ref.domain}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-emerald-400">
                <Lock className="w-3 h-3" />
                {isAr ? "معاينة محمية · بدون تحميل" : "INSPECT ONLY · ZERO EXPORT"}
              </span>
            </div>
          )}

          {/* Active Tab Content */}
          <div className="p-4 sm:p-6">
            {activeTab === "prototype" && (
              <PrototypeStageRenderer
                prototype={prototype}
                locale={lang}
                currency={currency}
                viewport={viewport}
                previewTheme={prototype.brand.theme}
                xrayMode={xrayMode}
                logoDataUrl={null}
                unlocked={unlocked}
                onUnlockLead={(contact) => {
                  saveBlueprintLead(prototype.brand.name, contact);
                  setUnlocked(true);
                }}
              />
            )}

            {activeTab === "figma" && (
              <FigmaConceptionBoard prototype={prototype} locale={lang} />
            )}

            {activeTab === "research" && (
              <div className="space-y-5">
                {/* Real Agent Trace */}
                <div className="rounded-2xl border border-white/10 bg-[#0E1220] p-4">
                  <div className="flex items-center justify-between text-xs font-mono text-[#00E5FF] mb-3">
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5" />
                      {isAr ? "سجل عمل الذكاء الاصطناعي" : "AI CREATION AGENT LOG"}
                    </span>
                    <span className="text-slate-400">
                      Query: &ldquo;{prototype.searchQuery}&rdquo;
                    </span>
                  </div>
                  <div className="space-y-2">
                    {prototype.agentTrace.map((step) => (
                      <div
                        key={step.phase}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-3 py-2 text-xs border border-white/5"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="font-semibold text-white">
                            {step.label[lang]}
                          </span>
                          <span className="text-slate-400 truncate">
                            — {step.detail}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-400 shrink-0">
                          {step.durationMs}ms
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Discovered Online References */}
                <div className="grid md:grid-cols-3 gap-4">
                  {prototype.onlineReferences.map((ref) => (
                    <div
                      key={ref.domain}
                      className="rounded-2xl border border-white/10 bg-[#101423] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-xs text-[#00E5FF] truncate">
                            {ref.domain}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-mono ${
                              ref.liveFetched
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                : "bg-white/5 text-slate-400 border border-white/10"
                            }`}
                          >
                            {ref.liveFetched ? "LIVE SCRAPED" : "BENCHMARK"}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white mb-1.5 line-clamp-2">
                          {ref.title}
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed mb-3">
                          {ref.designTakeaway[lang]}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
                        <div className="flex items-center gap-1.5">
                          {ref.extractedColors.map((hex) => (
                            <span
                              key={hex}
                              title={hex}
                              className="h-4 w-4 rounded-full border border-white/25"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-[#00E5FF] transition"
                        >
                          {isAr ? "فتح" : "Visit"}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Clean Bottom Conversion Strip */}
          {activePricing && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t border-white/10 bg-[#0E1220]">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  {isAr
                    ? "التكلفة التقديرية للتنفيذ الكامل"
                    : "ESTIMATED PRODUCTION BUILD"}
                </div>
                <div className="text-base sm:text-lg font-bold text-white">
                  {formatMoney(activePricing.totalSetup, currency)}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    + {formatMoney(activePricing.totalMonthly, currency)}/mo · ~
                    {activePricing.estimatedWeeks}{" "}
                    {isAr ? "أسابيع" : "weeks"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenInBuilder}
                  className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-white/35 hover:text-white transition cursor-pointer"
                >
                  {isAr ? "تخصيص المميزات" : "Customize Scope"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRequestSent(false);
                    setShowRequestModal(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#751FFF] to-[#00E5FF] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg hover:brightness-110 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {isAr
                    ? "نفّذ هذا المشروع مع VR Mania"
                    : "Build This With VR Mania"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Simple 2-Field Project Request Modal (Saves Lead + Figma Plugin Blueprint to CRM) */}
      {showRequestModal && prototype && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0F121E] p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowRequestModal(false)}
              className="absolute top-4 end-4 rounded-lg p-1 text-slate-400 hover:text-white"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {requestSent ? (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-lg font-bold text-white">
                  {isAr
                    ? "تم إرسال التصميم لفريق VR Mania!"
                    : "Blueprint Sent to VR Mania Team!"}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isAr
                    ? `تم حفظ النموذج التفاعلي وتصميم Figma (${prototype.sessionId}) بنجاح. سنتواصل معك خلال ساعات.`
                    : `Your prototype & Figma Conception (${prototype.sessionId}) are saved for our engineering team. We will reach out shortly.`}
                </p>
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="mt-2 rounded-xl bg-white/10 px-5 py-2 text-xs font-semibold text-white hover:bg-white/20"
                >
                  {isAr ? "إغلاق" : "Done"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className="text-[11px] font-mono text-[#00E5FF]">
                    SESSION {prototype.sessionId}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    {isAr
                      ? `ابدأ تنفيذ ${prototype.brand.name}`
                      : `Turn ${prototype.brand.name} Into Reality`}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {isAr
                      ? "اترك رقم واتساب أو بريدك وسنفتح هذا التصميم مباشرة في Figma ونرسل لك العرض الرسمي."
                      : "Leave your WhatsApp or email. Our team imports this blueprint directly into Figma and sends your official roadmap."}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={
                      isAr ? "اسمك أو اسم الشركة" : "Your name or company"
                    }
                    className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                  />
                  <input
                    type="text"
                    value={clientContact}
                    onChange={(e) => setClientContact(e.target.value)}
                    placeholder={
                      isAr
                        ? "رقم واتساب (+965 / +971) أو البريد الإلكتروني"
                        : "WhatsApp (+965 / +971) or Email"
                    }
                    className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSubmitProjectRequest}
                  disabled={!clientContact.trim()}
                  className="w-full rounded-xl bg-gradient-to-r from-[#751FFF] to-[#00E5FF] py-3 text-sm font-bold text-white disabled:opacity-50 hover:brightness-110 transition cursor-pointer"
                >
                  {isAr ? "إرسال الطلب والبدء" : "Send Blueprint & Request Quote"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
