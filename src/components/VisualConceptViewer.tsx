"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Film,
  Info,
  LayoutGrid,
  Lock,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  Tablet,
} from "lucide-react";

export type ConceptDevice = "pc" | "ipad" | "phone" | "trio";
export type ConceptViewMode = "reel" | "snapshots";

interface VisualConceptViewerProps {
  html: string;
  brandName: string;
  version: number;
  device: ConceptDevice;
  onDeviceChange: (d: ConceptDevice) => void;
  isAr: boolean;
  isFullscreen?: boolean;
}

/**
 * Strips interactive pointer-events & adds a deterministic postMessage scroll-offset controller
 * so the generated UI behaves strictly as a non-interactive Visual Snapshot or Automated Screen-Record Reel.
 */
function buildLockedVisualHtml(rawHtml: string, initialPercent = 0): string {
  const lockCss = `<style>
    html, body {
      overflow: hidden !important;
      pointer-events: none !important;
      user-select: none !important;
      -webkit-user-select: none !important;
      cursor: default !important;
    }
    .vrm-inspect-pill, .vrm-scroll-bar, #vrmSelOutline, #vrmGuardToast {
      display: none !important;
    }
    .vrm-reveal {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }
  </style>`;

  const reelScript = `<script>
  (function(){
    var currentPct = ${initialPercent};
    function applyPct(pct) {
      currentPct = Math.max(0, Math.min(1, Number(pct) || 0));
      var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var y = Math.round(maxScroll * currentPct);
      document.body.style.willChange = "transform";
      document.body.style.transform = "translate3d(0, -" + y + "px, 0)";
    }
    window.addEventListener("message", function(ev){
      if (ev && ev.data && ev.data.type === "Q8_REEL_SEEK") {
        applyPct(ev.data.percent);
      }
    });
    window.addEventListener("load", function(){ setTimeout(function(){ applyPct(currentPct); }, 140); });
    setTimeout(function(){ applyPct(currentPct); }, 260);
  })();
  </script>`;

  let out = rawHtml;
  const headIdx = out.toLowerCase().lastIndexOf("</head>");
  if (headIdx !== -1) {
    out = out.slice(0, headIdx) + lockCss + out.slice(headIdx);
  } else {
    out = lockCss + out;
  }
  const bodyIdx = out.toLowerCase().lastIndexOf("</body>");
  if (bodyIdx !== -1) {
    out = out.slice(0, bodyIdx) + reelScript + out.slice(bodyIdx);
  } else {
    out = out + reelScript;
  }
  return out;
}

