import type { OnlineInspirationRef } from "@/types/forge";
import type { ThemeMode } from "@/types/platform";

export type LlmProviderName =
  | "gemini-3.5-flash"
  | "groq-llama-3.3-70b"
  | "openrouter"
  | "openai-gpt-4o-mini"
  | "none";

export interface LlmSiteOutput {
  provider: LlmProviderName;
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
  fileSteps: {
    path: string;
    action: "CREATE" | "UPDATE" | "INSPECT";
    summary: string;
    lines: number;
  }[];
  html: string;
}

export function detectActiveLlmProvider(): LlmProviderName {
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini-3.5-flash";
  if (process.env.GROQ_API_KEY?.trim()) return "groq-llama-3.3-70b";
  if (process.env.OPENROUTER_API_KEY?.trim()) return "openrouter";
  if (process.env.OPENAI_API_KEY?.trim()) return "openai-gpt-4o-mini";
  return "none";
}

/**
 * Injects:
 * 1) Premium Google Fonts (Syne, Plus Jakarta Sans, Instrument Serif, JetBrains Mono, Cairo)
 * 2) Zero-lag 60 FPS Awwwards motion, glassmorphism, marquee & film-grain utility foundation
 * 3) Inspect-Only anti-theft shield (blocks contextmenu, selection, Ctrl+S/U/C)
 */
export function injectInspectOnlyShield(rawHtml: string, version: number): string {
  const headInject = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  html { scroll-behavior: smooth; }
  html, body { -webkit-user-select: none !important; user-select: none !important; overflow-x: hidden; }
  @keyframes vrmFloat { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(0,-14px,0) scale(1.03); } }
  @keyframes vrmMarquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  @keyframes vrmPulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.55; transform: scale(1.18); } }
  .vrm-grain {
    position: fixed; inset: 0; pointer-events: none; z-index: 9998; opacity: 0.032;
    background-image: radial-gradient(rgba(255,255,255,0.8) 0.5px, transparent 0.5px);
    background-size: 4px 4px;
  }
  .vrm-marquee-track { display: flex; width: max-content; animation: vrmMarquee 26s linear infinite; }
  .vrm-marquee-track:hover { animation-play-state: paused; }
  .vrm-tilt { transition: transform 0.25s cubic-bezier(.22,1,.36,1), border-color 0.25s ease, box-shadow 0.25s ease; transform-style: preserve-3d; }
  .vrm-reveal { opacity: 0; transform: translateY(18px); transition: opacity 0.65s cubic-bezier(.22,1,.36,1), transform 0.65s cubic-bezier(.22,1,.36,1); }
  .vrm-reveal.is-in { opacity: 1; transform: translateY(0); }
  .vrm-inspect-pill {
    position: fixed; bottom: 12px; right: 14px; z-index: 2147483647;
    background: rgba(8,10,18,0.84); color: #94a3b8;
    border: 1px solid rgba(255,255,255,0.14); backdrop-filter: blur(12px);
    padding: 5px 11px; border-radius: 999px; font: 600 10px/1 "JetBrains Mono", ui-monospace, monospace;
    letter-spacing: 0.08em; pointer-events: none;
  }
</style>`;

  const bodyInject = `<div class="vrm-grain" aria-hidden="true"></div>
<div class="vrm-inspect-pill">VR MANIA AI · v${version} · INSPECT ONLY</div>
<script>
  document.addEventListener("contextmenu", function(e){ e.preventDefault(); });
  document.addEventListener("keydown", function(e){
    if ((e.ctrlKey || e.metaKey) && ["s","u","p","c"].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  });
  (function(){
    var els = document.querySelectorAll(".vrm-reveal");
    if ("IntersectionObserver" in window && els.length) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){ if (en.isIntersecting) en.target.classList.add("is-in"); });
      }, { threshold: 0.08 });
      els.forEach(function(el){ io.observe(el); });
    } else {
      els.forEach(function(el){ el.classList.add("is-in"); });
    }
    document.querySelectorAll("img").forEach(function(im){
      im.addEventListener("error", function(){
        im.style.opacity = "0";
      });
    });
    document.querySelectorAll(".vrm-tilt").forEach(function(card){
      card.addEventListener("mousemove", function(e){
        var r = card.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
        card.style.transform = "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function(){
        card.style.transform = "";
      });
    });
  })();
