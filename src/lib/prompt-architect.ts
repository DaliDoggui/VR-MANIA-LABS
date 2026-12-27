import { parseEnvKeyList, type ProductAppType } from "@/lib/llm-coder";

export interface PromptEnhancementResult {
  originalPrompt: string;
  enhancedPrompt: string;
  architectModel: string;
  detectedProductType: Exclude<ProductAppType, "auto">;
  suggestedBrand: string;
  keyUpgrades: string[];
  durationMs: number;
  wasEnhanced: boolean;
}

const ARCHITECT_SYSTEM_PROMPT = `You are a Principal AI Product Manager & Prompt Architect (ChatGPT-4o / Linear PM caliber) sitting BEFORE a Code-Generation AI.
The user enters a short, casual, or rough idea (often in English, Arabic, French, or Tunisian Darija).
Your ONLY job is to reformulate and upgrade their rough prompt into a crystal-clear, ultra-specific, high-craft software specification prompt so the downstream AI Code Engineer builds a 10x more accurate, jaw-dropping interactive product.

RULES:
1. STRICT FIDELITY (#1 PRIORITY): NEVER drift, omit, or replace ANY specific brand name, product, feature, color, 3D request, or language the user asked for. Every single detail the user wrote MUST appear verbatim in your specification!
2. Expand only what the user left unspecified into concrete, ultra-accurate UI/UX details:
   - Brand identity: keep user's exact brand name (only invent one if none given), city & local currency (Kuwait -> KWD, Dubai/UAE -> AED, Tunisia -> TND, Saudi -> SAR, general -> USD).
   - Product type: choose the best fit ("website" | "saas" | "mobile-app" | "ecommerce" | "pos-system").
   - 3D Interactive Inspection & Exact Asset Search: whenever the user asks for 3D OR builds a showroom/e-commerce/real-estate/VR/watch/car/hardware product, name the EXACT real-world physical 3D object to search on Sketchfab (e.g., "BMW M3 E30", "Rolex Submariner", "Modern Villa", "La Marzocco Espresso Machine"), AND specify exact concrete visual photo subjects for each card/section so every photo matches its card 100%.
   - UI/UX Excellence & Authentic Art Direction: specify an industry-authentic 2-color palette (#HEX — e.g. warm espresso/gold for cafes, obsidian/titanium for supercars/watches, alabaster/champagne for real estate, Linear obsidian for SaaS), cinematic glass depth, Lucide vector icons (zero clunky emojis), Chart.js for dashboards/telemetry, Leaflet clean map if locations matter, responsive mobile navigation (<768px), exact interactive flows (filters, drawers, calculators, modals), and 4-6 authentic domain-specific items with realistic prices.
   - Explicit language instruction matching the user's request.
3. Keep "enhancedPrompt" crisp, dense, and actionable (110 to 180 words max).
4. Return ONLY valid JSON (no markdown fences):
{
  "enhancedPrompt": "Full upgraded architectural prompt...",
  "detectedProductType": "website" | "saas" | "mobile-app" | "ecommerce" | "pos-system",
  "suggestedBrand": "Brand Name",
  "keyUpgrades": ["Upgrade 1 (short)", "Upgrade 2 (short)", "Upgrade 3 (short)"]
}`;

const FOLLOWUP_ARCHITECT_PROMPT = `You are a Principal AI Product Manager & Prompt Architect sitting BEFORE a Code-Generation AI.
The user wrote a short follow-up edit request on an existing live app (possibly in English, Arabic, French, or Tunisian Darija).
Reformulate their edit into a crisp, unambiguous technical diff instruction (40-80 words) specifying exact visual, layout, content, and interactive JS updates while preserving all working functionality.

Return ONLY valid JSON (no markdown fences):
{
  "enhancedPrompt": "Precise technical edit instruction...",
  "detectedProductType": "website",
  "suggestedBrand": "",
  "keyUpgrades": ["Change 1", "Change 2"]
}`;

