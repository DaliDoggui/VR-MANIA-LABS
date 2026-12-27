"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Compass,
  Cpu,
  Layers,
  Play,
  Radio,
  Sliders,
} from "lucide-react";
import { usePlatform } from "@/lib/platform-store";

/* ============================================================================
 * EXP 01: 60FPS Kinetic Magnetic Vector Field (Canvas)
 * ============================================================================ */
function KineticFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 240,
    y: 140,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const spacing = 26;
      const cols = Math.floor(width / spacing);
      const rows = Math.floor(height / spacing);
      const px = pointerRef.current.active
        ? pointerRef.current.x
        : width * 0.5 + Math.cos(time * 0.0012) * (width * 0.25);
      const py = pointerRef.current.active
        ? pointerRef.current.y
        : height * 0.5 + Math.sin(time * 0.0016) * (height * 0.22);

      for (let r = 1; r < rows; r++) {
        for (let c = 1; c < cols; c++) {
          const x = c * spacing;
          const y = r * spacing;
          const dx = px - x;
          const dy = py - y;
          const dist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          const influence = Math.max(0, 1 - dist / 180);
          const len = 7 + influence * 11;

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(-len * 0.45, 0);
          ctx.lineTo(len * 0.55, 0);
          ctx.lineWidth = 1 + influence * 1.4;
          ctx.strokeStyle =
            influence > 0.12
              ? `rgba(${Math.round(56 + influence * 61)}, ${Math.round(189 - influence * 100)}, 255, ${0.28 + influence * 0.72})`
              : "rgba(255, 255, 255, 0.14)";
          ctx.stroke();
          ctx.restore();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="h-[260px] w-full rounded-2xl border border-white/10 bg-[#060914] cursor-crosshair"
    />
  );
}

/* ============================================================================
 * EXP 02: Interactive Surface & Directional Lighting Rig
 * ============================================================================ */
const MATERIALS = [
  {
    id: "obsidian",
    label: "Brushed Obsidian",
    base: "#0A1024",
    highlight: "#00E5FF",
    edge: "rgba(0,229,255,0.45)",
  },
  {
    id: "violet",
    label: "Anodized Violet",
    base: "#4C1D95",
    highlight: "#C4B5FD",
    edge: "rgba(167,139,250,0.6)",
  },
  {
    id: "porcelain",
    label: "Porcelain Ceramic",
    base: "#EDE7DE",
    highlight: "#FFFFFF",
    edge: "rgba(255,255,255,0.8)",
  },
  {
    id: "titanium",
    label: "Machined Titanium",
    base: "#2B2D32",
    highlight: "#E6E8EE",
    edge: "rgba(255,255,255,0.35)",
  },
] as const;