</script>`;

  let html = rawHtml
    .trim()
    .replace(/^```html?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!/<html[\s>]/i.test(html)) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${headInject}</head><body>${html}${bodyInject}</body></html>`;
  }

  if (/<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, `${headInject}\n</head>`);
  } else {
    html = `${headInject}\n${html}`;
  }

  if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, `${bodyInject}\n</body>`);
  } else {
    html = `${html}\n${bodyInject}`;
  }

  return html;
}

function buildSystemPrompt(isFollowUp: boolean): string {
  return `You are a Principal Frontend Engineer and Creative Director at VR Mania Labs.
Your mission is to ${
    isFollowUp
      ? "precisely UPGRADE and EDIT the existing HTML/CSS/JS website based on the user's follow-up instruction."
      : "DESIGN AND CODE a complete single-file HTML5+CSS+JS website tailored exactly to the user's prompt."
  }

PROMPT-FIRST DESIGN RULES (CRITICAL):
- The user's prompt is the source of truth. Follow every explicit request exactly: brand, industry, purpose, products, sections, layout, colors, currency, city, language, tone, and interactions.
- NEVER add a forced layout, section, component, animation, product, or feature that the prompt did not request.
- If the prompt asks for a simple website, create a simple website. If it asks for a complex website, create a complex website.
- Do not assume a luxury, bento, e-commerce, booking, review, marquee, modal, or Awwwards template unless the prompt calls for it.
- If the prompt is vague, make a tasteful, coherent design. If the prompt is specific, prioritize the specific instructions over generic design preferences.
- Use the supplied fonts and visual craft only when they fit the requested design.
- Use real photography tokens only when the prompt or website type genuinely needs imagery. If you use tokens, add only the tokens actually present in the HTML to "imageQueries", with clean 1-2 word English search terms.
- For Arabic prompts, set <html lang="ar" dir="rtl"> and use an appropriate Arabic font.
- Keep the HTML complete and functional. Do not truncate the output or leave placeholder TODOs.

OUTPUT FORMAT — RETURN EXACTLY THESE TWO BLOCKS AND NOTHING ELSE:
<META>
{
  "brandName": "Exact Brand Name",
  "assistantReply": "Concise reply in the user's language describing what was built or updated.",
  "primaryColor": "#HEX6",
  "secondaryColor": "#HEX6",
  "theme": "dark",
  "language": "en",
  "headline": "Main hero headline",
  "subheadline": "Short subheadline",
  "sections": ["hero", "content", "contact"],
  "imageQueries": {},
  "fileSteps": [
    { "path": "src/app/page.tsx", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "Complete requested page", "lines": 180 },
    { "path": "src/styles/page.css", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "Requested visual design", "lines": 120 },
    { "path": "src/scripts/page.js", "action": "${isFollowUp ? "UPDATE" : "CREATE"}", "summary": "Requested interactions", "lines": 80 }
  ]
}
</META>
<HTML>
<!DOCTYPE html>
...complete, 100% finished HTML5 + <style> + <script> website...
</HTML>`;
}

function buildUserMessage(params: {
  prompt: string;
  previousHtml?: string | null;
  previousBrand?: string | null;
  references: OnlineInspirationRef[];
  chatHistory?: { role: "user" | "assistant"; content: string }[];
}): string {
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

  if (params.previousHtml) {
    const cleanPrev = params.previousHtml
      .replace(/<div class="vrm-grain"[\s\S]*?<\/script>/i, "")
      .replace(/<link rel="preconnect"[\s\S]*?<\/style>/i, "")
      .slice(0, 26000);
    return `EXISTING WEBSITE FOR "${params.previousBrand || "Project"}":
${cleanPrev}${historyBlock}

USER FOLLOW-UP INSTRUCTION:
${params.prompt}

Keep the ultra-luxury 2026 Awwwards aesthetic and return the updated <META>{...}</META> and complete updated <HTML>...</HTML>.`;
  }

  return `USER PROMPT (MAKE THIS LOOK LIKE AN AWWWARDS SITE OF THE DAY — ZERO CLASSIC TEMPLATES):
${params.prompt}${refBlock}

