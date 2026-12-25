import type {
  DesignStyleId,
  IndustryId,
  LocalizedText,
  PricingBreakdown,
  ServiceId,
  ThemeMode,
} from "@/types/platform";

export interface ForgeOfferItem {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  priceKwd: number;
  tag: LocalizedText;
  durationOrMeta: string;
}

export interface ForgeXrayAnnotation {
  moduleCode: string;
  layer: string;
  techSpec: string;
  featureId: string;
  setupKwd: number;
}

export interface OnlineInspirationRef {
  title: string;
  domain: string;
  url: string;
  snippet: string;
  extractedColors: string[];
  designTakeaway: LocalizedText;
  liveFetched: boolean;
}

export interface AgentTraceStep {
  phase: "parse" | "search" | "extract" | "figma" | "build";
  label: LocalizedText;
  detail: string;
  durationMs: number;
}

export interface FigmaColorToken {
  name: string;
  role: string;
  hex: string;
}

export interface FigmaTypographyToken {
  style: string;
  font: string;
  size: string;
  weight: string;
  lineHeight: string;
}

export interface FigmaArtboardSpec {
  id: string;
  code: string;
  name: string;
  viewport: string;
  width: number;
  height: number;
  autoLayout: string;
  layers: {
    name: string;
    type: "FRAME" | "COMPONENT" | "TEXT" | "INSTANCE";
    spec: string;
  }[];
}

export interface FigmaConceptionSpec {
  documentName: string;
  gridSystem: string;
  radiusToken: string;
  colorTokens: FigmaColorToken[];
  typographyScale: FigmaTypographyToken[];
  artboards: FigmaArtboardSpec[];
  userFlow: { from: string; to: string; trigger: string }[];
  componentCount: number;
}

export interface ForgePrototypeAST {
  sessionId: string;
  signedToken: string;
  expiresAt: string;
  generatedBy: "gemini-2.5-flash" | "vrmania-neural-compiler";
  generationMs: number;
  promptUsed: string;
  searchQuery: string;
  onlineReferences: OnlineInspirationRef[];
  agentTrace: AgentTraceStep[];
  figmaConception: FigmaConceptionSpec;
  brand: {
    name: string;
    industry: IndustryId;
    city: string;
    designStyle: DesignStyleId;
    theme: ThemeMode;
    primaryColor: string;
    secondaryColor: string;
    surfaceColor: string;
    tagline: LocalizedText;
    heroHeadline: LocalizedText;
    heroSubheadline: LocalizedText;
    primaryCta: LocalizedText;
    secondaryCta: LocalizedText;
    metrics: { value: string; label: LocalizedText }[];
  };
  interactiveMode: "commerce_cart" | "booking_scheduler" | "ticket_pass";
  catalogTitle: LocalizedText;
  items: ForgeOfferItem[];
  bookingSlots: string[];
  dashboardKpis: {
    label: LocalizedText;
    value: string;
    delta: string;
  }[];
  recommendedServices: ServiceId[];
  recommendedFeatures: string[];
  xrayAnnotations: {
    hero: ForgeXrayAnnotation;
    interactive: ForgeXrayAnnotation;
    checkout: ForgeXrayAnnotation;
    dashboard: ForgeXrayAnnotation;
  };
  pricingKwd: PricingBreakdown;
  pricingAed: PricingBreakdown;
}
