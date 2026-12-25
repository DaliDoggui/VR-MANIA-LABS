"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CATALOG_FEATURES, INDUSTRIES, INITIAL_LEADS } from "@/data/catalog";
import { DEFAULT_SCORE_WEIGHTS } from "@/lib/lead-scoring";
import type {
  Currency,
  FeatureItem,
  IndustryId,
  LeadRecord,
  LeadScoreWeights,
  LeadStage,
  Locale,
  ProjectBuilderState,
  ServiceId,
  ThemeMode,
} from "@/types/platform";

const DEFAULT_BUILDER: ProjectBuilderState = {
  id: "draft-01",
  businessName: "Aura Roastery & Kitchen",
  industry: "restaurants",
  country: "Kuwait",
  businessSize: "smb",
  branches: 2,
  existingWebsite: "",
  existingSystems: "",
  selectedServices: ["pos", "website"],
  logoDataUrl: null,
  primaryColor: "#38BDF8",
  secondaryColor: "#A855F7",
  fontChoice: "futuristic",
  projectLanguages: "both",
  previewTheme: "dark",
  designStyle: "futuristic",
  selectedFeatures: [
    "rest-qr-menu",
    "rest-online-order",
    "rest-kds",
    "pos-sales",
    "web-multilingual",
  ],
};

