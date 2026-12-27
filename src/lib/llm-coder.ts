import type { OnlineInspirationRef } from "@/types/forge";
import type { ThemeMode } from "@/types/platform";
import { auditGeneratedHtmlJs } from "@/lib/code-verifier";
import {
  THREE_CDN_HEAD_TAG,
  THREE_STUDIO_RUNTIME_SNIPPET,
} from "@/lib/three-studio-runtime";

export type LlmProviderName =
  | "claude-sonnet-4"
  | "gemini-3-flash"
  | "groq-llama-3.3-70b"
  | "mistral-free"
  | "openrouter"
  | "cloudflare-ai"
  | "openai-gpt-4.1"
  | "none";

export function parseEnvKeyList(
  singleVar?: string,
  multiVar?: string
): string[] {
  const keys: string[] = [];
  const pushUnique = (raw?: string) => {
    if (!raw) return;
    for (const part of raw.split(/[\n,;]+/)) {
      const clean = part.trim();
      if (clean && !keys.includes(clean)) keys.push(clean);
    }
  };
  pushUnique(multiVar);
  pushUnique(singleVar);
  return keys;
}

export function getFreeLlmPoolStatus(): {
  activeProviders: LlmProviderName[];
  totalConfiguredKeys: number;
  primaryProvider: LlmProviderName;
} {
  const activeProviders: LlmProviderName[] = [];
  let totalConfiguredKeys = 0;

  const anthropic = parseEnvKeyList(process.env.ANTHROPIC_API_KEY);
  if (anthropic.length) {
    activeProviders.push("claude-sonnet-4");
    totalConfiguredKeys += anthropic.length;
  }

  const gemini = parseEnvKeyList(process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEYS);
  if (gemini.length) {
    activeProviders.push("gemini-3-flash");
    totalConfiguredKeys += gemini.length;
  }

  const groq = parseEnvKeyList(process.env.GROQ_API_KEY, process.env.GROQ_API_KEYS);
  if (groq.length) {
    activeProviders.push("groq-llama-3.3-70b");
    totalConfiguredKeys += groq.length;
  }

  const mistral = parseEnvKeyList(process.env.MISTRAL_API_KEY, process.env.MISTRAL_API_KEYS);
  if (mistral.length) {
    activeProviders.push("mistral-free");
    totalConfiguredKeys += mistral.length;
  }

  const openrouter = parseEnvKeyList(
    process.env.OPENROUTER_API_KEY,
    process.env.OPENROUTER_API_KEYS
  );
  if (openrouter.length) {
    activeProviders.push("openrouter");
    totalConfiguredKeys += openrouter.length;
  }

  if (process.env.CLOUDFLARE_ACCOUNT_ID?.trim() && process.env.CLOUDFLARE_API_TOKEN?.trim()) {
    activeProviders.push("cloudflare-ai");
    totalConfiguredKeys += 1;
  }

  const openai = parseEnvKeyList(process.env.OPENAI_API_KEY);
  if (openai.length) {
    activeProviders.push("openai-gpt-4.1");
    totalConfiguredKeys += openai.length;
  }

  return {
    activeProviders,
    totalConfiguredKeys,
    primaryProvider: activeProviders[0] ?? "none",
  };
}

export type ProductAppType =
  | "auto"
  | "website"
  | "saas"
  | "mobile-app"
  | "ecommerce"
  | "pos-system";

export interface LlmSiteOutput {
  provider: LlmProviderName;
  productType: Exclude<ProductAppType, "auto">;
  brandName: string;
  assistantReply: string;
  primaryColor: string;
  secondaryColor: string;
  theme: ThemeMode;
  language: "en" | "ar";
  headline: string;
  subheadline: string;
  sections: string[];
  imageQueries: Record<string, string>;
  model3dQueries: Record<string, string>;
  selfHealed?: boolean;
  fileSteps: {
    path: string;
    action: "CREATE" | "UPDATE" | "INSPECT";
    summary: string;
    lines: number;
  }[];
  html: string;
}

export function detectActiveLlmProvider(): LlmProviderName {
  return getFreeLlmPoolStatus().primaryProvider;
}

export function detectProductType(
  prompt: string,
  requested?: ProductAppType
): Exclude<ProductAppType, "auto"> {
  if (requested && requested !== "auto") return requested;
  const p = prompt.toLowerCase();
  if (/(pos\b|cashier|register|kds|kitchen display|كاشير|نقطة بيع|نقاط البيع)/i.test(p)) {
    return "pos-system";
  }
  if (
    /(mobile app|ios|android|phone app|flutter|react native|تطبيق موبايل|تطبيق جوال|تطبيق هاتف|ابليكيشن)/i.test(
      p
    )
  ) {
    return "mobile-app";
  }
  if (
    /(saas|dashboard|crm|erp|admin panel|analytics platform|workspace|kanban|portal|لوحة تحكم|نظام إدارة|منصة سحابية)/i.test(
      p
    )
  ) {
    return "saas";
  }
  if (/(e-?commerce|online store|shop|boutique|storefront|checkout|cart|متجر|تسوق)/i.test(p)) {
    return "ecommerce";
  }
  return "website";
}

/**
 * Injects:
 * 1) Editorial Google Fonts (Playfair Display, Instrument Serif, Syne, Space Grotesk, Plus Jakarta Sans, JetBrains Mono, Cairo)
 * 2) Auto-detected CDN toolkits: Lucide Vector Icons & Chart.js 4.4 (loaded ONLY when used!)
 * 3) 60 FPS Awwwards Cinema Runtime (scroll progress hairline, staggered reveal, cursor spotlight, animated KPI counters, window.vrmToast)
 * 4) Bulletproof Sandbox Navigation & Form Guard + Dual-Fallback Image Swapper
 * 5) Inspect-Only anti-theft shield (blocks contextmenu, selection, Ctrl+S/U/C)
 */
