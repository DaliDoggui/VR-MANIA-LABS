export type Locale = "en" | "ar";
export type Currency = "KWD" | "AED";
export type ThemeMode = "dark" | "light";

export interface LocalizedText {
  en: string;
  ar: string;
}

export type ServiceId =
  | "website"
  | "ecommerce"
  | "mobile"
  | "pos"
  | "bms"
  | "ai"
  | "automation"
  | "custom"
  | "saas";

export type IndustryId =
  | "restaurants"
  | "retail"
  | "entertainment"
  | "real-estate"
  | "salons"
  | "healthcare"
  | "hotels"
  | "education"
  | "fitness"
  | "logistics"
  | "corporate"
  | "startups";

export type FeatureCategory =
  | "website"
  | "ecommerce"
  | "mobile"
  | "pos"
  | "restaurant"
  | "entertainment"
  | "advanced";

export type DesignStyleId =
  | "futuristic"
  | "luxury"
  | "minimalist"
  | "corporate"
  | "creative"
  | "elegant"
  | "modern"
  | "playful";

export type DevicePreviewMode = "desktop" | "mobile" | "tablet" | "pos";

export interface ServiceItem {
  id: ServiceId;
  code: string;
  name: LocalizedText;
  shortDesc: LocalizedText;
  baseSetupKwd: number;
  baseMonthlyKwd: number;
  baseDays: number;
  highlights: LocalizedText[];
  featuredCategories: FeatureCategory[];
}

export interface IndustryProfile {
  id: IndustryId;
  name: LocalizedText;
  tagline: LocalizedText;
  adaptiveHeroNote: LocalizedText;
  painPoints: LocalizedText[];
  recommendedServices: ServiceId[];
  recommendedFeatures: string[];
  demoTitle: LocalizedText;
  demoModules: LocalizedText[];
  accentColor: string;
}

export interface FeatureItem {
  id: string;
  category: FeatureCategory;
  name: LocalizedText;
  description: LocalizedText;
  benefit: LocalizedText;
  setupKwd: number;
  monthlyKwd: number;
  extraDays: number;
  dependencies: string[];
  available: boolean;
  requiresHardware?: boolean;
  hardwareKwdPerBranch?: number;
}

export interface DesignStylePreset {
  id: DesignStyleId;
  name: LocalizedText;
  vibe: LocalizedText;
  surfaceBg: string;
  cardBg: string;
  borderRadius: string;
  fontTone: "mono" | "editorial" | "geometric" | "rounded";
  accentDefault: string;
  secondaryDefault: string;
}

export interface ProjectBuilderState {
  id: string;
  businessName: string;
  industry: IndustryId;
  country: string;
  businessSize: "solo" | "smb" | "mid" | "enterprise";
  branches: number;
  existingWebsite: string;
  existingSystems: string;
  selectedServices: ServiceId[];
  logoDataUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  fontChoice: "futuristic" | "editorial" | "clean";
  projectLanguages: "both" | "ar" | "en";
  previewTheme: ThemeMode;
  designStyle: DesignStyleId;
  selectedFeatures: string[];
  savedAt?: string;
}

export interface PricingBreakdown {
  currency: Currency;
  setupBase: number;
  featuresSetup: number;
  branchScaling: number;
  totalSetup: number;
  monthlySubscription: number;
  hostingMonthly: number;
  maintenanceMonthly: number;
  thirdPartyMonthly: number;
  totalMonthly: number;
  hardwareEstimate: number;
  estimatedDays: number;
  estimatedWeeks: number;
  autoAddedDependencies: string[];
}

export interface ConsultantPlan {
  tier: "essential" | "growth" | "ecosystem";
  title: LocalizedText;
  subtitle: LocalizedText;
  services: ServiceId[];
  features: string[];
  deferredFeatures: string[];
  reasons: LocalizedText[];
  pricing: PricingBreakdown;
}

export type LeadStage =
  | "new"
  | "qualified"
  | "preview_generated"
  | "contacted"
  | "interested"
  | "meeting_booked"
  | "quotation_sent"
  | "negotiation"
  | "won"
  | "lost";

export interface LeadScoreWeights {
  need: number; // default 30
  weakness: number; // default 25
  fit: number; // default 20
  size: number; // default 15
  reachability: number; // default 10
}

export interface LeadRecord {
  id: string;
  slug: string;
  businessName: string;
  industry: IndustryId;
  country: string;
  city: string;
  branches: number;
  websiteStatus: "none" | "outdated" | "basic" | "modern";
  source: string;
  collectedAt: string;
  stage: LeadStage;
  scores: {
    need: number;
    weakness: number;
    fit: number;
    size: number;
    reachability: number;
  };
  recommendedServices: ServiceId[];
  selectedFeatures: string[];
  primaryColor: string;
  secondaryColor: string;
  designStyle: DesignStyleId;
  opportunities: LocalizedText[];
  engagement: {
    previewVisits: number;
    demoInteractions: number;
    quoteRequested: boolean;
    meetingBooked: boolean;
    lastActivity?: string;
  };
  contactInfo?: string;
  figmaBlueprintJson?: string;
}