function parseArchitectJson(raw: string): Partial<PromptEnhancementResult> | null {
  try {
    const clean = raw
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const parsed = JSON.parse(clean);
    if (parsed && typeof parsed.enhancedPrompt === "string" && parsed.enhancedPrompt.length > 20) {
      return parsed;
    }
    return null;
  } catch {
    const first = raw.indexOf("{");
    const last = raw.lastIndexOf("}");
    if (first !== -1 && last > first) {
      try {
        const parsed = JSON.parse(raw.slice(first, last + 1));
        if (parsed && typeof parsed.enhancedPrompt === "string") return parsed;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callOpenAiCompatArchitect(params: {
  url: string;
  apiKey: string;
  model: string;
  system: string;
  user: string;
  extraHeaders?: Record<string, string>;
}): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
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
        temperature: 0.45,
        max_tokens: 700,
        response_format: { type: "json_object" },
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

async function callGeminiArchitect(
  system: string,
  user: string
): Promise<{ text: string; model: string } | null> {
  const keys = parseEnvKeyList(process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEYS);
  if (keys.length === 0) return null;

  // Use lightweight Gemini Flash-Lite first to preserve Gemini 3 Flash daily quota for full codegen
  const models = ["gemini-2.5-flash-lite", "gemini-2.5-flash", "gemini-3-flash-preview"];
  for (const model of models) {
    for (const key of keys) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 11000);
      try {
        const generationConfig: Record<string, unknown> = {
          responseMimeType: "application/json",
          temperature: 0.45,
          maxOutputTokens: 700,
        };
        if (model.includes("gemini-3")) {
          generationConfig.thinkingConfig = { thinkingLevel: "MINIMAL" };
        }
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
              generationConfig,
            }),
          }
        );
        clearTimeout(timer);
        if (!res.ok) continue;
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
          const txt = parts
            .filter(
              (p: { text?: string; thought?: boolean }) =>
                typeof p.text === "string" && !p.thought
            )
            .map((p: { text: string }) => p.text)
            .join("");
          if (txt.trim()) return { text: txt, model };
        }
      } catch {
        clearTimeout(timer);
      }
    }
  }
  return null;
}

