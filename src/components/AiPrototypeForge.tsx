"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Figma,
  Globe,
  Layers,
  Loader2,
  Lock,
  Monitor,
  Moon,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Terminal,
  Upload,
  Wand2,
} from "lucide-react";
import { DESIGN_STYLES } from "@/data/catalog";
import { formatMoney } from "@/lib/pricing-engine";
import { usePlatform } from "@/lib/platform-store";
import { PrototypeStageRenderer } from "@/components/PrototypeStageRenderer";
import type { ForgePrototypeAST } from "@/types/forge";
import type { DesignStyleId, Locale, ThemeMode } from "@/types/platform";

const PRESETS = [
  {
    label: { en: "Kuwait Luxury Dining", ar: "مطعم فاخر بالكويت" },
    name: "Saffron House Kuwait",
    vision:
      "Upscale 3-branch restaurant & specialty café in Kuwait City with commission-free online ordering, live POS & loyalty wallet.",
    style: "luxury" as DesignStyleId,
    branches: 3,
  },
  {
    label: { en: "Dubai Aesthetic Clinic", ar: "عيادة تجميل بدبي" },
    name: "Maison Lumière Clinic",
    vision:
      "VIP dermatology & beauty clinic in Dubai needing 24/7 specialist appointment booking, WhatsApp reminders & patient portal.",
    style: "elegant" as DesignStyleId,
    branches: 2,
  },
  {
    label: { en: "VR & Gaming Arena", ar: "مركز ترفيه وألعاب VR" },
    name: "Apex Cyber Arena",
    vision:
      "Next-gen entertainment & VR simulator venue with online QR tickets, timed session management & group party passes.",
    style: "futuristic" as DesignStyleId,
    branches: 2,
  },
  {
    label: { en: "Gulf Real Estate", ar: "تطوير عقاري فاخر" },
    name: "Horizon Gulf Estates",
    vision:
      "Luxury real estate developer showcasing seafront penthouses & commercial towers with private viewing booking & broker CRM.",
    style: "corporate" as DesignStyleId,
    branches: 1,
  },
];

const TELEMETRY_LINES = [
  "[01/05] Parsing business DNA, GCC market & sector workflows...",
  "[02/05] Synthesizing brand palette, typography & bilingual AR/EN copy...",
  "[03/05] Compiling clickable multi-page AST (Home · Interactive · POS/BI)...",
  "[04/05] Binding modules to deterministic KWD / AED Pricing Engine...",
  "[05/05] Sealing anti-theft viewport (Signed TTL + Forensic Watermark)...",
];

function extractLogoAccent(dataUrl: string, cb: (hex: string) => void) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = 20;
    c.height = 20;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, 20, 20);
    const d = ctx.getImageData(0, 0, 20, 20).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 120) continue;
      const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
      if (lum < 30 || lum > 235) continue;
      r += d[i];
      g += d[i + 1];
      b += d[i + 2];
      n++;
    }
    if (n > 0) {
      const hex = (v: number) =>
        Math.round(v / n)
          .toString(16)
          .padStart(2, "0");
      cb(`#${hex(r)}${hex(g)}${hex(b)}`);
    }
  };
  img.src = dataUrl;
}