interface PlatformContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  toggleCurrency: () => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  activeIndustry: IndustryId;
  setActiveIndustry: (id: IndustryId) => void;
  features: FeatureItem[];
  toggleFeatureAvailability: (id: string) => void;
  updateFeaturePrice: (id: string, setupKwd: number, monthlyKwd: number) => void;
  builder: ProjectBuilderState;
  updateBuilder: (patch: Partial<ProjectBuilderState>) => void;
  applyIndustryPresetToBuilder: (industry: IndustryId) => void;
  applyConsultantPlanToBuilder: (payload: {
    industry: IndustryId;
    branches: number;
    services: ServiceId[];
    features: string[];
  }) => void;
  savedProjects: ProjectBuilderState[];
  saveCurrentProject: () => ProjectBuilderState;
  leads: LeadRecord[];
  addLead: (lead: LeadRecord) => void;
  updateLeadStage: (id: string, stage: LeadStage) => void;
  recordPreviewEngagement: (
    slug: string,
    event: "visit" | "demo" | "quote" | "meeting"
  ) => void;
  scoreWeights: LeadScoreWeights;
  setScoreWeights: (w: LeadScoreWeights) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const STORAGE_KEY = "vrmania_labs_platform_v1";

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [currency, setCurrency] = useState<Currency>("KWD");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [activeIndustry, setActiveIndustry] = useState<IndustryId>("restaurants");
  const [features, setFeatures] = useState<FeatureItem[]>(CATALOG_FEATURES);
  const [builder, setBuilder] = useState<ProjectBuilderState>(DEFAULT_BUILDER);
  const [savedProjects, setSavedProjects] = useState<ProjectBuilderState[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>(INITIAL_LEADS);
  const [scoreWeights, setScoreWeights] = useState<LeadScoreWeights>(
    DEFAULT_SCORE_WEIGHTS
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.locale === "ar" || parsed.locale === "en") setLocale(parsed.locale);
        if (parsed.currency === "AED" || parsed.currency === "KWD") setCurrency(parsed.currency);
        if (parsed.theme === "light" || parsed.theme === "dark") setTheme(parsed.theme);
        if (parsed.activeIndustry) setActiveIndustry(parsed.activeIndustry);
        if (parsed.builder) setBuilder({ ...DEFAULT_BUILDER, ...parsed.builder });
        if (Array.isArray(parsed.savedProjects)) setSavedProjects(parsed.savedProjects);
        if (Array.isArray(parsed.leads) && parsed.leads.length > 0) setLeads(parsed.leads);
        if (parsed.scoreWeights) setScoreWeights(parsed.scoreWeights);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === "ar" ? "rtl" : "ltr";
    html.dataset.theme = theme;
  }, [locale, theme]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          locale,
          currency,
          theme,
          activeIndustry,
          builder,
          savedProjects,
          leads,
          scoreWeights,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [
    hydrated,
    locale,
    currency,
    theme,
    activeIndustry,
    builder,
    savedProjects,
    leads,
    scoreWeights,
  ]);

  const updateBuilder = (patch: Partial<ProjectBuilderState>) => {
    setBuilder((prev) => ({ ...prev, ...patch }));
  };

  const applyIndustryPresetToBuilder = (industry: IndustryId) => {
    const profile = INDUSTRIES.find((i) => i.id === industry);
    if (!profile) return;
    setActiveIndustry(industry);
    setBuilder((prev) => ({
      ...prev,
      industry,
      selectedServices: [...profile.recommendedServices],
      selectedFeatures: [...profile.recommendedFeatures],
      primaryColor: profile.accentColor,
    }));
  };

  const applyConsultantPlanToBuilder = (payload: {
    industry: IndustryId;
    branches: number;
    services: ServiceId[];
    features: string[];
  }) => {
    setActiveIndustry(payload.industry);
    setBuilder((prev) => ({
      ...prev,
      industry: payload.industry,
      branches: payload.branches,
      selectedServices: payload.services,
      selectedFeatures: payload.features,
    }));
  };

  const saveCurrentProject = () => {
    const stamped: ProjectBuilderState = {
      ...builder,
      id: `proj-${Date.now().toString(36)}`,
      savedAt: new Date().toISOString(),
    };
    setSavedProjects((prev) => [stamped, ...prev.slice(0, 9)]);
    return stamped;
  };

  const toggleFeatureAvailability = (id: string) => {
    setFeatures((prev) =>
      prev.map((f) => (f.id === id ? { ...f, available: !f.available } : f))
    );
  };

  const updateFeaturePrice = (
    id: string,
    setupKwd: number,
    monthlyKwd: number
  ) => {
    setFeatures((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              setupKwd: Math.max(0, setupKwd),
              monthlyKwd: Math.max(0, monthlyKwd),
            }
          : f
      )
    );
  };

  const addLead = (lead: LeadRecord) => {
    setLeads((prev) => [lead, ...prev]);
  };

  const updateLeadStage = (id: string, stage: LeadStage) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, stage } : l))
    );
  };

  const recordPreviewEngagement = (
    slug: string,
    event: "visit" | "demo" | "quote" | "meeting"
  ) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.slug !== slug) return l;
        return {
          ...l,
          stage:
            event === "meeting"
              ? "meeting_booked"
              : event === "quote"
              ? "quotation_sent"
              : l.stage === "preview_generated"
              ? "interested"
              : l.stage,
          engagement: {
            ...l.engagement,
            previewVisits:
              event === "visit"
                ? l.engagement.previewVisits + 1
                : l.engagement.previewVisits,
            demoInteractions:
              event === "demo"
                ? l.engagement.demoInteractions + 1
                : l.engagement.demoInteractions,
            quoteRequested:
              event === "quote" ? true : l.engagement.quoteRequested,
            meetingBooked:
              event === "meeting" ? true : l.engagement.meetingBooked,
            lastActivity: "Just now",
          },
        };
      })
    );
  };

  return (
    <PlatformContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale: () => setLocale((l) => (l === "en" ? "ar" : "en")),
        currency,
        setCurrency,
        toggleCurrency: () => setCurrency((c) => (c === "KWD" ? "AED" : "KWD")),
        theme,
        setTheme,
        toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
        activeIndustry,
        setActiveIndustry,
        features,
        toggleFeatureAvailability,
        updateFeaturePrice,
        builder,
        updateBuilder,
        applyIndustryPresetToBuilder,
        applyConsultantPlanToBuilder,
        savedProjects,
        saveCurrentProject,
        leads,
        addLead,
        updateLeadStage,
        recordPreviewEngagement,
        scoreWeights,
        setScoreWeights,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return ctx;
}
