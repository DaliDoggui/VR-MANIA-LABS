"use client";

import { useState } from "react";
import {
  ArrowRight,
  Component,
  Frame,
  Layers,
  Lock,
  Monitor,
  Palette,
  Smartphone,
  TerminalSquare,
  Type,
} from "lucide-react";
import type { ForgePrototypeAST } from "@/types/forge";
import type { Locale } from "@/types/platform";

interface Props {
  prototype: ForgePrototypeAST;
  locale: Locale;
}

export function FigmaConceptionBoard({ prototype, locale }: Props) {
  const isAr = locale === "ar";
  const lang = locale;
  const spec = prototype.figmaConception;
  const [selectedArtboardId, setSelectedArtboardId] = useState<string>(
    spec.artboards[0]?.id ?? "ab-desktop"
  );
  const [zoom, setZoom] = useState<"fit" | "detail">("fit");

  const activeArtboard =
    spec.artboards.find((a) => a.id === selectedArtboardId) ?? spec.artboards[0];

  const primary = prototype.brand.primaryColor;
  const secondary = prototype.brand.secondaryColor;
  const isLight = prototype.brand.theme === "light";

  return (
    <div
      className="select-none rounded-2xl border border-white/10 bg-[#11131B] text-white overflow-hidden shadow-2xl"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Figma Workspace Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 bg-[#171A24] text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white/10 font-mono text-[11px] font-bold text-[#00E5FF]">
            F
          </span>
          <span className="font-semibold text-white truncate">
            {spec.documentName}
          </span>
          <span className="hidden sm:inline-flex items-center rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400">
            {spec.gridSystem}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/10 bg-black/30 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setZoom("fit")}
              className={`px-2 py-0.5 rounded-md transition ${
                zoom === "fit"
                  ? "bg-white/15 text-white font-semibold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {isAr ? "الكل" : "All Frames"}
            </button>
            <button
              type="button"
              onClick={() => setZoom("detail")}
              className={`px-2 py-0.5 rounded-md transition ${
                zoom === "detail"
                  ? "bg-white/15 text-white font-semibold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {isAr ? "تفاصيل" : "Focus"}
            </button>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2 py-1 font-mono text-[10px] text-emerald-300">
            <Lock className="w-3 h-3" />
            {isAr ? "معاينة فقط" : "Inspect Only"}
          </span>
        </div>
      </div>

      {/* 3-Pane Figma Canvas Workspace */}
      <div className="grid lg:grid-cols-12 min-h-[460px]">
        {/* Left Layers Panel */}
        <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-e border-white/10 bg-[#151822] p-3 space-y-3">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#00E5FF]" />
              {isAr ? "الطبقات والإطارات" : "Artboards & Layers"}
            </span>
            <span>{spec.artboards.length}</span>
          </div>

          <div className="space-y-1.5">
            {spec.artboards.map((ab) => {
              const active = ab.id === activeArtboard?.id;
              return (
                <div key={ab.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setSelectedArtboardId(ab.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition ${
                      active
                        ? "bg-[#751FFF]/25 text-white border border-[#751FFF]/50"
                        : "text-slate-300 hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-medium truncate">
                      <Frame className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
                      {ab.code} / {ab.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {ab.width}w
                    </span>
                  </button>

                  {active && (
                    <div className="ps-4 space-y-1 pt-0.5">
                      {ab.layers.map((layer) => (
                        <div
                          key={layer.name}
                          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-slate-300 bg-white/[0.03]"
                        >
                          <Component className="w-3 h-3 text-purple-400 shrink-0" />
                          <span className="truncate">{layer.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Flow Summary */}
          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              {isAr ? "مسار المستخدم" : "Prototype Flow"}
            </div>
            {spec.userFlow.map((edge, idx) => (
              <div
                key={idx}
                className="rounded-lg bg-black/25 px-2.5 py-1.5 text-[10px] text-slate-300 border border-white/5"
              >
                <div className="flex items-center gap-1 text-[#00E5FF] font-mono">
                  <span className="truncate">{edge.from}</span>
                  <ArrowRight className="w-3 h-3 shrink-0" />
                </div>
                <div className="text-white font-medium truncate">{edge.to}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Center Infinite Dot-Grid Figma Canvas */}
        <div
          className="lg:col-span-6 p-4 sm:p-5 relative overflow-x-auto flex flex-col justify-between gap-4"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          {/* Artboards Grid */}
          <div
            className={`grid gap-4 items-start ${
              zoom === "fit" ? "sm:grid-cols-12" : "grid-cols-1"
            }`}
          >
            {/* 01 Desktop Artboard */}
            {(zoom === "fit" || activeArtboard?.id === "ab-desktop") && (
              <div
                onClick={() => setSelectedArtboardId("ab-desktop")}
                className={`${
                  zoom === "fit" ? "sm:col-span-7" : "w-full"
                } cursor-pointer group`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                  <span className="inline-flex items-center gap-1 text-[#00E5FF]">
                    <Monitor className="w-3 h-3" /> 01 / Desktop Flagship
                  </span>
                  <span className="text-slate-400">1440 × 900</span>
                </div>
                <div
                  className={`relative rounded-xl p-3 border transition ${
                    activeArtboard?.id === "ab-desktop"
                      ? "border-[#00E5FF] ring-2 ring-[#00E5FF]/25"
                      : "border-white/15 hover:border-white/35"
                  }`}
                  style={{ backgroundColor: isLight ? "#F8FAFC" : "#0A0C14" }}
                >
                  {/* Figma corner selection handles */}
                  {activeArtboard?.id === "ab-desktop" && (
                    <>
                      <span className="absolute -top-1 -start-1 h-2 w-2 bg-white border border-[#00E5FF]" />
                      <span className="absolute -top-1 -end-1 h-2 w-2 bg-white border border-[#00E5FF]" />
                      <span className="absolute -bottom-1 -start-1 h-2 w-2 bg-white border border-[#00E5FF]" />
                      <span className="absolute -bottom-1 -end-1 h-2 w-2 bg-white border border-[#00E5FF]" />
                    </>
                  )}
                  {/* Mini Nav */}
                  <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-white/10">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-3.5 w-3.5 rounded-sm"
                        style={{ backgroundColor: primary }}
                      />
                      <span
                        className={`text-[10px] font-bold ${
                          isLight ? "text-slate-900" : "text-white"
                        }`}
                      >
                        {prototype.brand.name}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <span className="h-1.5 w-6 rounded bg-slate-500/40" />
                      <span className="h-1.5 w-6 rounded bg-slate-500/40" />
                      <span
                        className="h-3 w-10 rounded-full"
                        style={{ backgroundColor: primary }}
                      />
                    </div>
                  </div>
                  {/* Mini Hero */}
                  <div
                    className="rounded-lg p-3 mb-2.5 border border-white/10"
                    style={{
                      background: `linear-gradient(135deg, ${primary}22, ${secondary}12)`,
                    }}
                  >
                    <div
                      className="text-[11px] font-bold leading-snug mb-1"
                      style={{ color: isLight ? "#0F172A" : "#FFFFFF" }}
                    >
                      {prototype.brand.heroHeadline[lang]}
                    </div>
                    <div className="text-[9px] text-slate-400 line-clamp-2 mb-2">
                      {prototype.brand.heroSubheadline[lang]}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded-full text-[8px] font-bold text-slate-950"
                        style={{ backgroundColor: primary }}
                      >
                        {prototype.brand.primaryCta[lang]}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[8px] border border-white/20 text-slate-300">
                        {prototype.brand.secondaryCta[lang]}
                      </span>
                    </div>
                  </div>
                  {/* Mini Catalog Cards */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {prototype.items.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-md p-2 border border-white/10 bg-white/[0.04]"
                      >
                        <div
                          className={`text-[9px] font-semibold truncate ${
                            isLight ? "text-slate-900" : "text-white"
                          }`}
                        >
                          {item.name[lang]}
                        </div>
                        <div
                          className="text-[8px] font-mono mt-0.5"
                          style={{ color: primary }}
                        >
                          {item.priceKwd} KWD
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 02 Mobile Artboard */}
            {(zoom === "fit" || activeArtboard?.id === "ab-mobile") && (
              <div
                onClick={() => setSelectedArtboardId("ab-mobile")}
                className={`${
                  zoom === "fit" ? "sm:col-span-5" : "max-w-[260px] mx-auto w-full"
                } cursor-pointer`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                  <span className="inline-flex items-center gap-1 text-purple-300">
                    <Smartphone className="w-3 h-3" /> 02 / Mobile
                  </span>
                  <span className="text-slate-400">390 × 844</span>
                </div>
                <div
                  className={`relative rounded-2xl p-2.5 border transition ${
                    activeArtboard?.id === "ab-mobile"
                      ? "border-[#00E5FF] ring-2 ring-[#00E5FF]/25"
                      : "border-white/15 hover:border-white/35"
                  }`}
                  style={{ backgroundColor: isLight ? "#FFFFFF" : "#0A0C14" }}
                >
                  <div className="mx-auto w-12 h-1 rounded-full bg-white/20 mb-2" />
                  <div
                    className="rounded-lg p-2 mb-2 text-center"
                    style={{
                      background: `linear-gradient(145deg, ${primary}28, transparent)`,
                    }}
                  >
                    <div
                      className={`text-[9px] font-bold truncate ${
                        isLight ? "text-slate-900" : "text-white"
                      }`}
                    >
                      {prototype.brand.name}
                    </div>
                    <div
                      className="mt-1 inline-block px-2 py-0.5 rounded-full text-[8px] font-bold text-slate-950"
                      style={{ backgroundColor: primary }}
                    >
                      {prototype.brand.primaryCta[lang]}
                    </div>
                  </div>
                  <div className="space-y-1">
                    {prototype.items.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-md px-2 py-1 border border-white/10 bg-white/[0.03] text-[8px]"
                      >
                        <span className="truncate text-slate-200">
                          {item.name[lang]}
                        </span>
                        <span style={{ color: primary }} className="font-mono shrink-0">
                          {item.priceKwd}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 pt-1.5 border-t border-white/10 flex justify-around text-[8px] text-slate-400">
                    <span style={{ color: primary }}>● Home</span>
                    <span>Catalog</span>
                    <span>Orders</span>
                  </div>
                </div>
              </div>
            )}

            {/* 03 Operations & POS Command Artboard */}
            {(zoom === "fit" || activeArtboard?.id === "ab-ops") && (
              <div
                onClick={() => setSelectedArtboardId("ab-ops")}
                className={`${zoom === "fit" ? "sm:col-span-12" : "w-full"} cursor-pointer`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <TerminalSquare className="w-3 h-3" /> 03 / Owner & POS Command
                  </span>
                  <span className="text-slate-400">1024 × 768</span>
                </div>
                <div
                  className={`rounded-xl p-3 border transition ${
                    activeArtboard?.id === "ab-ops"
                      ? "border-[#00E5FF] ring-2 ring-[#00E5FF]/25"
                      : "border-white/15 hover:border-white/35"
                  } bg-[#0B0E17]`}
                >
                  <div className="grid grid-cols-3 gap-2">
                    {prototype.dashboardKpis.map((kpi, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-white/10 bg-white/[0.03] p-2"
                      >
                        <div className="text-[8px] text-slate-400 truncate">
                          {kpi.label[lang]}
                        </div>
                        <div className="text-xs font-bold text-white font-mono">
                          {kpi.value}
                        </div>
                        <div className="text-[9px] text-emerald-400 font-mono">
                          {kpi.delta}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Canvas Bottom Watermark Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-[10px] font-mono text-slate-400">
            <span>
              AUTO-LAYOUT: {activeArtboard?.autoLayout} · RADIUS {spec.radiusToken}
            </span>
            <span className="text-[#00E5FF]">
              VR MANIA FIGMA PLUGIN READY
            </span>
          </div>
        </div>

        {/* Right Design System Inspector */}
        <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-s border-white/10 bg-[#151822] p-3 space-y-4">
          {/* Color Tokens */}
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              <Palette className="w-3.5 h-3.5 text-[#00E5FF]" />
              {isAr ? "ألوان التصميم" : "Color Tokens"}
            </div>
            <div className="space-y-1.5">
              {spec.colorTokens.map((token) => (
                <div
                  key={token.name}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-2 py-1.5 border border-white/5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-4 w-4 rounded-md border border-white/20 shrink-0"
                      style={{ backgroundColor: token.hex }}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-white truncate">
                        {token.name}
                      </div>
                      <div className="text-[9px] text-slate-400 truncate">
                        {token.role}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-300 shrink-0">
                    {token.hex}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Typography Scale */}
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              <Type className="w-3.5 h-3.5 text-purple-400" />
              {isAr ? "مقياس الخطوط" : "Typography"}
            </div>
            <div className="space-y-1.5">
              {spec.typographyScale.slice(0, 4).map((t) => (
                <div
                  key={t.style}
                  className="rounded-lg bg-white/[0.03] px-2.5 py-1.5 border border-white/5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-white">{t.style}</span>
                    <span className="font-mono text-[10px] text-[#00E5FF]">
                      {t.size}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-400">
                    {t.font} · {t.weight}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Team Handoff Callout */}
          <div className="rounded-xl border border-[#751FFF]/30 bg-[#751FFF]/10 p-2.5 text-[11px] text-slate-200 leading-relaxed">
            {isAr
              ? "عند اعتماد مشروعك، يستورد فريق VR Mania هذا التصميم مباشرة داخل Figma عبر إضافتنا الخاصة ليبدأ التطوير فوراً."
              : "Once approved, VR Mania's team imports this exact blueprint directly into Figma via our 1-click plugin to start production."}
          </div>
        </div>
      </div>
    </div>
  );
}
