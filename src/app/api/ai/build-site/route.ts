import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { INDUSTRIES } from "@/data/catalog";
import { analyzeBusinessPrompt } from "@/lib/ai-consultant";
import {
  buildOrIterateSite,
  type AiSiteBuildResponse,
  type GeneratedSiteSpec,
  type SiteSectionType,
} from "@/lib/ai-site-builder";
import {
  detectActiveLlmProvider,
  generateSiteWithRealLlm,
  getFreeLlmPoolStatus,
  injectInspectOnlyShield,
  type ProductAppType,
} from "@/lib/llm-coder";
import {
  enhanceCustomerPrompt,
  type PromptEnhancementResult,
} from "@/lib/prompt-architect";
import { hydrateHtmlWithReal3DModels } from "@/lib/model3d-hydrator";
import { hydrateHtmlWithRealPhotos } from "@/lib/image-hydrator";
import { hydrateHtmlWithCleanMaps } from "@/lib/map-hydrator";
import {
  extractUrlFromPrompt,
  formatDossierForLlm,
  inspectTargetWebsite,
  type InspectedSiteDossier,
} from "@/lib/site-inspector";
import { calculatePricing } from "@/lib/pricing-engine";
import { parsePromptHints, researchOnlineInspiration } from "@/lib/web-research";
import type { FigmaConceptionSpec, OnlineInspirationRef } from "@/types/forge";

export const dynamic = "force-dynamic";

const ipBuckets = new Map<string, { count: number; resetAt: number }>();
const MAX_REQUESTS_PER_HOUR = 45;