export async function enhanceCustomerPrompt(params: {
  rawPrompt: string;
  requestedType?: ProductAppType;
  isFollowUp: boolean;
  existingBrand?: string;
}): Promise<PromptEnhancementResult> {
  const t0 = Date.now();
  const cleanRaw = params.rawPrompt.trim();
  const fallbackType: Exclude<ProductAppType, "auto"> =
    params.requestedType && params.requestedType !== "auto"
      ? params.requestedType
      : "website";

  const system = params.isFollowUp
    ? FOLLOWUP_ARCHITECT_PROMPT
    : ARCHITECT_SYSTEM_PROMPT;

  const userMsg = params.isFollowUp
    ? `Existing Brand: ${params.existingBrand || "Current App"}\nRaw Follow-up Request: ${cleanRaw}`
    : `Requested Product Mode: ${params.requestedType || "auto"}\nRaw Customer Prompt: ${cleanRaw}`;

  let rawResponse: string | null = null;
  let architectModel = "none";

  // Priority 1 ($0 Free & ~400ms): Groq Llama 3.3 70B (preserves Gemini 3 Flash quota strictly for codegen!)
  const groqKeys = parseEnvKeyList(process.env.GROQ_API_KEY, process.env.GROQ_API_KEYS);
  for (const apiKey of groqKeys) {
    if (rawResponse) break;
    architectModel = "llama-3.3-70b (Groq Free)";
    rawResponse = await callOpenAiCompatArchitect({
      url: "https://api.groq.com/openai/v1/chat/completions",
      apiKey,
      model: "llama-3.3-70b-versatile",
      system,
      user: userMsg,
    });
  }

  // Priority 2 ($0 Free): Mistral Studio Free Tier
  const mistralKeys = parseEnvKeyList(process.env.MISTRAL_API_KEY, process.env.MISTRAL_API_KEYS);
  for (const apiKey of mistralKeys) {
    if (rawResponse) break;
    architectModel = "mistral-small (Mistral Free)";
    rawResponse = await callOpenAiCompatArchitect({
      url: "https://api.mistral.ai/v1/chat/completions",
      apiKey,
      model: "mistral-small-latest",
      system,
      user: userMsg,
    });
  }

  // Priority 3 ($0 Free): OpenRouter `:free` Pool
  const orKeys = parseEnvKeyList(process.env.OPENROUTER_API_KEY, process.env.OPENROUTER_API_KEYS);
  for (const apiKey of orKeys) {
    if (rawResponse) break;
    architectModel = "openrouter/free (Architect)";
    rawResponse = await callOpenAiCompatArchitect({
      url: "https://openrouter.ai/api/v1/chat/completions",
      apiKey,
      model: process.env.OPENROUTER_ARCHITECT_MODEL?.trim() || "openrouter/free",
      system,
      user: userMsg,
      extraHeaders: {
        "HTTP-Referer": "https://q8techstore.com",
        "X-Title": "Q8 Tech Labs Prompt Architect",
      },
    });
  }

  // Priority 4 ($0 Free): Google AI Studio Gemini Flash-Lite (multi-key rotation)
  if (!rawResponse) {
    const gem = await callGeminiArchitect(system, userMsg);
    if (gem) {
      rawResponse = gem.text;
      architectModel = `${gem.model} (Prompt Architect)`;
    }
  }

  // Priority 5 ($0 Free): Cloudflare Workers AI
  if (!rawResponse && process.env.CLOUDFLARE_ACCOUNT_ID?.trim() && process.env.CLOUDFLARE_API_TOKEN?.trim()) {
    architectModel = "llama-3.3-70b (Cloudflare Free)";
    rawResponse = await callOpenAiCompatArchitect({
      url: `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
        process.env.CLOUDFLARE_ACCOUNT_ID.trim()
      )}/ai/v1/chat/completions`,
      apiKey: process.env.CLOUDFLARE_API_TOKEN.trim(),
      model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      system,
      user: userMsg,
    });
  }

  // Priority 6 (Optional Paid): OpenAI if explicitly configured
  if (!rawResponse && process.env.OPENAI_API_KEY?.trim()) {
    architectModel = process.env.OPENAI_ARCHITECT_MODEL?.trim() || "gpt-4o-mini (ChatGPT)";
    rawResponse = await callOpenAiCompatArchitect({
      url: "https://api.openai.com/v1/chat/completions",
      apiKey: process.env.OPENAI_API_KEY.trim(),
      model: process.env.OPENAI_ARCHITECT_MODEL?.trim() || "gpt-4o-mini",
      system,
      user: userMsg,
    });
  }

  if (rawResponse) {
    const parsed = parseArchitectJson(rawResponse);
    if (parsed?.enhancedPrompt) {
      const validTypes = new Set<Exclude<ProductAppType, "auto">>([
        "website",
        "saas",
        "mobile-app",
        "ecommerce",
        "pos-system",
      ]);
      const chosenType =
        params.requestedType && params.requestedType !== "auto"
          ? params.requestedType
          : validTypes.has(parsed.detectedProductType as Exclude<ProductAppType, "auto">)
          ? (parsed.detectedProductType as Exclude<ProductAppType, "auto">)
          : fallbackType;

      return {
        originalPrompt: cleanRaw,
        enhancedPrompt: parsed.enhancedPrompt.trim(),
        architectModel,
        detectedProductType: chosenType,
        suggestedBrand: String(parsed.suggestedBrand || params.existingBrand || "").trim(),
        keyUpgrades: Array.isArray(parsed.keyUpgrades)
          ? parsed.keyUpgrades.map(String).slice(0, 4)
          : ["Clarified UX architecture", "Specified visual palette & real data"],
        durationMs: Math.max(80, Date.now() - t0),
        wasEnhanced: true,
      };
    }
  }

  // Safe pass-through if no architect key or brief timeout
  return {
    originalPrompt: cleanRaw,
    enhancedPrompt: cleanRaw,
    architectModel: "direct",
    detectedProductType: fallbackType,
    suggestedBrand: params.existingBrand || "",
    keyUpgrades: [],
    durationMs: Math.max(10, Date.now() - t0),
    wasEnhanced: false,
  };
}
