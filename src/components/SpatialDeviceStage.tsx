"use client";

import { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Monitor,
  Smartphone,
  Tablet,
  Terminal,
} from "lucide-react";
import { DESIGN_STYLES, INDUSTRIES } from "@/data/catalog";
import type {
  DesignStyleId,
  DevicePreviewMode,
  IndustryId,
  Locale,
  ThemeMode,
} from "@/types/platform";

interface SpatialDeviceStageProps {
  businessName: string;
  industry: IndustryId;
  primaryColor: string;
  secondaryColor: string;
  designStyle?: DesignStyleId;
  logoDataUrl?: string | null;
  previewTheme?: ThemeMode;
  locale: Locale;
  activeDevice?: DevicePreviewMode;
  onDeviceChange?: (d: DevicePreviewMode) => void;
  compact?: boolean;
}

export function SpatialDeviceStage({
  businessName,
  industry,
  primaryColor,
  secondaryColor,
  designStyle = "futuristic",
  logoDataUrl,
  previewTheme = "dark",
  locale,
  activeDevice,
  onDeviceChange,
  compact = false,
}: SpatialDeviceStageProps) {
  const [internalDevice, setInternalDevice] =
    useState<DevicePreviewMode>("desktop");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const device = activeDevice ?? internalDevice;
  const setDevice = onDeviceChange ?? setInternalDevice;

  const profile =
    INDUSTRIES.find((i) => i.id === industry) ?? INDUSTRIES[0];
  const preset =
    DESIGN_STYLES.find((s) => s.id === designStyle) ?? DESIGN_STYLES[0];

  const isLightPreview = previewTheme === "light";
  const surfaceBg = isLightPreview ? "#F8FAFC" : preset.surfaceBg;
  const cardSurface = isLightPreview
    ? "rgba(255,255,255,0.92)"
    : preset.cardBg;
  const textMain = isLightPreview ? "#0F172A" : "#F8FAFC";
  const textSub = isLightPreview ? "#475569" : "#94A3B8";
  const borderCol = isLightPreview
    ? "rgba(15,23,42,0.12)"
    : "rgba(255,255,255,0.12)";

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 7, y: nx * 9 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const devices: { id: DevicePreviewMode; label: string; icon: React.ReactNode }[] = [
    { id: "desktop", label: locale === "ar" ? "الكمبيوتر" : "Desktop", icon: <Monitor className="h-3.5 w-3.5" /> },
    { id: "mobile", label: locale === "ar" ? "الموبايل" : "Mobile", icon: <Smartphone className="h-3.5 w-3.5" /> },
    { id: "tablet", label: locale === "ar" ? "التابلت" : "Tablet", icon: <Tablet className="h-3.5 w-3.5" /> },
    { id: "pos", label: locale === "ar" ? "كاشير POS" : "POS Terminal", icon: <Terminal className="h-3.5 w-3.5" /> },
  ];

  const displayName = businessName.trim() || "Your Brand";

  return (
    <div className="flex flex-col gap-3">
      {/* Device Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="glass-panel inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1">
          {devices.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDevice(d.id)}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                device === d.id
                  ? "bg-sky-500/20 text-sky-300 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.45)]"
                  : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
              }`}
            >
              {d.icon}
              <span>{d.label}</span>
            </button>
          ))}
        </div>

        <span className="font-mono-tech hidden items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)] sm:inline-flex">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: primaryColor, boxShadow: `0 0 10px ${primaryColor}` }}
          />
          {preset.name[locale]} · {profile.name[locale]}
        </span>
      </div>

      {/* GPU-Accelerated 3D Spatial Viewport */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        className={`relative flex items-center justify-center overflow-hidden rounded-3xl border border-[var(--border-hairline)] bg-[#060913]/85 p-4 sm:p-6 ${
          compact ? "min-h-[320px]" : "min-h-[390px] sm:min-h-[430px]"
        }`}
        style={{ perspective: "1200px" }}
      >
        {/* Dynamic brand atmospheric aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full opacity-30 blur-3xl transition-colors duration-500"
          style={{ backgroundColor: primaryColor }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-16 h-60 w-60 rounded-full opacity-25 blur-3xl transition-colors duration-500"
          style={{ backgroundColor: secondaryColor }}
        />

        {/* Tilted Device Frame */}
        <div
          className={`relative w-full transition-transform duration-300 ease-out will-change-transform ${
            device === "mobile"
              ? "max-w-[270px]"
              : device === "tablet"
              ? "max-w-[470px]"
              : "max-w-[600px]"
          }`}
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          <div
            className="overflow-hidden border shadow-2xl transition-all duration-300"
            style={{
              backgroundColor: surfaceBg,
              color: textMain,
              borderColor: borderCol,
              borderRadius:
                device === "mobile" ? "30px" : preset.borderRadius,
            }}
          >
            {/* Device Top Chrome */}
            <div
              className="flex items-center justify-between border-b px-4 py-2.5 text-[10px]"
              style={{ borderColor: borderCol }}
            >
              <div className="flex items-center gap-2">
                {logoDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoDataUrl}
                    alt={displayName}
                    className="h-5 w-5 rounded object-cover"
                  />
                ) : (
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded font-mono-tech text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {displayName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="font-semibold tracking-tight">{displayName}</span>
              </div>
              <div dir="ltr" className="font-mono-tech flex shrink-0 items-center gap-1.5 whitespace-nowrap opacity-70">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: primaryColor }}
                />
                <span>
                  {device === "pos"
                    ? "POS · ONLINE"
                    : device === "mobile"
                    ? "iOS / Android"
                    : "60 FPS LIVE"}
                </span>
              </div>
            </div>

            {/* Dynamic Device Body */}
            {device === "pos" ? (
              <div className="grid grid-cols-12 gap-3 p-4">
                <div className="col-span-7 space-y-2">
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider opacity-60">
                    {locale === "ar" ? "شاشة البيع السريع" : "QUICK REGISTER"}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {profile.demoModules.map((mod, idx) => (
                      <div
                        key={mod.en}
                        className="rounded-xl border p-2.5"
                        style={{
                          backgroundColor: cardSurface,
                          borderColor: idx === 0 ? primaryColor : borderCol,
                        }}
                      >
                        <div className="text-[11px] font-semibold">
                          {mod[locale]}
                        </div>
                        <div
                          className="font-mono-tech mt-1 text-[10px]"
                          style={{ color: primaryColor }}
                        >
                          {idx === 0 ? "LIVE SYNC" : "READY"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div
                  className="col-span-5 flex flex-col justify-between rounded-xl border p-3"
                  style={{ backgroundColor: cardSurface, borderColor: borderCol }}
                >
                  <div>
                    <div className="font-mono-tech text-[10px] opacity-60">
                      {locale === "ar" ? "الطلب الحالي" : "ACTIVE TICKET #409"}
                    </div>
                    <div className="mt-2 space-y-1.5 text-[11px]">
                      <div className="flex justify-between">
                        <span>{profile.demoModules[0]?.[locale]}</span>
                        <span className="font-mono-tech">4.500</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{profile.demoModules[1]?.[locale]}</span>
                        <span className="font-mono-tech">8.250</span>
                      </div>
                    </div>
                  </div>
                  <div
                    className="mt-4 flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-semibold text-slate-950"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>{locale === "ar" ? "دفع KNET / Apple Pay" : "Charge KNET"}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 p-4 sm:p-5">
                {/* Branded Hero inside Preview */}
                <div
                  className="relative overflow-hidden rounded-2xl border p-4"
                  style={{
                    backgroundColor: cardSurface,
                    borderColor: borderCol,
                  }}
                >
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-35 blur-2xl"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <span
                    className="font-mono-tech inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: `${primaryColor}22`,
                      color: primaryColor,
                    }}
                  >
                    {profile.name[locale]}
                  </span>
                  <h4 className="mt-2 text-base font-bold leading-snug sm:text-lg">
                    {displayName} —{" "}
                    {locale === "ar"
                      ? "تجربة رقمية مصممة لعملائك"
                      : "Next-Gen Digital Experience"}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: textSub }}>
                    {profile.tagline[locale]}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span
                      className="rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-slate-950"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {locale === "ar" ? "ابدأ الآن" : "Order / Book Now"}
                    </span>
                    <span
                      className="rounded-full border px-3 py-1.5 text-[11px]"
                      style={{ borderColor: borderCol, color: textMain }}
                    >
                      {locale === "ar" ? "استكشف المزايا" : "Explore Modules"}
                    </span>
                  </div>
                </div>

                {/* Live Module Cards inside Preview */}
                <div
                  className={`grid gap-2.5 ${
                    device === "mobile" ? "grid-cols-1" : "grid-cols-2"
                  }`}
                >
                  {profile.demoModules.slice(0, device === "mobile" ? 3 : 4).map((m) => (
                    <div
                      key={m.en}
                      className="flex items-center justify-between rounded-xl border px-3 py-2.5"
                      style={{
                        backgroundColor: cardSurface,
                        borderColor: borderCol,
                      }}
                    >
                      <div className="flex items-center gap-2 text-xs font-medium">
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: primaryColor }}
                        />
                        <span>{m[locale]}</span>
                      </div>
                      <span
                        className="font-mono-tech text-[10px]"
                        style={{ color: secondaryColor }}
                      >
                        ACTIVE
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