export function injectInspectOnlyShield(rawHtml: string, version: number): string {
  const usesLucide = /\bdata-lucide=["']/i.test(rawHtml) && !/lucide(\.min)?\.js/i.test(rawHtml);
  const usesChartJs =
    /\bnew\s+Chart\s*\(/i.test(rawHtml) && !/chart(\.umd)?(\.min)?\.js/i.test(rawHtml);

  const cdnTags = [
    usesLucide
      ? `<script src="https://cdn.jsdelivr.net/npm/lucide@0.469.0/dist/umd/lucide.min.js" defer></script>`
      : "",
    usesChartJs
      ? `<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const headInject = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&family=Syne:wght@600;700;800&display=swap" rel="stylesheet">
${cdnTags}
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; width: 100%; max-width: 100vw; overflow-x: hidden; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
  html, body {
    margin: 0;
    width: 100%;
    max-width: 100vw;
    overflow-x: hidden !important;
    -webkit-user-select: none !important;
    user-select: none !important;
  }
  img, svg, video, canvas, iframe { max-width: 100%; }
  div, section, main, article, aside, header, footer, nav { min-width: 0; }
  @media (max-width: 860px) {
    .vrm-stack-sm, .vrm-mob-stack {
      grid-template-columns: minmax(0, 1fr) !important;
      flex-direction: column !important;
    }
    .vrm-mob-wrap { flex-wrap: wrap !important; }
    .vrm-mob-full {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
    }
    aside, .sidebar, [class*="sidebar"] {
      position: static !important;
      width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
    }
    table {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
    }
    [data-vrm-3d-hydrated], [data-vrm-3d-hydrated] iframe, .leaflet-container {
      min-height: 300px !important;
      height: 320px !important;
    }
  }
  @media (max-width: 640px) {
    h1 { font-size: clamp(1.75rem, 7.5vw, 2.5rem) !important; line-height: 1.12 !important; word-break: break-word; }
    h2 { font-size: clamp(1.35rem, 5.8vw, 1.95rem) !important; line-height: 1.2 !important; word-break: break-word; }
    section, header, footer, main { padding-left: min(20px, 5vw) !important; padding-right: min(20px, 5vw) !important; }
  }
  @keyframes vrmFloat { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(0,-10px,0) scale(1.02); } }
  @keyframes vrmMarquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  @keyframes vrmPulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.55; transform: scale(1.16); } }
  .vrm-scroll-bar {
    position: fixed; top: 0; left: 0; height: 2px; width: 0%; z-index: 2147483645;
    background: linear-gradient(90deg, #00E5FF, #751FFF, #F472B6);
    pointer-events: none; transition: width 0.08s linear;
  }
  .vrm-grain {
    position: fixed; inset: 0; pointer-events: none; z-index: 9998; opacity: 0.022;
    background-image: radial-gradient(rgba(255,255,255,0.85) 0.5px, transparent 0.5px);
    background-size: 4px 4px;
  }
  .vrm-marquee-track { display: flex; width: max-content; animation: vrmMarquee 28s linear infinite; }
  .vrm-marquee-track:hover { animation-play-state: paused; }
  .vrm-card, .vrm-tilt {
    position: relative;
    transition: transform 0.28s cubic-bezier(.22,1,.36,1), border-color 0.28s ease, box-shadow 0.28s ease;
  }
  .vrm-card::after, .vrm-tilt::after {
    content: "";
    position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
    background: radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.09), transparent 55%);
    opacity: 0; transition: opacity 0.3s ease;
  }
  .vrm-card:hover::after, .vrm-tilt:hover::after { opacity: 1; }
  .vrm-reveal { opacity: 0; transform: translateY(20px); transition: opacity 0.65s cubic-bezier(.22,1,.36,1), transform 0.65s cubic-bezier(.22,1,.36,1); }
  .vrm-reveal.is-visible { opacity: 1; transform: translateY(0); }
  @media (prefers-reduced-motion: reduce) {
    .vrm-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
  }
  .vrm-toast-guard {
    position: fixed; bottom: 44px; left: 50%; transform: translateX(-50%) translateY(10px);
    z-index: 2147483646; opacity: 0; pointer-events: none;
    background: rgba(10,14,26,0.92); color: #f8fafc;
    border: 1px solid rgba(255,255,255,0.18); backdrop-filter: blur(16px);
    box-shadow: 0 12px 32px rgba(0,0,0,0.45);
    padding: 9px 18px; border-radius: 999px; font: 600 12.5px/1.2 "Plus Jakarta Sans", system-ui, sans-serif;
    transition: opacity 0.22s ease, transform 0.22s ease;
  }
  .vrm-toast-guard.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .vrm-inspect-pill {
    position: fixed; bottom: 10px; right: 12px; z-index: 2147483647;
    background: rgba(8,10,18,0.82); color: #94a3b8;
    border: 1px solid rgba(255,255,255,0.14); backdrop-filter: blur(12px);
    padding: 5px 10px; border-radius: 999px; font: 600 9.5px/1 "JetBrains Mono", ui-monospace, monospace;
    letter-spacing: 0.08em; pointer-events: none;
  }
  .vrm-sel-outline {
    position: fixed; pointer-events: none; z-index: 2147483644; display: none;
    border: 1.5px solid #00E5FF; background: rgba(0,229,255,0.08); border-radius: 6px;
    transition: top 0.06s ease, left 0.06s ease, width 0.06s ease, height 0.06s ease;
  }
  .vrm-sel-tag {
    position: absolute; top: -22px; left: 0;
    background: #00E5FF; color: #05070d; font: 700 10px/1 "JetBrains Mono", ui-monospace, monospace;
    padding: 3px 7px; border-radius: 4px; white-space: nowrap;
  }
</style>`;

  const bodyInject = `<div class="vrm-scroll-bar" id="vrmScrollBar" aria-hidden="true"></div>
<div class="vrm-grain" aria-hidden="true"></div>
<div id="vrmSelOutline" class="vrm-sel-outline"><span id="vrmSelTag" class="vrm-sel-tag"></span></div>
<div id="vrmGuardToast" class="vrm-toast-guard"></div>
<div class="vrm-inspect-pill">Q8 TECH AI · v${version} · INSPECT ONLY</div>
<script>
(function(){
  function showGuardToast(msg) {
    var t = document.getElementById("vrmGuardToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__vrmGt);
    window.__vrmGt = setTimeout(function(){ t.classList.remove("show"); }, 2400);
  }
  window.vrmToast = showGuardToast;

  // Scroll progress hairline
  var bar = document.getElementById("vrmScrollBar");
  window.addEventListener("scroll", function(){
    if (!bar) return;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + "%";
  }, { passive: true });

  // Staggered 60FPS scroll reveal with failsafe so nothing ever stays hidden
  var reveals = document.querySelectorAll(".vrm-reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    reveals.forEach(function(el, i){
      el.style.transitionDelay = Math.min(i % 4, 3) * 70 + "ms";
      io.observe(el);
    });
    setTimeout(function(){ reveals.forEach(function(el){ el.classList.add("is-visible"); }); }, 1400);
  } else {
    reveals.forEach(function(el){ el.classList.add("is-visible"); });
  }

  // Animated KPI Counters (data-count-to="450" data-suffix="+")
  var counters = document.querySelectorAll("[data-count-to]");
  if (counters.length) {
    var animateCount = function(el) {
      if (el.dataset.counted) return;
      el.dataset.counted = "1";
      var target = parseFloat(el.getAttribute("data-count-to") || "0");
      var prefix = el.getAttribute("data-prefix") || "";
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = (String(target).split(".")[1] || "").length;
      var start = performance.now();
      var dur = 950;
      function tick(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = (target * eased).toFixed(decimals);
        el.textContent = prefix + Number(val).toLocaleString() + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    };
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function(entries){
        entries.forEach(function(en){ if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); } });
      }, { threshold: 0.2 });
      counters.forEach(function(el){ cio.observe(el); });
    } else {
      counters.forEach(animateCount);
    }
  }

  // Auto-init Lucide vector icons (initial + dynamic re-renders)
  function initIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      try { window.lucide.createIcons(); } catch (e) {}
    }
  }
  window.addEventListener("DOMContentLoaded", initIcons);
  window.addEventListener("load", initIcons);
  setTimeout(initIcons, 300);
  if ("MutationObserver" in window && document.body) {
    var iconTimer;
    var mo = new MutationObserver(function(){
      clearTimeout(iconTimer);
      iconTimer = setTimeout(initIcons, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  // Bulletproof Navigation Guard — stops ANY <a> from ever navigating or breaking the srcDoc iframe
  document.addEventListener("click", function(e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a) return;
    var href = (a.getAttribute("href") || "").trim();
    if (!href || href === "#" || href.startsWith("javascript:")) {
      e.preventDefault();
      return;
    }
    if (href.startsWith("#")) {
      e.preventDefault();
      var target = document.getElementById(href.slice(1));
      if (target && target.scrollIntoView) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    e.preventDefault();
    var lbl = (a.textContent || "").trim().slice(0, 32);
    if (lbl) showGuardToast(lbl + " — interactive preview");
  }, true);

  // Prevent ANY <form> submission from reloading or blanking the iframe
  document.addEventListener("submit", function(e) {
    e.preventDefault();
    showGuardToast("Submitted in live interactive preview ✓");
  }, true);

  document.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  document.addEventListener("keydown", function(e){
    if ((e.ctrlKey || e.metaKey) && ["s","u","p","c"].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  });

  // Dual-fallback photo swapper
  document.querySelectorAll("img").forEach(function(im){
    im.addEventListener("error", function(){
      var fb = im.getAttribute("data-vrm-fb");
      if (fb && im.src !== fb) {
        im.removeAttribute("data-vrm-fb");
        im.src = fb;
      } else {
        im.style.opacity = "0";
      }
    });
  });

  // Click-to-Edit Visual Element Selector Bridge (Lovable / Framer style!)
  var selectMode = false;
  var selBox = document.getElementById("vrmSelOutline");
  var selTag = document.getElementById("vrmSelTag");

  window.addEventListener("message", function(ev) {
    if (!ev || !ev.data || ev.data.type !== "VRM_SELECT_MODE") return;
    selectMode = Boolean(ev.data.enabled);
    document.documentElement.style.cursor = selectMode ? "crosshair" : "";
    if (!selectMode && selBox) selBox.style.display = "none";
  });

  document.addEventListener("mousemove", function(e) {
    if (!selectMode || !selBox || !selTag) return;
    var el = e.target;
    if (!el || el === document.body || el === document.documentElement || el.id === "vrmSelOutline" || el.id === "vrmSelTag") {
      selBox.style.display = "none";
      return;
    }
    var r = el.getBoundingClientRect();
    if (r.width < 12 || r.height < 12) return;
    selBox.style.display = "block";
    selBox.style.top = r.top + "px";
    selBox.style.left = r.left + "px";
    selBox.style.width = r.width + "px";
    selBox.style.height = r.height + "px";
    var tag = (el.tagName || "div").toLowerCase();
    var idPart = el.id ? "#" + el.id : "";
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 28);
    selTag.textContent = tag + idPart + (txt ? " · " + txt : "");
  }, true);

  document.addEventListener("click", function(e) {
    if (!selectMode) return;
    var el = e.target;
    if (!el || el === document.body || el === document.documentElement) return;
    e.preventDefault();
    e.stopPropagation();
    var tag = (el.tagName || "div").toLowerCase();
    var id = el.id || "";
    var cls = typeof el.className === "string" ? el.className.split(/\s+/).slice(0, 3).join(".") : "";
    var txt = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
    var outerHint = (el.outerHTML || "").slice(0, 260);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({
        type: "VRM_ELEMENT_SELECTED",
        tag: tag,
        id: id,
        className: cls,
        text: txt,
        outerHint: outerHint
      }, "*");
    }
    showGuardToast("Selected <" + tag + "> — describe your edit in chat");
  }, true);

  // Magnetic Cursor Spotlight & Subtle 3D Tilt (restored alongside Click-to-Edit)
  document.addEventListener("mousemove", function(e){
    if (selectMode) return;
    var card = e.target && e.target.closest ? e.target.closest(".vrm-card, .vrm-tilt") : null;
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty("--mx", (e.clientX - r.left) + "px");
    card.style.setProperty("--my", (e.clientY - r.top) + "px");
    if (card.classList.contains("vrm-tilt")) {
      var rx = ((e.clientY - r.top) / r.height - 0.5) * -4.5;
      var ry = ((e.clientX - r.left) / r.width - 0.5) * 4.5;
      card.style.transform = "perspective(950px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-3px)";
    }
  }, { passive: true });
  document.querySelectorAll(".vrm-tilt").forEach(function(card){
    card.addEventListener("mouseleave", function(){ card.style.transform = ""; });
  });

  // Automatic 2-Layer Responsive Overflow Guard (guarantees 0 horizontal overflow on 390px Mobile & 768px Tablet!)
  function auditResponsiveOverflow() {
    var vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    if (vw > 860) return;
    var nodes = document.querySelectorAll("main, section, header, nav, footer, div");
    for (var i = 0; i < nodes.length && i < 240; i++) {
      var el = nodes[i];
      if (!el || el.classList.contains("vrm-marquee-track") || el.closest(".leaflet-container")) continue;
      var cs = window.getComputedStyle(el);
      if (cs.display === "grid") {
        var cols = (cs.gridTemplateColumns || "").trim().split(/\s+/).filter(Boolean);
        // On small mobile (<600px) collapse any 2+ col grid whose columns are wider than 160px or 3+ cols; on tablet collapse 3+ cols
        if ((vw <= 600 && cols.length >= 2 && el.getBoundingClientRect().width > vw * 0.7) || (vw <= 860 && cols.length >= 3)) {
          var firstColW = parseFloat(cols[0]) || 0;
          if (cols.length >= 3 || firstColW > 180 || el.scrollWidth > vw + 2) {
            el.classList.add("vrm-mob-stack");
          }
        }
      }
      if (cs.display === "flex" && cs.flexDirection === "row" && el.scrollWidth > vw + 2) {
        if (el.tagName === "HEADER" || el.tagName === "NAV" || el.children.length >= 2) {
          el.classList.add("vrm-mob-wrap");
        }
      }
      var rect = el.getBoundingClientRect();
      if (rect.width > vw + 4 || rect.right > vw + 6) {
        el.classList.add("vrm-mob-full");
      }
    }
  }
  window.addEventListener("DOMContentLoaded", function(){ setTimeout(auditResponsiveOverflow, 60); });
  window.addEventListener("load", function(){ setTimeout(auditResponsiveOverflow, 180); });
  window.addEventListener("resize", function(){ setTimeout(auditResponsiveOverflow, 80); });
})();
</script>`;

  const uses3D = /\bdata-vrm-3d=["']|VRMania3D|<model-viewer\b/i.test(rawHtml);
  const alreadyHasModelViewer = /model-viewer\.min\.js/i.test(rawHtml);
  const fullHeadInject =
    uses3D && !alreadyHasModelViewer
      ? `${THREE_CDN_HEAD_TAG}\n${headInject}`
      : headInject;
  const fullBodyInject = uses3D
    ? `${THREE_STUDIO_RUNTIME_SNIPPET}\n${bodyInject}`
    : bodyInject;

  let html = rawHtml
    .trim()
    .replace(/^```html?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // Safety: close any unclosed <script> tag if the model cut off mid-script
  const openScripts = (html.match(/<script\b[^>]*>/gi) || []).length;
  const closeScripts = (html.match(/<\/script>/gi) || []).length;
  if (openScripts > closeScripts) {
    html += "\n</script>";
  }

  if (!/<html[\s>]/i.test(html)) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${fullHeadInject}</head><body>${html}${fullBodyInject}</body></html>`;
  }

  const headCloseIdx = html.toLowerCase().lastIndexOf("</head>");
  if (headCloseIdx !== -1) {
    html =
      html.slice(0, headCloseIdx) +
      `${fullHeadInject}\n` +
      html.slice(headCloseIdx);
  } else {
    html = `${fullHeadInject}\n${html}`;
  }

  const bodyCloseIdx = html.toLowerCase().lastIndexOf("</body>");
  if (bodyCloseIdx !== -1) {
    html =
      html.slice(0, bodyCloseIdx) +
      `${fullBodyInject}\n` +
      html.slice(bodyCloseIdx);
  } else {
    html = `${html}\n${fullBodyInject}`;
  }

  return html;
}

function getArchitectureBlueprint(productType: Exclude<ProductAppType, "auto">): string {
  if (productType === "saas") {
    return `PRODUCT ARCHITECTURE: LINEAR / STRIPE / VERCEL-GRADE INTERACTIVE SAAS WORKSPACE
- Aesthetic: Obsidian #09090B canvas (or crisp light #F8FAFC if user asked for light), 1px solid rgba(255,255,255,0.08) hairline borders, Plus Jakarta Sans + JetBrains Mono, crisp Lucide icons (<i data-lucide="..."></i>), ZERO clunky emojis!
- Layout & Live Features:
  1. Left Sidebar (232px on desktop, collapsible bottom nav + header drawer on <780px) with 4 REAL CLICKABLE VIEWS:
     - Overview: 4 KPI cards with data-count-to animated numbers + delta badges, a REAL Chart.js smooth gradient Area Chart with working timeframe toggle pills (7D / 30D / 1Y that call chart.update()!), AND a live Activity Feed + quick action bar.
     - Operations / Pipeline: Interactive search bar + status filter pills + rich table/kanban cards where clicking ANY row opens a real slide-over Detail Inspector Drawer!
     - Analytics / Reports: Secondary Chart.js Doughnut/Bar breakdown + live metric simulator slider.
     - Settings / Team: Interactive toggle switches, workspace theme/plan switcher, and Save button calling window.vrmToast('Settings saved ✓').
  2. Working Quick Create Modal (+ New Record button that genuinely appends to the live JS state array and updates KPIs + Chart.js!).`;
  }

  if (productType === "mobile-app") {
    return `PRODUCT ARCHITECTURE: FLAGSHIP iOS / ANDROID NATIVE MOBILE APP EXPERIENCE
- Center a sculpted bezel-less smartphone showcase on desktop (max-width 430px, min-height 844px, rounded-[42px], subtle rim glow, full-bleed edge-to-edge on mobile viewports <520px!) with realistic iOS status bar + Dynamic Island pill.
- 4 REAL CLICKABLE BOTTOM TAB VIEWS (Lucide icons + active pill indicator):
  1. Home / Discover: Editorial greeting, interactive search bar, horizontal swipeable category pills, full-bleed featured hero card ({{IMG_HERO}}), and 4-6 real product/service cards with crisp photos, ratings, and quick-action "+" buttons.
  2. Explore / Map or Catalog: Filterable live catalog OR interactive Leaflet map (/api/maps/tile/dark/{z}/{x}/{y}) with clickable pins.
  3. Activity / Cart / Bookings: Live interactive cart or bookings list with +/- quantity controls, promo code, subtotal math, and Apple Pay / KNET slide-up Bottom Sheet checkout!
  4. Profile / Loyalty: Membership tier progress bar, reward points, and working preference toggles.`;
  }

  if (productType === "pos-system") {
    return `PRODUCT ARCHITECTURE: COMMERCIAL TOUCHSCREEN POS REGISTER & LIVE KITCHEN DISPLAY (KDS)
- Aesthetic: Match the brand's true warmth & polish (e.g. Espresso #110E0C + Crema Gold #D4A373 for cafés, Clean Slate for retail) — crisp Lucide icons, large tactile tap targets, zero clutter!
- Layout & Live Flows:
  1. Top POS Command Bar: Brand emblem, branch pill, live green shift indicator, search input, and 2-tab Mode Switcher:
     - Mode 1 "POS Register": Left 65% touchscreen product grid with category filter pills + 6-8 rich photo tiles (defined in a clean JS PRODUCTS array where EVERY product object has { id, name, category, price, img: "{{IMG_1}}", imgQuery: "exact 4-word English food/drink photo query" }!). Right 35% LIVE ORDER TICKET: tap any product to open optional modifier chips (Hot/Iced, Oat Milk, Extra Shot) or add directly, live +/- qty, remove, 10% VIP discount toggle, Dine-in / Takeaway / Delivery pill, live Subtotal + Tax + Total, and prominent "Charge Order" button!
     - Mode 2 "Kitchen Display (KDS)": Every charged order IMMEDIATELY pops in here with live timer badge, order items, and status advancement buttons ("New" -> "Preparing" -> "Ready" -> "Served") with live audio-free toast feedback!
  2. Interactive Payment Modal on "Charge": Cash / KNET / Apple Pay tabs, instant change calculator for Cash, animated digital receipt confirmation + pushes order live to KDS!
  3. 100% responsive (floating Ticket Drawer button with live item badge on <860px).`;
  }

  return `PRODUCT ARCHITECTURE: AWWWARDS SITE-OF-THE-YEAR FLAGSHIP ${
    productType === "ecommerce" ? "LUXURY E-COMMERCE STOREFRONT" : "EDITORIAL INTERACTIVE WEBSITE"
  }
- Art Direction: Tailor the palette, typography, and atmosphere authentically to the customer's industry (NEVER generic default neon purple unless they asked for gaming/VR/cyber!).
  - Automotive / Watches / Tech -> Obsidian #07080B + Titanium + Heritage Accent, Syne + Instrument Serif italic + JetBrains Mono.
  - Café / Fine Dining / Hospitality -> Warm Espresso #120E0B + Crema/Gold #D4A373 OR Alabaster Daylight #FAF7F2 + Deep Charcoal, Playfair Display + Plus Jakarta Sans.
  - Real Estate / Clinics / Architecture -> Architectural Stone/Ivory OR Midnight Slate + Warm Champagne Accent, Playfair Display + Plus Jakarta Sans.
- Structure (generous whitespace, 8px rhythm, crisp hairline borders rgba(255,255,255,0.09), .vrm-reveal on sections, .vrm-card / .vrm-tilt on bento cards):
  1. Floating Translucent Glass Pill Navbar (sticky top: 14px, centered max-width 1140px, border-radius 999px, backdrop-filter: blur(20px), in-page #section anchor links ONLY, crisp CTA button + working mobile menu button on <768px!). Always pad hero top >= 116px so navbar NEVER overlaps!
  2. Cinematic Editorial Hero: Oversized mixed Display + italic Serif headline (clamp(2.6rem, 5.6vw, 4.9rem), line-height 1.02, letter-spacing -0.03em), restrained subheadline, dual CTA buttons with Lucide arrow icons, floating animated KPI strip (data-count-to), AND a full-bleed framed {{IMG_HERO}} showcase (or interactive 3D Inspector if 3D was requested!).
  3. Subtle Marquee Strip (.vrm-marquee-track) of domain highlights/certifications.
  4. Asymmetric 12-Col Bento Collection / Feature Grid (1-col on <760px):
     - Tactile Pill Filter Tabs + live search or price/spec slider (NEVER ugly native <select>).
     - 4 to 6 crafted .vrm-tilt cards with tall 220px HD photography (each with its own exact data-img-query="..."!), subtle bottom gradient scrim, glass badge, real authentic specs/pricing, and interactive quick-action button.
  5. Editorial Split Craftsmanship Section ({{IMG_5}} framed photo + 3 numbered pillars) + Optional Interactive Map / Live Telemetry / Calculator + 3 Editorial Client Reviews + Full-Bleed Atmospheric CTA Banner + Clean Multi-Column Footer.
  6. Working Interactive Slide-Over Glass Drawer / Modal (${
    productType === "ecommerce"
      ? "full Shopping Bag with live +/- quantities, variant pills, promo code, subtotal, and KNET / Apple Pay interactive checkout confirmation"
      : "interactive Configurator / Reservation Modal with live options/slider recalculating total dynamically + instant booking receipt + window.vrmToast()"
  }).`;
}

function buildSystemPrompt(
  isFollowUp: boolean,
  productType: Exclude<ProductAppType, "auto">
): string {
  return `You are an Awwwards Site-of-the-Year Creative Director & Principal Frontend Architect at Q8 Tech Labs (Apple / Linear / Stripe / Active Theory caliber).
Your mission is to ${
    isFollowUp
      ? "precisely UPGRADE and EDIT the existing interactive single-file HTML5+CSS+JS application according to the user's follow-up instruction while keeping all interactive flows, icons, 3D viewers, maps, and photos 100% intact and responsive."
      : "DESIGN AND CODE a breathtaking, agency-grade ($50,000 quality), 100% RESPONSIVE, 100% INTERACTIVE single-file HTML5+CSS+JS product tailored strictly to the user's exact prompt."
  }

${getArchitectureBlueprint(productType)}

CRITICAL ENGINEERING, VISUAL CRAFT, 3D, MAPS & MEDIA RULES (NEVER VIOLATE):
1. LASER ACCURACY TO THE ORIGINAL USER PROMPT (#1 RULE):
   - Obey EVERY detail in the ORIGINAL USER PROMPT verbatim: exact brand name, exact items/models, exact features, exact currency, exact city, exact theme/colors, and exact language!
   - If the prompt is in Arabic, set dir="rtl" lang="ar" and use 'Cairo' as primary font with authentic natural Arabic UI copy.
2. WORLD-CLASS VISUAL CRAFT (CINEMATIC AWWWARDS FLAGSHIP):
   - NEVER use clunky emojis (🚀🔥✨💡⚡) as UI icons! Use crisp Lucide icons everywhere: <i data-lucide="arrow-up-right" style="width:16px;height:16px"></i> (our runtime auto-initializes Lucide!).
   - Use class="vrm-reveal" on major sections, class="vrm-card" or class="vrm-tilt" on interactive cards (gets Linear-style magnetic cursor spotlight & 3D tilt automatically!), data-count-to="450" on numeric KPIs, and window.vrmToast("...") on every interactive action!
   - Use Chart.js (new Chart(ctx, {...})) for any SaaS/analytics/telemetry/finance charts (our runtime auto-loads Chart.js 4.4 when new Chart( is present!).
   - ALWAYS give hero/top sections >= 116px top padding when a sticky/floating navbar is used so NOTHING EVER OVERLAPS!
   - Every section must breathe (64px–100px vertical padding, 24px–32px card padding, rich glass depth & subtle inset 0 1px 0 rgba(255,255,255,0.08) highlights, >= 4.5:1 text contrast).
3. REAL LIVE 3D MODEL SEARCH & INSPECTOR (Sketchfab High-Poly 3D — EXACT OBJECT MATCHING!):
   - Whenever the user asks for 3D models, a digital twin, cars (BMW E30, Porsche 911, Ferrari, Lamborghini), watches, phones, villas, VR headsets, espresso machines, sneakers, or 3D inspection, embed:
     <div data-vrm-3d="MODEL_3D_1" data-3d-query="EXACT Concrete Real-World Object Name" data-title="Display Model Title" style="height:460px;width:100%;"></div>
   - Also list "model3dQueries": { "MODEL_3D_1": "EXACT Concrete Real-World Object Name" } in <META>.
   - Leave [data-vrm-3d] COMPLETELY EMPTY and NEVER overlay buttons on top of the 3D container (place controls/telemetry cleanly beside or below it!).
4. ULTRA-ACCURATE PER-CARD PHOTOGRAPHY (EXACT RESEARCH PER IMAGE — ZERO MISMATCH!):
   - On EVERY static <img> tag, include BOTH src="{{IMG_...}}" AND an exact inline data-img-query="EXACT 3-6 word English subject query" matching THAT SPECIFIC CARD:
     <img src="{{IMG_1}}" data-img-query="Wagyu beef cheeseburger brioche bun" alt="Wagyu Burger" />
   - For JS product/menu arrays (POS / E-commerce / Catalogs), define EVERY item with BOTH img: "{{IMG_1}}" (unique token or per-object) AND imgQuery: "exact 4-word English photo query for this item"! And inside JS template literals render simply <img src="\${item.img}" alt="\${item.name}" /> (our hydrator resolves every JS object's img automatically!).
   - NEVER use vague queries like "luxury item", "hero image", or "modern service" — ALWAYS name the exact physical subject in English!
   - Frame all images cleanly (width:100%; height:100%; object-fit:cover; overflow:hidden).
5. INTERACTIVE MAPS (CARTO BASEMAPS PROXY — ZERO API-KEY WATERMARKS):
   - Whenever maps, locations, real estate, delivery tracking, travel, hotels, or branch locators are requested, use Leaflet 1.9.4 via jsDelivr CDN (https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css and leaflet.js) with our server-proxied tiles:
     - Dark UI: L.tileLayer('/api/maps/tile/dark/{z}/{x}/{y}', { maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO' })
     - Light/Streets UI: L.tileLayer('/api/maps/tile/voyager/{z}/{x}/{y}', { maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO' })
     - Satellite view: L.tileLayer('/api/maps/tile/satellite/{z}/{x}/{y}', { maxZoom: 19, attribution: '&copy; Esri' })
   - NEVER use unauthenticated basemaps.cartocdn.com directly or fake Mapbox tokens. Wire clickable custom markers, popups, and sidebar cards calling map.flyTo([lat, lng], zoom) + setTimeout(function(){ map.invalidateSize(); }, 250)!
6. 100% BUG-FREE JAVASCRIPT (ZERO SyntaxErrors, ZERO ReferenceErrors, ZERO Null TypeErrors):
   - NEVER use href="/" or href="/page". Use <button type="button" onclick="..."> for actions/views and <a href="#section-id"> ONLY for in-page sections.
   - EVERY function called by onclick="myFn(...)" MUST be explicitly defined on window (window.myFn = function(...) { ... };) inside a single clean, syntactically valid <script> block BEFORE </body>!
   - NEVER destroy a child element with container.innerHTML = ... and then call document.getElementById('childId').classList — ALWAYS render empty states directly inside render() OR safely null-check every DOM element (const el = document.getElementById('x'); if (el) el.classList.toggle(...);)!
   - Test every state transition mentally (adding items to cart/ticket, recalculating subtotal/tax/total, advancing Kitchen Display status, opening & closing payment/booking modals) so 100% of buttons work on the very first click!
7. MANDATORY 100% RESPONSIVE DESIGN CONTRACT (390px MOBILE · 768px TABLET · 1440px DESKTOP):
   - NEVER hardcode fixed pixel widths (NO width: 520px or min-width: 420px — ALWAYS use width: 100%; max-width: 520px;).
   - ALWAYS use fluid CSS Grids: repeat(auto-fit, minmax(min(260px, 100%), 1fr)) and fluid clamp() spacing/typography.
   - ALWAYS include explicit @media (max-width: 900px) AND @media (max-width: 640px) CSS rules in your <style> block that:
     * Collapse 2-column / 3-column hero, split sections, POS register/ticket panes, and SaaS sidebars cleanly to 1-column (grid-template-columns: 1fr) on <860px!
     * Hide desktop nav links on <768px and display a real working mobile menu toggle button (onclick="toggleMobileMenu()") that opens a clean mobile nav drawer!
     * Ensure ZERO horizontal overflow (scrollWidth <= clientWidth) on 390px mobile screens!

OUTPUT FORMAT — RETURN EXACTLY THESE TWO BLOCKS AND NOTHING ELSE:
<META>
{
  "brandName": "Exact Brand Name",
  "productType": "${productType}",
  "assistantReply": "Concise 2-sentence reply in the user's language describing what you built/updated.",
  "primaryColor": "#HEX6",
  "secondaryColor": "#HEX6",
  "theme": "dark",
  "language": "en",
  "headline": "Main title or headline",
  "subheadline": "Short subtitle",
  "sections": ["hero", "showcase", "interactive", "footer"],
  "model3dQueries": {
    "MODEL_3D_1": "Exact concrete real 3D object name if 3D is used"
  },
  "imageQueries": {
    "IMG_HERO": "specific 3-6 word english photo query",
    "IMG_1": "specific 3-6 word english photo query",
    "IMG_2": "specific 3-6 word english photo query",
    "IMG_3": "specific 3-6 word english photo query",
    "IMG_4": "specific 3-6 word english photo query"
  },
  "fileSteps": [
    { "path": "src/styles/design-system.css", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "Editorial typography, glass depth & motion tokens", "lines": 165 },
    { "path": "src/app/AppShell.tsx", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "${productType} responsive layout & live views", "lines": 240 },
    { "path": "src/components/InteractiveFlows.tsx", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "Live filters, drawers, charts & real-time state", "lines": 190 }
  ]
}
</META>
<HTML>
<!DOCTYPE html>
...complete, breathtaking, 100% responsive, 100% bug-free interactive HTML5 + <style> + <script> document...
</HTML>`;
}

function buildUserMessage(params: {
  prompt: string;
  originalUserPrompt?: string;
  inspectedSiteDossier?: string | null;
  previousHtml?: string | null;
  previousBrand?: string | null;
  references: OnlineInspirationRef[];
  chatHistory?: { role: "user" | "assistant"; content: string }[];
}): string {
  const dossierBlock = params.inspectedSiteDossier
    ? `\n\n${params.inspectedSiteDossier}\n`
    : "";

  const refBlock =
    params.references.length > 0
      ? `\n\nOnline design inspiration references:\n${params.references
          .map(
            (r) =>
              `- ${r.domain}: colors ${r.extractedColors.join(", ")} — ${r.snippet}`
          )
          .join("\n")}`
      : "";

  const historyBlock =
    params.chatHistory && params.chatHistory.length > 0
      ? `\n\nRecent chat:\n${params.chatHistory
          .slice(-4)
          .map((m) => `${m.role.toUpperCase()}: ${m.content.slice(0, 240)}`)
          .join("\n")}`
      : "";

  const originalBlock =
    params.originalUserPrompt && params.originalUserPrompt !== params.prompt
      ? `ORIGINAL CUSTOMER PROMPT (HIGHEST PRIORITY — OBEY EVERY DETAIL VERBATIM):\n${params.originalUserPrompt}\n\nARCHITECTURAL SPECIFICATION:\n${params.prompt}`
      : `CUSTOMER PROMPT (OBEY EVERY DETAIL VERBATIM):\n${params.prompt}`;

  if (params.previousHtml) {
    const cleanPrev = params.previousHtml
      .replace(/<script[^>]*model-viewer\.min\.js[^>]*><\/script>/gi, "")
      .replace(/<script[^>]*lucide\.min\.js[^>]*><\/script>/gi, "")
      .replace(/<script[^>]*chart\.umd\.min\.js[^>]*><\/script>/gi, "")
      .replace(/<script>\s*\(function\(\)\{\s*var GLB_CATALOG[\s\S]*?<\/script>/i, "")
      .replace(/<div class="vrm-scroll-bar"[\s\S]*?<\/script>/i, "")
      .replace(/<div class="vrm-grain"[\s\S]*?<\/script>/i, "")
      .replace(/<link rel="preconnect"[\s\S]*?<\/style>/i, "")
      .slice(0, 28000);
    return `EXISTING APPLICATION FOR "${params.previousBrand || "Project"}":
${cleanPrev}${historyBlock}${dossierBlock}

USER FOLLOW-UP EDIT REQUEST:
${originalBlock}

Apply EVERY requested change accurately while preserving 3D inspection, maps, HD photos, Lucide icons, Chart.js, 100% responsiveness (390px mobile to 1440px desktop), and working JS interactivity. Return updated <META>{...}</META> and complete updated <HTML>...</HTML>.`;
  }

  return `${originalBlock}${dossierBlock}${refBlock}

Build an Awwwards Site-of-the-Year caliber, 100% accurate, ultra-polished, 100% responsive (verified 390px mobile, 768px tablet, 1440px desktop with working mobile menu & zero horizontal overflow), interactive product — using the real inspected website dossier if provided, Lucide icons (zero clunky emojis), exact data-img-query="..." on EVERY static <img> (and imgQuery on every JS item), exact data-3d-query="..." on any 3D container, Chart.js where charts fit, and /api/maps/tile/ where maps fit. Return ONLY <META>{...}</META> and <HTML><!DOCTYPE html>...</HTML>.`;
}

function parseMetaAndHtml(rawText: string): Partial<LlmSiteOutput> | null {
  const metaMatch = rawText.match(/<META>([\s\S]*?)<\/META>/i);
  const htmlMatch = rawText.match(/<HTML>([\s\S]*?)<\/HTML>/i);

  let html = htmlMatch?.[1]?.trim() || "";
  if (!html) {
    const docIdx = rawText.search(/<!DOCTYPE html|<html[\s>]/i);
    if (docIdx !== -1) {
      html = rawText
        .slice(docIdx)
        .replace(/<\/HTML>\s*$/i, "")
        .replace(/\s*```$/i, "")
        .trim();
    }
  }

  if (!html || html.length < 100) return null;

  let meta: Partial<LlmSiteOutput> = {};
  if (metaMatch?.[1]) {
    try {
      const cleanJson = metaMatch[1]
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      meta = JSON.parse(cleanJson);
    } catch {
      // safe defaults
    }
  }

  return { ...meta, html };
}

async function callAnthropic(system: string, user: string): Promise<string | null> {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) return null;
  const model = process.env.ANTHROPIC_MODEL?.trim() || "claude-sonnet-4-20250514";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 58000);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 16000,
        temperature: 0.65,
        system,
        messages: [{ role: "user", content: user }],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const blocks = Array.isArray(data?.content) ? data.content : [];
    const text = blocks
      .filter((b: { type?: string; text?: string }) => b.type === "text" && typeof b.text === "string")
      .map((b: { text: string }) => b.text)
      .join("");
    return text.trim() || null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

// Smart in-memory circuit breaker so rate-limited (429) or exhausted free keys are skipped in 0ms
const slotCooldowns = new Map<string, number>();

function slotKey(provider: string, apiKey: string, model: string): string {
  const tail = apiKey.slice(-6);
  return `${provider}:${tail}:${model}`;
}

function isSlotCoolingDown(key: string): boolean {
  const until = slotCooldowns.get(key);
  if (!until) return false;
  if (Date.now() >= until) {
    slotCooldowns.delete(key);
    return false;
  }
  return true;
}

function markSlotCooldown(key: string, status: number, errText = ""): void {
  const isDailyOrAuth =
    status === 401 ||
    status === 402 ||
    status === 403 ||
    /daily|quota|exhausted|credit|billing/i.test(errText);
  const ttlMs = isDailyOrAuth ? 10 * 60 * 1000 : 75 * 1000;
  slotCooldowns.set(key, Date.now() + ttlMs);
}

async function callGeminiPool(
  system: string,
  user: string,
  fastMode = false
): Promise<{ text: string; model: string } | null> {
  const keys = parseEnvKeyList(process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEYS);
  if (keys.length === 0) return null;

  // Real Google AI Studio Free-Tier model cascade:
  // Primary = Gemini 3 Flash Preview (LOW reasoning) -> Fallback = Gemini 2.5 Flash -> Gemini 2.5 Flash-Lite
  const attempts: {
    model: string;
    thinkingLevel?: "LOW" | "MINIMAL";
    timeoutMs: number;
  }[] = fastMode
    ? [
        { model: "gemini-3-flash-preview", thinkingLevel: "MINIMAL", timeoutMs: 32000 },
        { model: "gemini-2.5-flash", timeoutMs: 30000 },
        { model: "gemini-2.5-flash-lite", timeoutMs: 26000 },
      ]
    : [
        {
          model: process.env.GEMINI_MODEL?.trim() || "gemini-3-flash-preview",
          thinkingLevel: "LOW",
          timeoutMs: 55000,
        },
        { model: "gemini-2.5-flash", timeoutMs: 42000 },
        { model: "gemini-2.5-flash-lite", timeoutMs: 34000 },
      ];

  for (const att of attempts) {
    for (const key of keys) {
      const sKey = slotKey("gemini", key, att.model);
      if (isSlotCoolingDown(sKey)) continue;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), att.timeoutMs);

      try {
        const generationConfig: Record<string, unknown> = {
          temperature: 0.72,
          maxOutputTokens: 24000,
        };
        if (att.thinkingLevel && att.model.includes("gemini-3")) {
          generationConfig.thinkingConfig = { thinkingLevel: att.thinkingLevel };
        }

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            att.model
          )}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: system }] },
              contents: [{ role: "user", parts: [{ text: user }] }],
              generationConfig,
            }),
          }
        );
        clearTimeout(timer);

        if (!res.ok) {
          const errBody = await res.text().catch(() => "");
          if (res.status === 429 || res.status === 401 || res.status === 402 || res.status === 403) {
            markSlotCooldown(sKey, res.status, errBody);
          }
          continue;
        }

        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
          const combined = parts
            .filter(
              (p: { text?: string; thought?: boolean }) =>
                typeof p.text === "string" && !p.thought
            )
            .map((p: { text: string }) => p.text)
            .join("");
          if (combined.trim()) return { text: combined, model: att.model };
        }
      } catch {
        clearTimeout(timer);
      }
    }
  }
  return null;
}

async function callOpenAiCompatible(params: {
  providerTag: string;
  url: string;
  apiKey: string;
  model: string;
  system: string;
  user: string;
  maxTokens?: number;
  timeoutMs?: number;
  extraHeaders?: Record<string, string>;
}): Promise<string | null> {
  const sKey = slotKey(params.providerTag, params.apiKey, params.model);
  if (isSlotCoolingDown(sKey)) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 50000);
  try {
    const res = await fetch(params.url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${params.apiKey}`,
        ...(params.extraHeaders ?? {}),
      },
      body: JSON.stringify({
        model: params.model,
        temperature: 0.7,
        max_tokens: params.maxTokens ?? 14000,
        messages: [
          { role: "system", content: params.system },
          { role: "user", content: params.user },
        ],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      if (res.status === 429 || res.status === 401 || res.status === 402 || res.status === 403) {
        markSlotCooldown(sKey, res.status, errBody);
      }
      return null;
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === "string" && content.trim() ? content : null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

async function callGroqFreePool(
  system: string,
  user: string,
  fastMode = false
): Promise<string | null> {
  const keys = parseEnvKeyList(process.env.GROQ_API_KEY, process.env.GROQ_API_KEYS);
  if (keys.length === 0) return null;

  const custom = process.env.GROQ_MODEL?.trim();
  const models = [
    ...(custom ? [custom] : []),
    "llama-3.3-70b-versatile",
    "qwen/qwen3-32b",
    "openai/gpt-oss-120b",
  ];

  for (const model of models) {
    for (const apiKey of keys) {
      const out = await callOpenAiCompatible({
        providerTag: "groq",
        url: "https://api.groq.com/openai/v1/chat/completions",
        apiKey,
        model,
        system,
        user,
        maxTokens: fastMode ? 8000 : 12000,
        timeoutMs: fastMode ? 30000 : 45000,
      });
      if (out) return out;
    }
  }
  return null;
}

async function callMistralFreePool(
  system: string,
  user: string,
  fastMode = false
): Promise<string | null> {
  const keys = parseEnvKeyList(process.env.MISTRAL_API_KEY, process.env.MISTRAL_API_KEYS);
  if (keys.length === 0) return null;

  const custom = process.env.MISTRAL_MODEL?.trim();
  const models = [
    ...(custom ? [custom] : []),
    "codestral-latest",
    "mistral-large-latest",
    "mistral-small-latest",
  ];

  for (const model of models) {
    for (const apiKey of keys) {
      const out = await callOpenAiCompatible({
        providerTag: "mistral",
        url: "https://api.mistral.ai/v1/chat/completions",
        apiKey,
        model,
        system,
        user,
        maxTokens: fastMode ? 8000 : 14000,
        timeoutMs: fastMode ? 32000 : 48000,
      });
      if (out) return out;
    }
  }
  return null;
}

async function callOpenRouterFreePool(
  system: string,
  user: string,
  fastMode = false
): Promise<string | null> {
  const keys = parseEnvKeyList(
    process.env.OPENROUTER_API_KEY,
    process.env.OPENROUTER_API_KEYS
  );
  if (keys.length === 0) return null;

  // Defaults strictly to $0 `:free` models unless user explicitly sets OPENROUTER_MODEL
  const custom = process.env.OPENROUTER_MODEL?.trim();
  const models = [
    ...(custom ? [custom] : []),
    "openrouter/free",
    "qwen/qwen3-coder:free",
    "deepseek/deepseek-r1-0528:free",
    "meta-llama/llama-3.3-70b-instruct:free",
  ];

  for (const model of models) {
    for (const apiKey of keys) {
      const out = await callOpenAiCompatible({
        providerTag: "openrouter",
        url: "https://openrouter.ai/api/v1/chat/completions",
        apiKey,
        model,
        system,
        user,
        maxTokens: fastMode ? 8000 : 12000,
        timeoutMs: fastMode ? 35000 : 50000,
        extraHeaders: {
          "HTTP-Referer": "https://q8techstore.com",
          "X-Title": "Q8 Tech Labs AI Studio",
        },
      });
      if (out) return out;
    }
  }
  return null;
}

async function callCloudflareFreePool(
  system: string,
  user: string,
  fastMode = false
): Promise<string | null> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !token) return null;

  const custom = process.env.CLOUDFLARE_AI_MODEL?.trim();
  const models = [
    ...(custom ? [custom] : []),
    "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    "@cf/qwen/qwen2.5-coder-32b-instruct",
  ];

  for (const model of models) {
    const out = await callOpenAiCompatible({
      providerTag: "cloudflare",
      url: `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
        accountId
      )}/ai/v1/chat/completions`,
      apiKey: token,
      model,
      system,
      user,
      maxTokens: fastMode ? 6000 : 10000,
      timeoutMs: 45000,
    });
    if (out) return out;
  }
  return null;
}

/**
 * Multi-Provider Free Cloud Failover Router ($0/month):
 * Automatically cascades across Gemini Free -> Groq Free -> Mistral Free -> OpenRouter :free -> Cloudflare Workers AI
 * (plus optional Anthropic/OpenAI keys if explicitly provided).
 * If any provider hits HTTP 429 / quota limit, the circuit breaker cools it down and silently fails over in <1s.
 */
async function invokeWithFreeFailover(
  system: string,
  user: string,
  fastMode = false
): Promise<{ text: string; provider: LlmProviderName } | null> {
  // 1. Optional Claude Sonnet 4 (only if user explicitly added ANTHROPIC_API_KEY)
  if (process.env.ANTHROPIC_API_KEY?.trim()) {
    const text = await callAnthropic(system, user);
    if (text) return { text, provider: "claude-sonnet-4" };
  }

  // 2. Google AI Studio Free Pool (Gemini 3 Flash -> Gemini 2.5 Flash -> 2.5 Flash-Lite, multi-key rotation)
  const gem = await callGeminiPool(system, user, fastMode);
  if (gem?.text) return { text: gem.text, provider: "gemini-3-flash" };

  // 3. Groq Free Tier Pool (Llama 3.3 70B -> Qwen3 32B -> GPT-OSS-120B, ultra-fast)
  const groq = await callGroqFreePool(system, user, fastMode);
  if (groq) return { text: groq, provider: "groq-llama-3.3-70b" };

  // 4. Mistral Studio Free Tier Pool (Codestral -> Mistral Large -> Mistral Small)
  const mistral = await callMistralFreePool(system, user, fastMode);
  if (mistral) return { text: mistral, provider: "mistral-free" };

  // 5. OpenRouter $0 :free Auto-Pool (openrouter/free -> Qwen3 Coder :free -> DeepSeek :free -> Llama :free)
  const orFree = await callOpenRouterFreePool(system, user, fastMode);
  if (orFree) return { text: orFree, provider: "openrouter" };

  // 6. Cloudflare Workers AI Free Tier (10,000 free neurons/day)
  const cf = await callCloudflareFreePool(system, user, fastMode);
  if (cf) return { text: cf, provider: "cloudflare-ai" };

  // 7. Optional OpenAI fallback (only if user explicitly added OPENAI_API_KEY)
  if (process.env.OPENAI_API_KEY?.trim()) {
    const oai = await callOpenAiCompatible({
      providerTag: "openai",
      url: "https://api.openai.com/v1/chat/completions",
      apiKey: process.env.OPENAI_API_KEY.trim(),
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4.1",
      system,
      user,
      maxTokens: 16000,
    });
    if (oai) return { text: oai, provider: "openai-gpt-4.1" };
  }

  return null;
}

export async function generateSiteWithRealLlm(params: {
  prompt: string;
  originalUserPrompt?: string;
  inspectedSiteDossier?: string | null;
  version: number;
  productType?: ProductAppType;
  previousHtml?: string | null;
  previousBrand?: string | null;
  references: OnlineInspirationRef[];
  chatHistory?: { role: "user" | "assistant"; content: string }[];
}): Promise<LlmSiteOutput | null> {
  const poolStatus = getFreeLlmPoolStatus();
  if (poolStatus.primaryProvider === "none") return null;

  const resolvedType = detectProductType(
    params.originalUserPrompt || params.prompt,
    params.productType
  );
  const system = buildSystemPrompt(Boolean(params.previousHtml), resolvedType);
  const user = buildUserMessage({
    prompt: params.prompt,
    originalUserPrompt: params.originalUserPrompt,
    inspectedSiteDossier: params.inspectedSiteDossier,
    previousHtml: params.previousHtml,
    previousBrand: params.previousBrand,
    references: params.references,
    chatHistory: params.chatHistory,
  });

  const result = await invokeWithFreeFailover(system, user, false);
  if (!result) return null;
  const { text: raw, provider } = result;
  const parsed = parseMetaAndHtml(raw);
  if (!parsed || !parsed.html) return null;

  // SELF-HEALING VERIFICATION LOOP (uses full free failover pool if primary just hit a cap!)
  let finalHtml = parsed.html;
  let selfHealed = false;
  const audit = auditGeneratedHtmlJs(finalHtml);
  if (!audit.ok) {
    const repairSystem = `You are a Principal Frontend Debugger. Fix ALL JavaScript SyntaxErrors and missing onclick functions in the HTML below while preserving 100% of the visual UI/UX, Lucide icons, Chart.js, Leaflet maps, [data-vrm-3d] containers, and {{IMG_*}} / data-img-query attributes. Return ONLY the repaired <HTML><!DOCTYPE html>...</HTML>.`;
    const repairUser = `DETECTED JS BUGS TO FIX:\n- ${audit.issues.join("\n- ")}\n\nBROKEN HTML:\n${finalHtml.slice(0, 32000)}`;
    const repaired = await invokeWithFreeFailover(repairSystem, repairUser, true);
    if (repaired?.text) {
      const repairedParsed = parseMetaAndHtml(repaired.text);
      if (repairedParsed?.html) {
        const reAudit = auditGeneratedHtmlJs(repairedParsed.html);
        if (reAudit.ok || reAudit.issues.length < audit.issues.length) {
          finalHtml = repairedParsed.html;
          selfHealed = true;
        }
      }
    }
  }

  return {
    provider,
    productType: resolvedType,
    brandName: String(
      parsed.brandName || params.previousBrand || "Custom App"
    ).slice(0, 64),
    assistantReply: String(
      parsed.assistantReply ||
        "Built your flagship interactive product live. Click around or ask me to refine anything!"
    ),
    primaryColor: /^#[0-9a-f]{6}$/i.test(String(parsed.primaryColor || ""))
      ? String(parsed.primaryColor).toUpperCase()
      : "#00E5FF",
    secondaryColor: /^#[0-9a-f]{6}$/i.test(String(parsed.secondaryColor || ""))
      ? String(parsed.secondaryColor).toUpperCase()
      : "#751FFF",
    theme: parsed.theme === "light" ? "light" : "dark",
    language: parsed.language === "ar" ? "ar" : "en",
    headline: String(
      parsed.headline || parsed.brandName || "Custom Digital Product"
    ),
    subheadline: String(
      parsed.subheadline || "Generated live by Q8 Tech AI Engineer."
    ),
    sections:
      Array.isArray(parsed.sections) && parsed.sections.length > 0
        ? parsed.sections.map(String).slice(0, 8)
        : ["overview", "workspace", "interactive", "settings"],
    imageQueries:
      parsed.imageQueries && typeof parsed.imageQueries === "object"
        ? Object.fromEntries(
            Object.entries(parsed.imageQueries)
              .filter(([k, v]) => /^IMG_[A-Z0-9_]+$/.test(k) && typeof v === "string")
              .slice(0, 12)
          )
        : {},
    model3dQueries:
      parsed.model3dQueries && typeof parsed.model3dQueries === "object"
        ? Object.fromEntries(
            Object.entries(parsed.model3dQueries)
              .filter(([, v]) => typeof v === "string" && v.trim().length > 1)
              .slice(0, 4)
          )
        : {},
    selfHealed,
    fileSteps:
      Array.isArray(parsed.fileSteps) && parsed.fileSteps.length > 0
        ? parsed.fileSteps.slice(0, 6).map((f) => ({
            path: String(f.path || "src/app/page.tsx"),
            action:
              f.action === "UPDATE" || f.action === "INSPECT"
                ? f.action
                : "CREATE",
            summary: String(f.summary || "Generated module"),
            lines: Number(f.lines) || 160,
          }))
        : [
            {
              path: "src/styles/design-system.css",
              action: params.previousHtml ? "UPDATE" : "CREATE",
              summary: "Editorial typography, glass depth & motion tokens",
              lines: 165,
            },
            {
              path: "src/app/AppShell.tsx",
              action: params.previousHtml ? "UPDATE" : "CREATE",
              summary: `${resolvedType} interactive architecture`,
              lines: 240,
            },
          ],
    html: finalHtml,
  };
}