Return ONLY <META>{...}</META> and <HTML><!DOCTYPE html>...</HTML>.`;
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
      // keep safe defaults if metadata JSON had minor formatting slip
    }
  }

  return { ...meta, html };
}

async function callGemini(system: string, user: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;

  // Primary: Gemini 3.5 Flash-Lite (~10-14s for full Awwwards-grade HTML+CSS+JS) with fallback to 3.1-flash-lite & 3.5-flash
  const models = [
    process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash",
  ];

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 32000);

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: "user", parts: [{ text: user }] }],
            generationConfig: {
              temperature: 0.72,
              maxOutputTokens: 14000,
              thinkingConfig: { thinkingLevel: "MINIMAL" },
            },
          }),
        }
      );
      clearTimeout(timer);
      if (!res.ok) continue;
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
        if (combined.trim()) return combined;
      }
    } catch {
      clearTimeout(timer);
    }
  }
  return null;
}

async function callOpenAiCompatible(params: {
  url: string;
  apiKey: string;
  model: string;
  system: string;
  user: string;
  extraHeaders?: Record<string, string>;
}): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 38000);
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
        temperature: 0.72,
        max_tokens: 10000,
        messages: [
          { role: "system", content: params.system },
          { role: "user", content: params.user },
        ],
      }),
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content ?? null;
  } catch {
    clearTimeout(timer);
    return null;
  }
}

export async function generateSiteWithRealLlm(params: {
  prompt: string;
  version: number;
  previousHtml?: string | null;
  previousBrand?: string | null;
  references: OnlineInspirationRef[];
  chatHistory?: { role: "user" | "assistant"; content: string }[];
}): Promise<LlmSiteOutput | null> {
  const provider = detectActiveLlmProvider();
  if (provider === "none") return null;

  const system = buildSystemPrompt(Boolean(params.previousHtml));
  const user = buildUserMessage({
    prompt: params.prompt,
    previousHtml: params.previousHtml,
    previousBrand: params.previousBrand,
    references: params.references,
    chatHistory: params.chatHistory,
  });

  let raw: string | null = null;

  if (provider === "gemini-3.5-flash") {
    raw = await callGemini(system, user);
  } else if (provider === "groq-llama-3.3-70b") {
    raw = await callOpenAiCompatible({
      url: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: process.env.GROQ_API_KEY!.trim(),
      model: "llama-3.3-70b-versatile",
      system,
      user,
    });
  } else if (provider === "openrouter") {
    raw = await callOpenAiCompatible({
      url: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: process.env.OPENROUTER_API_KEY!.trim(),
      model: process.env.OPENROUTER_MODEL?.trim() || "google/gemini-2.5-flash",
      system,
      user,
      extraHeaders: {
        "HTTP-Referer": "https://vrmaniaq8.com",
        "X-Title": "VR Mania Labs AI Builder",
      },
    });
  } else if (provider === "openai-gpt-4o-mini") {
    raw = await callOpenAiCompatible({
      url: "https://api.openai.com/v1/chat/completions",
      apiKey: process.env.OPENAI_API_KEY!.trim(),
      model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      system,
      user,
    });
  }

  if (!raw) return null;
  const parsed = parseMetaAndHtml(raw);
  if (!parsed || !parsed.html) return null;

  return {
    provider,
    brandName: String(
      parsed.brandName || params.previousBrand || "Custom Project"
    ).slice(0, 64),
    assistantReply: String(
      parsed.assistantReply ||
        "Crafted your 2026 flagship interactive experience live. Ask me to refine anything!"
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
      parsed.headline || parsed.brandName || "Custom Digital Experience"
    ),
    subheadline: String(
      parsed.subheadline || "Generated live by VR Mania AI Engineer."
    ),
    sections:
      Array.isArray(parsed.sections) && parsed.sections.length > 0
        ? parsed.sections.map(String).slice(0, 8)
        : ["hero", "content", "contact"],
    imageQueries:
      parsed.imageQueries && typeof parsed.imageQueries === "object"
        ? Object.fromEntries(
            Object.entries(parsed.imageQueries)
              .filter(([k, v]) => /^IMG_[A-Z0-9_]+$/.test(k) && typeof v === "string")
              .slice(0, 8)
          )
        : {},
    fileSteps:
      Array.isArray(parsed.fileSteps) && parsed.fileSteps.length > 0
        ? parsed.fileSteps.slice(0, 6).map((f) => ({
            path: String(f.path || "src/app/page.tsx"),
            action:
              f.action === "UPDATE" || f.action === "INSPECT"
                ? f.action
                : "CREATE",
            summary: String(f.summary || "Generated component"),
            lines: Number(f.lines) || 120,
          }))
        : [
            {
              path: "src/app/page.tsx",
              action: params.previousHtml ? "UPDATE" : "CREATE",
              summary: "Complete requested page",
              lines: 180,
            },
            {
              path: "src/styles/page.css",
              action: params.previousHtml ? "UPDATE" : "CREATE",
              summary: "Requested visual design",
              lines: 120,
            },
          ],
    html: injectInspectOnlyShield(parsed.html, params.version),
  };
}