export default function InnovationLabPage() {
  const { locale } = usePlatform();
  const isAr = locale === "ar";

  // EXP 02 State
  const [matIdx, setMatIdx] = useState(0);
  const [lightAngle, setLightAngle] = useState(38);
  const [gloss, setGloss] = useState(65);
  const mat = MATERIALS[matIdx];

  // EXP 03 State: World Morph
  const [world, setWorld] = useState<"obsidian" | "porcelain" | "swiss" | "copper">("obsidian");

  // EXP 04 State: Connected Operations Pulse
  const [pulseStep, setPulseStep] = useState(-1);
  const runPulse = () => {
    setPulseStep(0);
    [1, 2, 3, 4].forEach((step) => {
      window.setTimeout(() => setPulseStep(step), step * 420);
    });
  };

  const PULSE_NODES = [
    { id: "menu", label: isAr ? "طلب العميل" : "Customer Order", ms: "12ms" },
    { id: "pos", label: isAr ? "الكاشير POS" : "Branch POS", ms: "38ms" },
    { id: "kds", label: isAr ? "شاشة المطبخ" : "Kitchen Display", ms: "64ms" },
    { id: "stock", label: isAr ? "خصم المخزون" : "Stock Deduction", ms: "89ms" },
    { id: "owner", label: isAr ? "تقرير المالك" : "Owner Telemetry", ms: "115ms" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/40 bg-[#2563EB]/12 px-3.5 py-1 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#93C5FD]">
            <Compass className="h-3.5 w-3.5 text-[#00E5FF]" />
            <span>{isAr ? "مختبر الابتكار · تجارب تفاعلية حية" : "THE INNOVATION LAB · R&D ARCHIVE"}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl uppercase leading-tight text-white">
            {isAr ? "مختبر التجارب الهندسية" : "WHERE WE TEST WHAT COMES NEXT."}
          </h1>
          <p className="text-sm sm:text-base text-white/70 leading-relaxed">
            {isAr
              ? "تجارب تفاعلية خفيفة يبنيها فريقنا باستمرار لاختبار الحركة، الإضاءة، التحوّل البصري، وترابط الأنظمة في الزمن الحقيقي."
              : "Short, zero-lag interactive studies built by our studio to push motion responsiveness, surface lighting, design-world morphing, and real-time operational sync."}
          </p>
        </div>

        <Link href="/builder" className="obs-btn-primary gap-2 px-6 py-3 text-xs shrink-0">
          <span>{isAr ? "افتح استوديو التصور الخاص" : "Open Private Concept Studio"}</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="obs-horizon-divider" aria-hidden="true" />

      {/* 2×2 Interactive Lab Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* EXP 01: Kinetic Cursor Field */}
        <div className="obs-glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#00E5FF]">
                EXP 01/ · KINETIC INTERACTION
              </div>
              <h2 className="font-display text-lg uppercase text-white mt-0.5">
                {isAr ? "سطح متفاعل مع حركة المؤشر" : "MAGNETIC CURSOR VECTOR FIELD"}
              </h2>
            </div>
            <Cpu className="h-5 w-5 text-[#00E5FF]" />
          </div>
          <p className="text-xs text-white/65">
            {isAr
              ? "حرّك المؤشر فوق اللوحة — شبكة اتجاهات بـ 60 إطاراً في الثانية تستجيب لموقعك فوراً."
              : "Move your cursor across the canvas — a 60 FPS directional vector field recalculates orientation and thermal intensity in real time."}
          </p>
          <KineticFieldCanvas />
        </div>

        {/* EXP 02: Surface Material & Lighting Rig */}
        <div className="obs-glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#00E5FF]">
                EXP 02/ · SPATIAL FINISH & LIGHTING
              </div>
              <h2 className="font-display text-lg uppercase text-white mt-0.5">
                {isAr ? "مختبر الخامات والإضاءة ثلاثية الأبعاد" : "SURFACE MATERIAL & SPECULAR RIG"}
              </h2>
            </div>
            <Sliders className="h-5 w-5 text-[#00E5FF]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-6 h-[220px] rounded-2xl border border-white/10 bg-[#060914] flex items-center justify-center relative overflow-hidden">
              <div
                className="h-36 w-36 rounded-3xl transition-all duration-300 shadow-2xl"
                style={{
                  transform: `perspective(600px) rotateY(${(lightAngle - 50) * 0.45}deg) rotateX(${(50 - gloss) * 0.2}deg)`,
                  border: `1px solid ${mat.edge}`,
                  background: `radial-gradient(circle at ${lightAngle}% ${100 - gloss * 0.6}%, ${mat.highlight} 0%, ${mat.base} 62%)`,
                  boxShadow: `0 24px 55px -16px rgba(37,99,235,${0.2 + gloss / 220})`,
                }}
              />
            </div>

            <div className="sm:col-span-6 space-y-3.5">
              <div className="grid grid-cols-2 gap-1.5">
                {MATERIALS.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMatIdx(idx)}
                    className={`rounded-xl border px-2.5 py-2 text-[11px] font-medium transition cursor-pointer ${
                      idx === matIdx
                        ? "border-[#00E5FF] bg-[#2563EB]/20 text-white"
                        : "border-white/12 bg-black/40 text-white/65 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between font-mono-tech text-[10px] text-white/60">
                  <span>LIGHT AZIMUTH</span>
                  <span className="text-[#00E5FF]">{lightAngle}°</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={lightAngle}
                  onChange={(e) => setLightAngle(Number(e.target.value))}
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-mono-tech text-[10px] text-white/60">
                  <span>SPECULAR GLOSS</span>
                  <span className="text-[#00E5FF]">{gloss}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={95}
                  value={gloss}
                  onChange={(e) => setGloss(Number(e.target.value))}
                  className="w-full accent-[#00E5FF] cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        {/* EXP 03: Live Visual-World Morph */}
        <div className="obs-glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#00E5FF]">
                EXP 03/ · ADAPTIVE DESIGN TOKENS
              </div>
              <h2 className="font-display text-lg uppercase text-white mt-0.5">
                {isAr ? "التحوّل اللحظي بين العوالم البصرية" : "INSTANT VISUAL-WORLD MORPH"}
              </h2>
            </div>
            <Layers className="h-5 w-5 text-[#00E5FF]" />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "obsidian", label: "Obsidian" },
                { id: "porcelain", label: "Porcelain" },
                { id: "swiss", label: "Swiss Grid" },
                { id: "copper", label: "Copper Warm" },
              ] as const
            ).map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWorld(w.id)}
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  world === w.id
                    ? "border-[#00E5FF] bg-[#2563EB]/20 text-white"
                    : "border-white/12 bg-black/40 text-white/65 hover:text-white"
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <div
            className={`rounded-2xl p-6 transition-all duration-500 border ${
              world === "obsidian"
                ? "bg-[#070B17] border-[#00E5FF]/30 text-white"
                : world === "porcelain"
                ? "bg-[#F6F1E9] border-[#1D1712]/15 text-[#1D1712]"
                : world === "swiss"
                ? "bg-white border-black/15 text-black"
                : "bg-gradient-to-br from-[#3B1707] to-[#0E1429] border-[#93C5FD]/35 text-[#FAF2E8]"
            }`}
          >
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] opacity-65">
              TOKEN MORPH · {world.toUpperCase()}
            </div>
            <div
              className={`mt-2 text-2xl leading-tight ${
                world === "porcelain"
                  ? "font-serif"
                  : world === "swiss"
                  ? "font-sans font-bold tracking-tight"
                  : "font-display uppercase"
              }`}
            >
              Same structure. Four completely different brand perceptions.
            </div>
            <p className="mt-2 text-xs opacity-70">
              Typography scale, radius, contrast ratios, and motion rhythm recompile instantly without touching business logic.
            </p>
          </div>
        </div>

        {/* EXP 04: Live Connected Systems Telemetry Pulse */}
        <div className="obs-glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#00E5FF]">
                EXP 04/ · EVENT-DRIVEN ARCHITECTURE
              </div>
              <h2 className="font-display text-lg uppercase text-white mt-0.5">
                {isAr ? "نبض الأنظمة التجارية المترابطة" : "LIVE CONNECTED OPERATIONS PULSE"}
              </h2>
            </div>
            <Radio className="h-5 w-5 text-[#00E5FF]" />
          </div>

          <p className="text-xs text-white/65">
            {isAr
              ? "اضغط لإرسال طلب تجريبي وشاهد كيف ينتقل الحدث لحظياً عبر الكاشير والمطبخ والمخزون وتقرير المالك."
              : "Trigger a live test order event and watch it propagate across POS, Kitchen Display, Inventory, and Owner Telemetry."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {PULSE_NODES.map((node, idx) => {
              const reached = pulseStep >= idx;
              const current = pulseStep === idx;
              return (
                <div
                  key={node.id}
                  className={`rounded-xl border p-3 text-center transition-all duration-300 ${
                    current
                      ? "obs-card-active border-[#93C5FD]/75 text-white scale-[1.03]"
                      : reached
                      ? "border-[#00E5FF]/45 bg-[#2563EB]/15 text-white"
                      : "border-white/10 bg-black/50 text-white/55"
                  }`}
                >
                  <div className="font-mono-tech text-[9.5px] opacity-75">0{idx + 1}/</div>
                  <div className="text-[11px] font-semibold mt-1 leading-tight">
                    {node.label}
                  </div>
                  <div className="font-mono-tech text-[9.5px] mt-1.5 text-[#93C5FD]">
                    {reached ? node.ms : "IDLE"}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={runPulse}
              className="obs-btn-primary gap-2 px-5 py-2.5 text-xs cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isAr ? "أطلق طلب تجريبي مترابط" : "Fire Live Order Event"}</span>
            </button>
            <Link
              href="/experience"
              className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#93C5FD] hover:text-[#00E5FF] transition"
            >
              <span>{isAr ? "افتح الساندبوكس الكامل" : "Open Full Sandbox"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