export function AiPrototypeForge({ fullPage = false }: { fullPage?: boolean }) {
  const router = useRouter();
  const { locale, currency, updateBuilder, addLead } = usePlatform();

  const [businessName, setBusinessName] = useState(PRESETS[0].name);
  const [visionPrompt, setVisionPrompt] = useState(PRESETS[0].vision);
  const [designStyle, setDesignStyle] = useState<DesignStyleId>(PRESETS[0].style);
  const [branches, setBranches] = useState<number>(PRESETS[0].branches);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [customColor, setCustomColor] = useState<string>("");
  const [customSecondary, setCustomSecondary] = useState<string>("");

  // Brand DNA Importer (Free Website URL + Cached Figma File Sync)
  const [importMode, setImportMode] = useState<"website" | "figma">("website");
  const [importUrl, setImportUrl] = useState("");
  const [importingDna, setImportingDna] = useState(false);
  const [dnaBadge, setDnaBadge] = useState<string | null>(null);

  const [prototype, setPrototype] = useState<ForgePrototypeAST | null>(null);
  const [forging, setForging] = useState(false);
  const [telemetryStep, setTelemetryStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive Stage Controls
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [previewTheme, setPreviewTheme] = useState<ThemeMode>("dark");
  const [previewLocale, setPreviewLocale] = useState<Locale>(locale);
  const [xrayMode, setXrayMode] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [ttlSeconds, setTtlSeconds] = useState(1800);

  useEffect(() => {
    setPreviewLocale(locale);
  }, [locale]);

  // Auto-forge initial flagship prototype on first mount so visitors see live magic immediately
  useEffect(() => {
    runForge({
      name: PRESETS[0].name,
      vision: PRESETS[0].vision,
      style: PRESETS[0].style,
      branchCount: PRESETS[0].branches,
      instant: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live 30-min signed session countdown timer
  useEffect(() => {
    if (!prototype) return;
    setTtlSeconds(1800);
    const id = setInterval(() => {
      setTtlSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [prototype]);

  const runForge = async (override?: {
    name: string;
    vision: string;
    style: DesignStyleId;
    branchCount: number;
    primary?: string;
    secondary?: string;
    instant?: boolean;
  }) => {
    const targetName = override?.name ?? businessName;
    const targetVision = override?.vision ?? visionPrompt;
    const targetStyle = override?.style ?? designStyle;
    const targetBranches = override?.branchCount ?? branches;
    const targetPrimary = override?.primary ?? (customColor || undefined);
    const targetSecondary = override?.secondary ?? (customSecondary || undefined);

    setErrorMsg(null);
    setForging(true);
    setTelemetryStep(1);
    setUnlocked(false);
    setCreatedSlug(null);

    const stepTimer = override?.instant
      ? null
      : setInterval(() => {
          setTelemetryStep((s) => (s < TELEMETRY_LINES.length ? s + 1 : s));
        }, 240);

    try {
      const [res] = await Promise.all([
        fetch("/api/ai/forge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            businessName: targetName,
            visionPrompt: targetVision,
            designStyle: targetStyle,
            primaryColor: targetPrimary,
            secondaryColor: targetSecondary,
            theme: previewTheme,
            branches: targetBranches,
          }),
        }),
        override?.instant
          ? Promise.resolve()
          : new Promise((r) => setTimeout(r, 1250)),
      ]);

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not forge prototype.");
      } else {
        setPrototype(data as ForgePrototypeAST);
      }
    } catch {
      setErrorMsg("Network error while compiling AI prototype.");
    } finally {
      if (stepTimer) clearInterval(stepTimer);
      setTelemetryStep(TELEMETRY_LINES.length);
      setForging(false);
    }
  };

  const handleImportDna = async () => {
    if (!importUrl.trim()) return;
    setErrorMsg(null);
    setDnaBadge(null);
    setImportingDna(true);
    try {
      const endpoint =
        importMode === "website" ? "/api/brand/extract" : "/api/figma/extract";
      const payload =
        importMode === "website"
          ? { url: importUrl.trim() }
          : { figmaUrl: importUrl.trim() };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to extract brand DNA.");
        return;
      }

      if (importMode === "website") {
        setBusinessName(data.businessName);
        setVisionPrompt(data.visionPrompt);
        setCustomColor(data.primaryColor);
        setCustomSecondary(data.secondaryColor);
        setDnaBadge(
          `Website DNA: ${data.domain} (${data.primaryColor} · ${data.ttfbMs}ms)`
        );
        await runForge({
          name: data.businessName,
          vision: data.visionPrompt,
          style: designStyle,
          branchCount: branches,
          primary: data.primaryColor,
          secondary: data.secondaryColor,
        });
      } else {
        const vision = `Figma Design System "${data.fileName}" (${
          (data.frames || []).slice(0, 4).join(", ") || "Custom UI"
        }) — interactive multi-page build.`;
        setBusinessName(data.fileName);
        setVisionPrompt(vision);
        setCustomColor(data.primaryColor);
        setCustomSecondary(data.secondaryColor);
        setDnaBadge(
          `Figma Synced${data.fromCache ? " (Cached · 0 quota)" : ""}: ${
            data.fileName
          } (${data.primaryColor})`
        );
        await runForge({
          name: data.fileName,
          vision,
          style: designStyle,
          branchCount: branches,
          primary: data.primaryColor,
          secondary: data.secondaryColor,
        });
      }
    } catch {
      setErrorMsg("Network error while extracting brand DNA.");
    } finally {
      setImportingDna(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runForge();
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setLogoDataUrl(url);
      extractLogoAccent(url, (hex) => setCustomColor(hex));
    };
    reader.readAsDataURL(file);
  };

  const handleUnlockLead = (contact: string) => {
    if (!prototype) return;
    setUnlocked(true);
    const slug =
      prototype.brand.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      prototype.sessionId.slice(-4).toLowerCase();

    addLead({
      id: `forge-${Date.now()}`,
      slug,
      businessName: prototype.brand.name,
      industry: prototype.brand.industry,
      country: prototype.brand.city === "Dubai" || prototype.brand.city === "Abu Dhabi" ? "UAE" : "Kuwait",
      city: prototype.brand.city,
      branches,
      websiteStatus: "outdated",
      source: `Live AI Forge (${contact})`,
      collectedAt: new Date().toISOString().slice(0, 10),
      stage: "interested",
      scores: { need: 30, weakness: 22, fit: 20, size: 12, reachability: 10 },
      recommendedServices: prototype.recommendedServices,
      selectedFeatures: prototype.recommendedFeatures,
      primaryColor: prototype.brand.primaryColor,
      secondaryColor: prototype.brand.secondaryColor,
      designStyle: prototype.brand.designStyle,
      opportunities: [
        {
          en: `AI-forged ${prototype.brand.designStyle} ecosystem unlocked by ${contact}`,
          ar: `نموذج ذكاء اصطناعي مخصص تم فتحه وتأكيده عبر ${contact}`,
        },
      ],
      engagement: {
        previewVisits: 1,
        demoInteractions: 4,
        quoteRequested: true,
        meetingBooked: false,
        lastActivity: "Just now (AI Forge)",
      },
    });
    setCreatedSlug(slug);
  };

  const transferToBuilder = () => {
    if (!prototype) return;
    updateBuilder({
      businessName: prototype.brand.name,
      industry: prototype.brand.industry,
      branches,
      selectedServices: prototype.recommendedServices,
      selectedFeatures: prototype.recommendedFeatures,
      primaryColor: prototype.brand.primaryColor,
      secondaryColor: prototype.brand.secondaryColor,
      designStyle: prototype.brand.designStyle,
      logoDataUrl,
      previewTheme,
    });
    router.push("/builder");
  };

  const mins = String(Math.floor(ttlSeconds / 60)).padStart(2, "0");
  const secs = String(ttlSeconds % 60).padStart(2, "0");

  const activePricing = prototype
    ? currency === "KWD"
      ? prototype.pricingKwd
      : prototype.pricingAed
    : null;

  return (
    <section
      id="ai-forge"
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && ["s", "u", "p"].includes(e.key.toLowerCase())) {
          e.preventDefault();
        }
      }}
      className={`mx-auto max-w-7xl px-4 sm:px-6 ${
        fullPage ? "pb-24 pt-6" : "py-16 lg:py-24"
      }`}
    >
      {/* Dramatic Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#751fff]/50 bg-[#751fff]/15 px-3.5 py-1 text-[10px] uppercase tracking-[0.18em] text-purple-200">
            <Radio className="h-3.5 w-3.5 animate-pulse text-[#00e5ff]" />
            {locale === "ar"
              ? "محرّك الذكاء الاصطناعي الحصري · أول تجربة من نوعها"
              : "WORLD-FIRST LIVE AI UI/UX COMPILER · INSPECT-ONLY VIEWPORT"}
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            <span className="vrm-gradient-text">
              {locale === "ar"
                ? "صمّم مشروعك بالذكاء الاصطناعي وتصفّحه حياً في 5 ثوانٍ"
                : "Watch Our AI Forge Your Interactive App Live"}
            </span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--fg-secondary)]">
            {locale === "ar"
              ? "اكتب اسم مشروعك وفكرتك — سيقوم نموذج الـ AI ببناء واجهة حقيقية تفاعلية متعددة الصفحات باسمك وألوانك لتتصفحها فوراً داخل نافذة محمية (معاينة فقط، بدون تحميل) + وضع الأشعة الهندسية X-Ray."
              : "Describe your business in 2 lines. Our AI compiler generates a real clickable, multi-page UI/UX prototype tailored to your brand inside a sealed inspect-only viewport—complete with X-Ray Engineering Mode."}
          </p>
        </div>

        {!fullPage && (
          <Link
            href="/forge"
            className="glass-panel inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono-tech text-xs font-semibold text-[#00e5ff] transition hover:border-[#00e5ff]/60"
          >
            <span>{locale === "ar" ? "فتح الاستوديو بملء الشاشة" : "Full-Screen AI Studio"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Main Split Studio: Left Command Console + Right Locked Anti-Theft Prototype Stage */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* LEFT COMMAND CONSOLE */}
        <form
          onSubmit={handleSubmit}
          className="glass-panel-strong flex flex-col justify-between gap-5 rounded-3xl p-5 lg:col-span-4"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2 font-mono-tech text-xs font-bold text-[#00e5ff]">
                <Terminal className="h-4 w-4" />
                <span>AI FORGE BRIEF</span>
              </div>
              <span className="font-mono-tech rounded bg-[#00e5ff]/10 px-2 py-0.5 text-[9px] text-[#00e5ff]">
                {prototype?.generatedBy === "gemini-2.5-flash"
                  ? "GEMINI 2.5 FLASH"
                  : "NEURAL COMPILER"}
              </span>
            </div>

            {/* FREE Brand DNA Importer: Website URL (Unlimited) OR Figma File (Cached) */}
            <div className="rounded-2xl border border-[#00e5ff]/25 bg-[#00e5ff]/[0.04] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[10px] font-bold uppercase text-[#00e5ff]">
                  {locale === "ar" ? "استيراد الهوية تلقائياً ($0)" : "IMPORT BRAND DNA ($0)"}
                </span>
                <div className="inline-flex rounded-full border border-white/10 bg-black/40 p-0.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => {
                      setImportMode("website");
                      setImportUrl("");
                      setErrorMsg(null);
                    }}
                    className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold transition ${
                      importMode === "website"
                        ? "bg-[#0066ff] text-white"
                        : "text-[var(--fg-muted)]"
                    }`}
                  >
                    <Globe className="h-2.5 w-2.5" />
                    <span>Website</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImportMode("figma");
                      setImportUrl("");
                      setErrorMsg(null);
                    }}
                    className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold transition ${
                      importMode === "figma"
                        ? "bg-[#751fff] text-white"
                        : "text-[var(--fg-muted)]"
                    }`}
                  >
                    <Figma className="h-2.5 w-2.5" />
                    <span>Figma</span>
                  </button>
                </div>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                  placeholder={
                    importMode === "website"
                      ? "https://q8techstore.com"
                      : "https://figma.com/design/..."
                  }
                  className="font-mono-tech min-w-0 flex-1 rounded-xl border border-[var(--border-hairline)] bg-black/40 px-2.5 py-2 text-[11px] outline-none focus:border-[#00e5ff]"
                />
                <button
                  type="button"
                  disabled={importingDna || !importUrl.trim()}
                  onClick={handleImportDna}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#00e5ff] px-3 py-2 text-[11px] font-extrabold text-slate-950 transition hover:brightness-110 disabled:opacity-45"
                >
                  {importingDna ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <span>{importMode === "website" ? "Redesign" : "Sync"}</span>
                  )}
                </button>
              </div>

              {dnaBadge && (
                <div className="flex items-center gap-1.5 font-mono-tech text-[10px] text-emerald-300">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30"
                    style={{ backgroundColor: customColor || "#00E5FF" }}
                  />
                  <span className="truncate">{dnaBadge}</span>
                </div>
              )}
            </div>

            {/* Instant 1-Click Presets */}
            <div>
              <div className="mb-1.5 font-mono-tech text-[10px] uppercase text-[var(--fg-muted)]">
                {locale === "ar" ? "أمثلة سريعة بضغطة زر:" : "INSTANT GCC PRESETS:"}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setBusinessName(p.name);
                      setVisionPrompt(p.vision);
                      setDesignStyle(p.style);
                      setBranches(p.branches);
                      setCustomColor("");
                      runForge({
                        name: p.name,
                        vision: p.vision,
                        style: p.style,
                        branchCount: p.branches,
                      });
                    }}
                    className="rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] px-2.5 py-2 text-start text-[11px] font-medium text-[var(--fg-secondary)] transition hover:border-[#00e5ff]/60 hover:text-[var(--fg-primary)]"
                  >
                    {p.label[locale]}
                  </button>
                ))}
              </div>
            </div>

            {/* Business Name */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--fg-secondary)]">
                {locale === "ar" ? "اسم شركتك / علامتك التجارية" : "Business / Brand Name"}
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Aura Café Kuwait"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-black/35 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#00e5ff]"
              />
            </div>

            {/* Vision Prompt */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--fg-secondary)]">
                {locale === "ar"
                  ? "صف مشروعك وما تحتاجه (عربي أو إنجليزي)"
                  : "Describe Your Business & Vision (EN or AR)"}
              </label>
              <textarea
                rows={3}
                value={visionPrompt}
                onChange={(e) => setVisionPrompt(e.target.value)}
                placeholder={
                  locale === "ar"
                    ? "مثال: مطعم فاخر في الكويت بـ 3 فروع يحتاج طلبات بدون عمولة وكاشير..."
                    : "e.g. Luxury salon in Dubai needing 24/7 booking, loyalty & POS..."
                }
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-black/35 px-3.5 py-2.5 text-xs leading-relaxed outline-none transition focus:border-[#00e5ff]"
              />
            </div>

            {/* Design Aesthetic Chips */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-[var(--fg-secondary)]">
                <span>{locale === "ar" ? "أسلوب التصميم" : "Aesthetic Direction"}</span>
                <span className="font-mono-tech text-[10px] text-[#00e5ff]">
                  {branches} {locale === "ar" ? "فرع" : "branch(es)"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {DESIGN_STYLES.slice(0, 6).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setDesignStyle(s.id);
                      setCustomColor("");
                    }}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                      designStyle === s.id
                        ? "border-[#00e5ff] bg-[#00e5ff]/15 text-[#00e5ff]"
                        : "border-[var(--border-hairline)] text-[var(--fg-secondary)] hover:border-white/25"
                    }`}
                  >
                    {s.name[locale]}
                  </button>
                ))}
              </div>
            </div>

            {/* Branches + Optional Logo Upload */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-black/25 px-3 py-2">
                <label className="block text-[10px] text-[var(--fg-muted)]">
                  {locale === "ar" ? "عدد الفروع" : "Branches"}
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={branches}
                  onChange={(e) => setBranches(Math.max(1, Number(e.target.value) || 1))}
                  className="font-mono-tech mt-0.5 w-full bg-transparent text-sm font-bold outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#00e5ff]/45 bg-[#00e5ff]/[0.05] px-2.5 py-2 text-[11px] font-semibold text-[#00e5ff] transition hover:bg-[#00e5ff]/10">
                <Upload className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {logoDataUrl
                    ? locale === "ar"
                      ? "تم رفع الشعار ✓"
                      : "Logo Ready ✓"
                    : locale === "ar"
                    ? "ارفع شعارك"
                    : "Upload Logo"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Primary Forge CTA */}
          <button
            type="submit"
            disabled={forging}
            className="vrm-btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white disabled:opacity-60"
          >
            <Wand2 className={`h-4 w-4 ${forging ? "animate-spin" : ""}`} />
            <span>
              {forging
                ? locale === "ar"
                  ? "جاري بناء النموذج التفاعلي..."
                  : "FORGING LIVE PROTOTYPE..."
                : locale === "ar"
                ? "توليد نموذج UI/UX حي الآن"
                : "FORGE LIVE PROTOTYPE"}
            </span>
          </button>
        </form>

        {/* RIGHT: LOCKED ANTI-THEFT PROTOTYPE NAVIGATOR + X-RAY MODE */}
        <div className="glass-panel-strong flex flex-col overflow-hidden rounded-3xl border border-[var(--border-hairline)] shadow-[0_28px_90px_-30px_rgba(117,31,255,0.4)] lg:col-span-8">
          {/* Sealed Browser Top Toolbar */}
          <div
            dir="ltr"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[#0b0e1a] px-4 py-3 text-slate-200"
          >
            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 font-mono-tech text-[10px] font-semibold text-amber-300">
                <Lock className="h-3 w-3" />
                <span>INSPECT ONLY · TTL {mins}:{secs}</span>
              </div>
            </div>

            {/* X-Ray Mode + Viewport + Theme + Language Toggles */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setXrayMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-tech text-[10px] font-bold transition ${
                  xrayMode
                    ? "border-[#00e5ff] bg-[#00e5ff] text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.55)]"
                    : "border-[#00e5ff]/45 bg-[#00e5ff]/10 text-[#00e5ff] hover:bg-[#00e5ff]/20"
                }`}
              >
                <Cpu className="h-3 w-3" />
                <span>X-RAY {xrayMode ? "ON" : "MODE"}</span>
              </button>

              <div className="inline-flex rounded-full border border-white/10 bg-black/40 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewport("desktop")}
                  aria-label="Desktop view"
                  className={`rounded-full p-1.5 ${
                    viewport === "desktop" ? "bg-[#0066ff]/40 text-[#00e5ff]" : "text-slate-400"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport("mobile")}
                  aria-label="Mobile view"
                  className={`rounded-full p-1.5 ${
                    viewport === "mobile" ? "bg-[#0066ff]/40 text-[#00e5ff]" : "text-slate-400"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPreviewTheme((t) => (t === "dark" ? "light" : "dark"))}
                aria-label="Toggle prototype theme"
                className="rounded-full border border-white/10 bg-black/40 p-1.5 text-slate-300 hover:text-white"
              >
                {previewTheme === "dark" ? (
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-300" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setPreviewLocale((l) => (l === "en" ? "ar" : "en"))}
                className="rounded-full border border-white/10 bg-black/40 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-slate-200 hover:border-[#00e5ff]/50"
              >
                {previewLocale === "en" ? "AR" : "EN"}
              </button>
            </div>
          </div>

          {/* Stage Area: Live Telemetry Loader OR Rendered Locked Interactive Prototype */}
          <div className="relative flex-1 bg-[#05070e]">
            {forging || !prototype ? (
              <div className="flex min-h-[470px] flex-col items-center justify-center gap-5 p-8">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00e5ff]/50 bg-[#00e5ff]/10 shadow-[0_0_40px_rgba(0,229,255,0.3)]">
                  <Sparkles className="h-7 w-7 animate-pulse text-[#00e5ff]" />
                </div>
                <div className="w-full max-w-lg space-y-2 rounded-2xl border border-white/10 bg-[#0a0f1f] p-4 font-mono-tech text-[11px]">
                  <div className="text-[#00e5ff]">
                    &gt; VR MANIA NEURAL AST COMPILER · TARGET: {businessName.toUpperCase()}
                  </div>
                  {TELEMETRY_LINES.slice(0, telemetryStep).map((line, i) => (
                    <div key={i} className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <PrototypeStageRenderer
                prototype={prototype}
                logoDataUrl={logoDataUrl}
                locale={previewLocale}
                currency={currency}
                viewport={viewport}
                previewTheme={previewTheme}
                xrayMode={xrayMode}
                unlocked={unlocked}
                onUnlockLead={handleUnlockLead}
              />
            )}
          </div>

          {/* Bottom Bound Pricing & Builder Transfer Footer */}
          {prototype && activePricing && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <div className="font-mono-tech text-[9.5px] uppercase text-[var(--fg-muted)]">
                    {locale === "ar" ? "التكلفة الفعلية لهذا التصور" : "BOUND PRODUCTION ESTIMATE"}
                  </div>
                  <div className="font-mono-tech text-sm font-extrabold text-[#00e5ff]">
                    {formatMoney(activePricing.totalSetup, currency)}{" "}
                    <span className="text-[11px] font-normal text-[var(--fg-secondary)]">
                      + {formatMoney(activePricing.totalMonthly, currency)}/mo · ~
                      {activePricing.estimatedWeeks} {locale === "ar" ? "أسابيع" : "wks"}
                    </span>
                  </div>
                </div>

                {createdSlug && (
                  <Link
                    href={`/preview/${createdSlug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3 py-1.5 font-mono-tech text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>/preview/{createdSlug}</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
              </div>

              <button
                type="button"
                onClick={transferToBuilder}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00e5ff]/50 bg-[#0066ff]/20 px-4 py-2 text-xs font-bold text-[#00e5ff] transition hover:bg-[#0066ff]/35"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>
                  {locale === "ar"
                    ? "نقل هذا التصميم إلى Project Builder"
                    : "Transfer to Project Builder & PDF →"}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