export async function GET() {
  const pool = getFreeLlmPoolStatus();
  const provider = pool.primaryProvider;
  return NextResponse.json(
    {
      connected: provider !== "none",
      provider: provider === "none" ? "q8tech-smart-compiler" : provider,
      failoverPool: pool.activeProviders,
      configuredKeys: pool.totalConfiguredKeys,
      mode: "free-cloud-failover-pool",
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

function buildFigmaFromLlm(params: {
  brandName: string;
  version: number;
  primaryColor: string;
  secondaryColor: string;
  theme: "dark" | "light";
  sections: string[];
}): FigmaConceptionSpec {
  const isLight = params.theme === "light";
  return {
    documentName: `${params.brandName} v${params.version} — AI Figma Architecture.fig`,
    gridSystem: "12-Col Fluid · 8pt Auto-Layout",
    radiusToken: "16px / 24px",
    componentCount: 12 + params.sections.length * 2,
    colorTokens: [
      { name: "brand/primary", role: "Primary CTA & Accent", hex: params.primaryColor },
      { name: "brand/secondary", role: "Secondary Accent", hex: params.secondaryColor },
      { name: "surface/canvas", role: "Base Viewport", hex: isLight ? "#F8FAFC" : "#07090F" },
      { name: "surface/card", role: "Elevated Surface", hex: isLight ? "#FFFFFF" : "#0F1320" },
      { name: "text/primary", role: "Primary Copy", hex: isLight ? "#0F172A" : "#F8FAFC" },
      { name: "status/live", role: "Live Sync", hex: "#10B981" },
    ],
    typographyScale: [
      { style: "Display / Hero", font: "Space Grotesk / Cairo", size: "52px", weight: "700 Bold", lineHeight: "1.08" },
      { style: "H1 / Section", font: "Space Grotesk / Cairo", size: "32px", weight: "700 Bold", lineHeight: "1.18" },
      { style: "H2 / Card", font: "Inter / Cairo", size: "18px", weight: "600 SemiBold", lineHeight: "1.30" },
      { style: "Body / UI", font: "Inter / Cairo", size: "15px", weight: "400 Regular", lineHeight: "1.60" },
      { style: "Mono / Meta", font: "JetBrains Mono", size: "12px", weight: "500 Medium", lineHeight: "1.40" },
    ],
    artboards: [
      {
        id: "ab-desktop",
        code: "01",
        name: "Desktop Flagship",
        viewport: "1440 × 900",
        width: 1440,
        height: 900,
        autoLayout: "Vertical · 12-Col Responsive",
        layers: params.sections.slice(0, 6).map((s) => ({
          name: `Section / ${s}`,
          type: "COMPONENT",
          spec: `Live LLM Section · ${params.theme.toUpperCase()}`,
        })),
      },
      {
        id: "ab-mobile",
        code: "02",
        name: "Mobile Native",
        viewport: "390 × 844",
        width: 390,
        height: 844,
        autoLayout: "Vertical · Mobile Stack",
        layers: [
          { name: "Header / Sticky Mobile", type: "COMPONENT", spec: "H 56px" },
          { name: "Hero / Mobile Focus", type: "FRAME", spec: "1-Col Responsive" },
          { name: "Interactive / Core Flow", type: "INSTANCE", spec: "Touch Optimized" },
        ],
      },
      {
        id: "ab-ops",
        code: "03",
        name: "Owner & Ops Dashboard",
        viewport: "1024 × 768",
        width: 1024,
        height: 768,
        autoLayout: "Sidebar + Live Telemetry",
        layers: [
          { name: "KPI Strip / Live Metrics", type: "COMPONENT", spec: "Realtime Sync" },
          { name: "Orders & Leads Queue", type: "FRAME", spec: "Live CRM Stream" },
        ],
      },
    ],
    userFlow: [
      { from: "01 Desktop / 02 Mobile", to: "Interactive Core Action", trigger: "User Click" },
      { from: "Interactive Core Action", to: "Confirmation & WhatsApp", trigger: "Submit" },
      { from: "Confirmation", to: "03 Owner & Ops Dashboard", trigger: "Live Sync" },
    ],
  };
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local-client";
    const now = Date.now();
    const bucket = ipBuckets.get(ip);
    if (bucket && now < bucket.resetAt) {
      if (bucket.count >= MAX_REQUESTS_PER_HOUR) {
        return NextResponse.json(
          {
            error:
              "Hourly AI Studio build limit reached. Contact Q8 Tech Labs for unlimited sessions.",
          },
          { status: 429 }
        );
      }
      bucket.count += 1;
    } else {
      ipBuckets.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    }

    const body = (await request.json()) as {
      prompt?: string;
      enhancePrompt?: boolean;
      productType?: ProductAppType;
      currentSpec?: GeneratedSiteSpec | null;
      previousHtml?: string | null;
      existingImages?: Record<string, string>;
      chatHistory?: { role: "user" | "assistant"; content: string }[];
      explicitBrandName?: string;
      explicitPrimary?: string;
      explicitSecondary?: string;
    };

    const cleanPrompt = (body.prompt || "").trim();
    if (!cleanPrompt) {
      return NextResponse.json(
        { error: "Please enter a prompt describing what to build or edit." },
        { status: 400 }
      );
    }

    const activeProvider = detectActiveLlmProvider();
    const start = Date.now();
    const nextVersion = (body.currentSpec?.version ?? 0) + 1;
    const isFollowUp = Boolean(body.previousHtml && body.currentSpec);

    // STAGE 0: Live Website Inspection — if the prompt mentions ANY website URL/domain to rebuild or inspire from,
    // actually fetch & inspect that live site BEFORE Stage-1 Architect or Stage-2 Coder runs!
    const detectedTargetUrl = extractUrlFromPrompt(cleanPrompt);
    const inspectedSite: InspectedSiteDossier | null = detectedTargetUrl
      ? await inspectTargetWebsite(detectedTargetUrl)
      : null;
    const siteDossierText = inspectedSite ? formatDossierForLlm(inspectedSite) : null;

    // STAGE 1: AI Prompt Architect reformulates & upgrades the raw customer prompt FIRST
    const promptForArchitect = siteDossierText
      ? `${cleanPrompt}\n\n[LIVE INSPECTED SITE SUMMARY — Brand: ${inspectedSite?.brandName}, Title: ${inspectedSite?.title}, Language: ${inspectedSite?.language}, Headings: ${(inspectedSite?.headings || []).slice(0, 8).join(" | ")}, Nav: ${(inspectedSite?.navLinks || []).join(", ")}, Colors: ${(inspectedSite?.themeColors || []).join(", ")}]`
      : cleanPrompt;

    const promptEnhancement: PromptEnhancementResult =
      body.enhancePrompt !== false && activeProvider !== "none"
        ? await enhanceCustomerPrompt({
            rawPrompt: promptForArchitect,
            requestedType: body.productType,
            isFollowUp,
            existingBrand:
              body.currentSpec?.brandName ??
              body.explicitBrandName ??
              inspectedSite?.brandName,
          })
        : {
            originalPrompt: cleanPrompt,
            enhancedPrompt: cleanPrompt,
            architectModel: "direct",
            detectedProductType:
              body.productType && body.productType !== "auto"
                ? body.productType
                : "website",
            suggestedBrand: body.explicitBrandName || inspectedSite?.brandName || "",
            keyUpgrades: [],
            durationMs: 0,
            wasEnhanced: false,
          };

    const effectivePrompt = promptEnhancement.enhancedPrompt || cleanPrompt;
    const effectiveProductType: ProductAppType =
      body.productType && body.productType !== "auto"
        ? body.productType
        : promptEnhancement.wasEnhanced
        ? promptEnhancement.detectedProductType
        : "auto";

    const intent = analyzeBusinessPrompt(`${cleanPrompt} ${effectivePrompt}`);
    const hints = parsePromptHints(
      effectivePrompt,
      body.explicitBrandName ||
        body.currentSpec?.brandName ||
        promptEnhancement.suggestedBrand ||
        undefined,
      intent.industry
    );

    // Run live web inspiration search on new projects
    let onlineReferences: OnlineInspirationRef[] = [];
    if (!isFollowUp) {
      const research = await researchOnlineInspiration({
        searchQuery: hints.searchQuery,
        industry: intent.industry,
      });
      onlineReferences = research.references;
    }

    // STAGE 2: AI Code Engineer builds/edits from BOTH original user prompt + upgraded architectural brief
    const llmResult =
      activeProvider !== "none"
        ? await generateSiteWithRealLlm({
            prompt: body.explicitBrandName
              ? `${effectivePrompt}\nBrand Name: ${body.explicitBrandName}\nPrimary Color: ${body.explicitPrimary || ""}\nSecondary Color: ${body.explicitSecondary || ""}`
              : effectivePrompt,
            originalUserPrompt: cleanPrompt,
            inspectedSiteDossier: siteDossierText,
            version: nextVersion,
            productType: effectiveProductType,
            previousHtml: isFollowUp ? body.previousHtml : null,
            previousBrand: body.currentSpec?.brandName ?? body.explicitBrandName ?? null,
            references: onlineReferences,
            chatHistory: body.chatHistory,
          })
        : null;

    // Graceful photo-hydrated smart compiler fallback (never dead-ends a visitor with a dev error box!)
    if (!llmResult) {
      const fallback = await buildOrIterateSite({
        prompt: cleanPrompt,
        currentSpec: body.currentSpec ?? null,
        explicitBrandName: body.explicitBrandName,
        explicitPrimary: body.explicitPrimary,
        explicitSecondary: body.explicitSecondary,
      });
      return NextResponse.json(
        {
          ...fallback,
          llmProvider: "vrmania-smart-compiler",
          resolvedImages: body.existingImages ?? {},
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
            "X-VRMania-Protection": "inspect-only-sandbox",
          },
        }
      );
    }

    // 1) Hydrate [data-vrm-3d] containers with REAL live-searched Sketchfab 3D models (BMW E30, Porsche, Rolex, Villa, etc.)
    const hydrated3D = await hydrateHtmlWithReal3DModels({
      html: llmResult.html,
      model3dQueries: llmResult.model3dQueries,
      fallbackSubject: cleanPrompt,
    });

    // 2) Hydrate {{IMG_*}} tokens with verified landscape HD photography + backup fallbacks
    const hydratedPhotos = await hydrateHtmlWithRealPhotos({
      html: hydrated3D.html,
      imageQueries: llmResult.imageQueries,
      existingImages: body.existingImages,
    });

    // 3) Hydrate interactive maps (CARTO Basemaps API key proxy + zero-watermark fallback)
    const hydratedMaps = hydrateHtmlWithCleanMaps({
      html: hydratedPhotos.html,
      origin: request.nextUrl.origin,
    });

    // 4) Apply inspect-only shield + nav guard + fallback <model-viewer> (only if unhydrated 3D remains)
    const shieldedHtml = injectInspectOnlyShield(hydratedMaps.html, nextVersion);

    const profile =
      INDUSTRIES.find((i) => i.id === intent.industry) ?? INDUSTRIES[0];
    const services = Array.from(
      new Set([
        ...profile.recommendedServices,
        ...(intent.needsAi ? (["ai"] as const) : []),
        ...(intent.needsMobile ? (["mobile"] as const) : []),
      ])
    ).slice(0, 3);
    const features = Array.from(
      new Set([...profile.recommendedFeatures, "web-custom-ui", "web-multilingual"])
    );

    const pricingKwd = calculatePricing({
      selectedServices: services,
      selectedFeatures: features,
      branches: 1,
      currency: "KWD",
    });
    const pricingAed = calculatePricing({
      selectedServices: services,
      selectedFeatures: features,
      branches: 1,
      currency: "AED",
    });

    const sessionId =
      body.currentSpec?.sessionId ||
      `VRM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const figmaConception = buildFigmaFromLlm({
      brandName: llmResult.brandName,
      version: nextVersion,
      primaryColor: llmResult.primaryColor,
      secondaryColor: llmResult.secondaryColor,
      theme: llmResult.theme,
      sections: llmResult.sections,
    });

    const spec: GeneratedSiteSpec = {
      version: nextVersion,
      sessionId,
      brandName: llmResult.brandName,
      industry: intent.industry,
      city: body.currentSpec?.city || "Kuwait City",
      language: llmResult.language,
      theme: llmResult.theme,
      style: "futuristic",
      primaryColor: llmResult.primaryColor,
      secondaryColor: llmResult.secondaryColor,
      fontFamily: "sans",
      navLinks: llmResult.sections.slice(0, 4),
      heroBadge: `${llmResult.brandName} · Built by ${llmResult.provider}`,
      heroHeadline: llmResult.headline,
      heroSubheadline: llmResult.subheadline,
      primaryCta: llmResult.language === "ar" ? "ابدأ الآن" : "Get Started",
      secondaryCta: llmResult.language === "ar" ? "اكتشف المزيد" : "Explore",
      promoBanner: null,
      interactiveMode: "booking",
      stats: [
        { value: "< 0.6s", label: "Speed" },
        { value: "100%", label: "Custom AI" },
        { value: "24/7", label: "Live Ready" },
      ],
      catalogTitle: llmResult.brandName,
      catalogSubtitle: llmResult.subheadline,
      items: [],
      features: [],
      pricingTiers: [],
      testimonials: [],
      faqs: [],
      sections: llmResult.sections as SiteSectionType[],
      bookingSlots: [],
      recommendedServices: services,
      recommendedFeatures: features,
    };

    const responsePayload: AiSiteBuildResponse & {
      llmProvider: string;
      productType: Exclude<ProductAppType, "auto">;
      resolvedImages: Record<string, string>;
      promptEnhancement: PromptEnhancementResult;
    } = {
      spec,
      previewHtml: shieldedHtml,
      assistantReply: llmResult.assistantReply,
      changedSummary: llmResult.fileSteps.map((f) => `${f.action} ${f.path}`),
      fileSteps: [
        ...(inspectedSite
          ? [
              {
                path: `inspect/live-site/${inspectedSite.domain} (${inspectedSite.responseTimeMs}ms)`,
                action: "INSPECT" as const,
                summary: `Extracted ${inspectedSite.headings.length} headings, ${inspectedSite.navLinks.length} nav links & ${inspectedSite.themeColors.length} brand colors`,
                lines: Math.max(24, inspectedSite.headings.length * 6),
              },
            ]
          : []),
        ...(promptEnhancement.wasEnhanced
          ? [
              {
                path: `prompt/architect-brief.md (${promptEnhancement.durationMs}ms)`,
                action: "INSPECT" as const,
                summary: `Reformulated by ${promptEnhancement.architectModel}`,
                lines: Math.max(18, Math.round(promptEnhancement.enhancedPrompt.length / 28)),
              },
            ]
          : []),
        ...(onlineReferences.length > 0
          ? [
              {
                path: "research/online-inspiration.json",
                action: "INSPECT" as const,
                summary: `Analyzed ${onlineReferences.map((r) => r.domain).join(", ")}`,
                lines: 42,
              },
            ]
          : []),
        ...(hydrated3D.resolvedModels.length > 0
          ? hydrated3D.resolvedModels.map((m) => ({
              path: `3d/${m.name.slice(0, 32)} (${Math.round(m.faceCount / 1000)}K polys)`,
              action: "CREATE" as const,
              summary: `Real Sketchfab 3D model mounted`,
              lines: 48,
            }))
          : []),
        ...(hydratedMaps.upgradedMapsCount > 0
          ? [
              {
                path: hydratedMaps.usingCartoKey
                  ? "maps/carto-basemaps (authenticated)"
                  : "maps/clean-basemaps (watermark-free)",
                action: "CREATE" as const,
                summary: hydratedMaps.usingCartoKey
                  ? "CARTO Basemaps API key applied server-side"
                  : "Clean zero-watermark interactive basemaps wired",
                lines: 24,
              },
            ]
          : []),
        ...(hydratedPhotos.photoCount > 0
          ? [
              {
                path: `assets/hd-photography (${hydratedPhotos.photoCount} photos)`,
                action: "CREATE" as const,
                summary: `Verified landscape HD photography + backups`,
                lines: hydratedPhotos.photoCount * 12,
              },
            ]
          : []),
        ...(llmResult.selfHealed
          ? [
              {
                path: "qa/self-healing-js-audit.ts",
                action: "UPDATE" as const,
                summary: "Auto-detected & fixed JS error before delivery",
                lines: 24,
              },
            ]
          : []),
        ...llmResult.fileSteps,
      ],
      onlineReferences,
      searchQuery: hints.searchQuery,
      figmaConception,
      pricingKwd,
      pricingAed,
      generationMs: Math.max(200, Date.now() - start),
      generatedBy: llmResult.provider,
      llmProvider: llmResult.provider,
      productType: llmResult.productType,
      resolvedImages: hydratedPhotos.resolvedImages,
      promptEnhancement,
    };

    return NextResponse.json(responsePayload, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "X-VRMania-Protection": "inspect-only-sandbox",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error during LLM code generation. Please retry." },
      { status: 500 }
    );
  }
}