function LockedScaledViewport({
  srcDoc,
  logicalWidth,
  logicalHeight,
  title,
  seekPercent,
  fitMode = "fill-width",
}: {
  srcDoc: string;
  logicalWidth: number;
  logicalHeight: number;
  title: string;
  seekPercent: number;
  fitMode?: "fill-width" | "contain";
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setScale(
          fitMode === "fill-width"
            ? r.width / logicalWidth
            : Math.min(r.width / logicalWidth, r.height / logicalHeight)
        );
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [logicalWidth, logicalHeight, fitMode]);

  useEffect(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "Q8_REEL_SEEK", percent: seekPercent },
        "*"
      );
    } catch {
      // ignore initial frame timing
    }
  }, [seekPercent]);

  return (
    <div
      ref={wrapRef}
      className="relative w-full h-full overflow-hidden bg-[#060912] select-none"
    >
      <iframe
        ref={iframeRef}
        title={title}
        sandbox="allow-scripts allow-same-origin"
        srcDoc={srcDoc}
        onLoad={() => {
          try {
            iframeRef.current?.contentWindow?.postMessage(
              { type: "Q8_REEL_SEEK", percent: seekPercent },
              "*"
            );
          } catch {
            // noop
          }
        }}
        style={{
          width: `${logicalWidth}px`,
          height: `${logicalHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
        className="absolute top-0 left-0 border-0 pointer-events-none"
      />
      {/* Hard non-interactive visual capture shield */}
      <div
        className="absolute inset-0 z-10 cursor-default"
        onContextMenu={(e) => e.preventDefault()}
        aria-hidden="true"
      />
    </div>
  );
}

const SNAPSHOT_SHOTS = [
  { id: "hero", pct: 0, en: "01 · Hero Capture", ar: "01 · الواجهة الرئيسية" },
  { id: "mid", pct: 0.45, en: "02 · Core Layout", ar: "02 · المحتوى والخدمات" },
  { id: "lower", pct: 0.88, en: "03 · Lower & CTA", ar: "03 · الأقسام السفلية" },
] as const;

const REEL_DURATION_SEC = 18;

export function VisualConceptViewer({
  html,
  brandName,
  version,
  device,
  onDeviceChange,
  isAr,
  isFullscreen = false,
}: VisualConceptViewerProps) {
  const [viewMode, setViewMode] = useState<ConceptViewMode>("reel");
  const [isPlaying, setIsPlaying] = useState(true);
  const [reelPct, setReelPct] = useState(0);
  const [activeShotIdx, setActiveShotIdx] = useState(0);

  const lockedDoc = useMemo(() => buildLockedVisualHtml(html, 0), [html]);

  // Smooth 60 FPS Screen-Record Auto-Scroll Playback Loop
  useEffect(() => {
    if (viewMode !== "reel" || !isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      setReelPct((prev) => {
        const next = prev + dt / REEL_DURATION_SEC;
        return next >= 1 ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode, isPlaying]);

  const effectivePercent =
    viewMode === "reel" ? reelPct : SNAPSHOT_SHOTS[activeShotIdx].pct;

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    return `00:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="flex flex-col h-full justify-between bg-[var(--bg-void)]">
      {/* Mode & Responsive Dimension Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 shrink-0">
        {/* Visual Mode Switcher: Auto Screen-Record Reel vs Multi-Shot Snapshots */}
        <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => {
              setViewMode("reel");
              setIsPlaying(true);
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold transition cursor-pointer ${
              viewMode === "reel"
                ? "bg-gradient-to-r from-[#FF4D00] to-[#FF9500] text-white"
                : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>{isAr ? "تسجيل عرض آلي" : "Screen-Record Reel"}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("snapshots")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold transition cursor-pointer ${
              viewMode === "snapshots"
                ? "bg-gradient-to-r from-[#FF4D00] to-[#FF9500] text-white"
                : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{isAr ? "لقطات ثابتة (3)" : "Snapshots (3)"}</span>
          </button>
        </div>

        {/* 3 Responsive Dimensions + Trio Comparison */}
        <div className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-0.5 text-[11px]">
          {(
            [
              { id: "pc", icon: Monitor, label: "PC" },
              { id: "ipad", icon: Tablet, label: "iPad" },
              { id: "phone", icon: Smartphone, label: "Phone" },
              { id: "trio", icon: LayoutGrid, label: isAr ? "الكل" : "All 3" },
            ] as const
          ).map((d) => {
            const Icon = d.icon;
            const active = device === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onDeviceChange(d.id)}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#FF9500] text-[#060504]"
                    : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
                }`}
                title={d.label}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{d.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Hardware Device Visual Stage */}
      <div
        className={`flex-1 flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden ${
          isFullscreen ? "min-h-[calc(100vh-190px)]" : "min-h-[460px]"
        }`}
      >
        {/* PC MONITOR FRAME (1440×900) */}
        {device === "pc" && (
          <div className="w-full max-w-[980px] flex flex-col items-center">
            <div className="w-full aspect-[16/10] rounded-2xl border-[3px] border-[#FF9146]/25 bg-[#0A0705] overflow-hidden shadow-2xl flex flex-col">
              <div className="h-7 bg-[#140D09] border-b border-white/10 px-3 flex items-center justify-between font-mono-tech text-[10px] text-white/55 shrink-0">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D00]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF9500]/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F0BC88]/80" />
                </div>
                <span className="truncate">
                  {brandName} · PC DESKTOP (1440×900) · v{version}
                </span>
                <span className="inline-flex items-center gap-1 text-[#FF9500]">
                  {viewMode === "reel" && isPlaying && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D00] animate-pulse" />
                  )}
                  {viewMode === "reel" ? "REC REEL" : "SNAPSHOT"}
                </span>
              </div>
              <div className="flex-1 min-h-0">
                <LockedScaledViewport
                  srcDoc={lockedDoc}
                  logicalWidth={1440}
                  logicalHeight={900}
                  title={`${brandName} PC Visual Preview`}
                  seekPercent={effectivePercent}
                  fitMode="fill-width"
                />
              </div>
            </div>
            {/* Subtle monitor stand */}
            <div className="h-3 w-28 bg-[#2A1910] rounded-b-md" />
            <div className="h-1.5 w-44 bg-[#3D2416] rounded-full" />
          </div>
        )}

        {/* iPAD PRO TABLET FRAME (768×1024) */}
        {device === "ipad" && (
          <div className="h-full max-h-[540px] aspect-[768/1024] rounded-[26px] border-[7px] border-[#2C1A10] bg-[#0A0705] overflow-hidden shadow-2xl flex flex-col">
            <div className="h-6 bg-[#140D09] border-b border-white/10 px-3 flex items-center justify-between font-mono-tech text-[9px] text-white/55 shrink-0">
              <span>iPad Pro · 768×1024</span>
              <span className="text-[#FF9500]">VISUAL PREVIEW</span>
            </div>
            <div className="flex-1 min-h-0">
              <LockedScaledViewport
                srcDoc={lockedDoc}
                logicalWidth={768}
                logicalHeight={1024}
                title={`${brandName} iPad Visual Preview`}
                seekPercent={effectivePercent}
                fitMode="contain"
              />
            </div>
          </div>
        )}

        {/* iPHONE PRO MOBILE FRAME (390×844) */}
        {device === "phone" && (
          <div className="h-full max-h-[540px] aspect-[390/844] rounded-[36px] border-[7px] border-slate-700 bg-black overflow-hidden shadow-2xl relative flex flex-col">
            <div className="h-6 bg-[#0B101B] flex items-center justify-center shrink-0">
              <div className="h-3.5 w-20 rounded-full bg-black border border-white/10" />
            </div>
            <div className="flex-1 min-h-0">
              <LockedScaledViewport
                srcDoc={lockedDoc}
                logicalWidth={390}
                logicalHeight={844}
                title={`${brandName} Phone Visual Preview`}
                seekPercent={effectivePercent}
                fitMode="contain"
              />
            </div>
          </div>
        )}

        {/* ALL 3 RESPONSIVE DIMENSIONS SIDE-BY-SIDE (PC + iPad + Phone Studio Showcase!) */}
        {device === "trio" && (
          <div className="w-full max-w-[1040px] grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            {/* PC */}
            <div className="md:col-span-6 flex flex-col gap-1.5">
              <div className="font-mono-tech text-[10px] text-[var(--fg-muted)] uppercase">
                PC Desktop · 1440px
              </div>
              <div className="w-full aspect-[16/10] rounded-xl border-2 border-slate-700 bg-[#0B101B] overflow-hidden shadow-xl">
                <LockedScaledViewport
                  srcDoc={lockedDoc}
                  logicalWidth={1440}
                  logicalHeight={900}
                  title="PC Trio Preview"
                  seekPercent={effectivePercent}
                  fitMode="fill-width"
                />
              </div>
            </div>
            {/* iPad */}
            <div className="md:col-span-4 flex flex-col gap-1.5">
              <div className="font-mono-tech text-[10px] text-[var(--fg-muted)] uppercase">
                iPad Tablet · 768px
              </div>
              <div className="w-full aspect-[3/4] max-h-[340px] rounded-2xl border-4 border-slate-700 bg-[#0B101B] overflow-hidden shadow-xl">
                <LockedScaledViewport
                  srcDoc={lockedDoc}
                  logicalWidth={768}
                  logicalHeight={1024}
                  title="iPad Trio Preview"
                  seekPercent={effectivePercent}
                  fitMode="contain"
                />
              </div>
            </div>
            {/* Phone */}
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <div className="font-mono-tech text-[10px] text-[var(--fg-muted)] uppercase">
                Phone · 390px
              </div>
              <div className="w-full aspect-[390/844] max-h-[300px] mx-auto rounded-[22px] border-4 border-slate-700 bg-black overflow-hidden shadow-xl">
                <LockedScaledViewport
                  srcDoc={lockedDoc}
                  logicalWidth={390}
                  logicalHeight={844}
                  title="Phone Trio Preview"
                  seekPercent={effectivePercent}
                  fitMode="contain"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar: Video Scrubber (Reel Mode) OR Snapshot Selector (Snapshots Mode) */}
      <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 shrink-0">
        {viewMode === "reel" ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-[#FF4D00] to-[#FF9500] text-white hover:brightness-110 transition cursor-pointer shrink-0"
              aria-label={isPlaying ? "Pause screen recording" : "Play screen recording"}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setReelPct(0);
                setIsPlaying(true);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] transition cursor-pointer shrink-0"
              aria-label="Restart reel"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <input
              type="range"
              min={0}
              max={1000}
              value={Math.round(reelPct * 1000)}
              onChange={(e) => {
                setIsPlaying(false);
                setReelPct(Number(e.target.value) / 1000);
              }}
              aria-label="Screen record playback timeline"
              className="flex-1 accent-[#FF4D00] cursor-pointer"
            />

            <span className="font-mono-tech text-[11px] text-[var(--fg-secondary)] shrink-0">
              {formatTime(reelPct * REEL_DURATION_SEC)} / {formatTime(REEL_DURATION_SEC)}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {SNAPSHOT_SHOTS.map((shot, idx) => (
              <button
                key={shot.id}
                type="button"
                onClick={() => setActiveShotIdx(idx)}
                className={`rounded-lg border px-3 py-1.5 font-mono-tech text-[11px] font-semibold transition cursor-pointer ${
                  activeShotIdx === idx
                    ? "border-[#FF9500] bg-[#FF4D00]/20 text-[var(--fg-primary)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-void)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
                }`}
              >
                {isAr ? shot.ar : shot.en}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* MANDATORY BOSS NOTE DIRECTLY UNDER RESULT (Approximate Preview · Soura Ta9ribeya · Q8 Tech Dev Team!) */}
      <div className="border-t border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3 shrink-0">
        <div className="flex items-start gap-2.5 max-w-4xl mx-auto">
          <Info className="w-4 h-4 text-[#FF9500] mt-0.5 shrink-0" />
          <p className="text-[11.5px] sm:text-xs leading-relaxed text-[var(--fg-secondary)]">
            {isAr ? (
              <>
                <strong className="text-[var(--fg-primary)]">
                  صورة تقريبية للمشروع (معاينة أولية):
                </strong>{" "}
                هذه النتيجة هي معاينة تقريبية للنتيجة النهائية تم توليدها بالذكاء الاصطناعي المطوّر من قِبل فريق التطوير في{" "}
                <strong className="text-[var(--fg-primary)]">Q8 Tech</strong>، ومشروعك النهائي سيكون بنفس هذا المستوى أو أفضل وبأيدي مهندسينا.
              </>
            ) : (
              <>
                <strong className="text-[var(--fg-primary)]">
                  Approximate Visual Preview (صورة تقريبية):
                </strong>{" "}
                This visual preview is an approximate representation of the final outcome generated with AI built by our development team at{" "}
                <strong className="text-[var(--fg-primary)]">Q8 Tech</strong>. Your final project will match this result — or exceed it — handcrafted by our engineers.
              </>
            )}
          </p>
          <span className="hidden md:inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[9.5px] text-[var(--fg-muted)] shrink-0">
            <Lock className="w-2.5 h-2.5" />
            VISUAL ONLY
          </span>
        </div>
      </div>
    </div>
  );
}
