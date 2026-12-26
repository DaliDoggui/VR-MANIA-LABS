"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  FolderKanban,
  Plus,
  Send,
  Settings2,
  Shield,
  Sliders,
  Upload,
  Users,
} from "lucide-react";
import { INDUSTRIES } from "@/data/catalog";
import { computeLeadScore, generateOutreachMessage } from "@/lib/lead-scoring";
import { calculatePricing, formatMoney } from "@/lib/pricing-engine";
import { usePlatform } from "@/lib/platform-store";
import type { IndustryId, LeadRecord, LeadStage } from "@/types/platform";

const PIPELINE_STAGES: { id: LeadStage; label: string }[] = [
  { id: "new", label: "New Lead" },
  { id: "qualified", label: "Qualified" },
  { id: "preview_generated", label: "Preview Generated" },
  { id: "contacted", label: "Contacted" },
  { id: "interested", label: "Interested" },
  { id: "meeting_booked", label: "Meeting Booked" },
  { id: "quotation_sent", label: "Quotation Sent" },
  { id: "negotiation", label: "Negotiation" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
];

export default function AdminCrmPage() {
  const {
    locale,
    currency,
    leads,
    addLead,
    updateLeadStage,
    scoreWeights,
    setScoreWeights,
    features,
    toggleFeatureAvailability,
    updateFeaturePrice,
  } = usePlatform();

  const [tab, setTab] = useState<"crm" | "catalog" | "portal">("crm");
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id ?? "");
  const [approvedOutreach, setApprovedOutreach] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Add Lead form state
  const [newName, setNewName] = useState("");
  const [newWebsiteUrl, setNewWebsiteUrl] = useState("");
  const [newIndustry, setNewIndustry] = useState<IndustryId>("restaurants");
  const [newCity, setNewCity] = useState("Kuwait City");
  const [newCountry, setNewCountry] = useState("Kuwait");
  const [newBranches, setNewBranches] = useState(2);
  const [isAuditingLead, setIsAuditingLead] = useState(false);
  const [optedOutIds, setOptedOutIds] = useState<Record<string, boolean>>({});
  const [copiedFigmaId, setCopiedFigmaId] = useState<string | null>(null);

  const handleCopyFigmaBlueprint = (lead: LeadRecord) => {
    const payload =
      lead.figmaBlueprintJson ||
      JSON.stringify(
        {
          brandName: lead.businessName,
          headline: `${lead.businessName} — Digital Experience`,
          subheadline: `${lead.city}, ${lead.country} · ${lead.branches} branch(es)`,
          primaryColor: lead.primaryColor,
          secondaryColor: lead.secondaryColor,
          theme: "dark",
          artboards: [
            { name: "01 Desktop Flagship", width: 1440, height: 900 },
            { name: "02 Mobile Native", width: 390, height: 844 },
            { name: "03 Owner & POS Command", width: 1024, height: 768 },
          ],
        },
        null,
        2
      );
    void navigator.clipboard.writeText(payload);
    setCopiedFigmaId(lead.id);
    setTimeout(() => setCopiedFigmaId(null), 2200);
  };

  // Client Portal interactive approval state (Phase 9)
  const [designStatus, setDesignStatus] = useState<"pending" | "approved" | "revision">("pending");
  const [ticketText, setTicketText] = useState("");
  const [tickets, setTickets] = useState([
    { id: "TK-209", title: "Connect KNET Production Merchant Keys", status: "In Progress" },
    { id: "TK-204", title: "Add Arabic RTL Invoice Footer Stamp", status: "Resolved" },
  ]);

  const activeLead = leads.find((l) => l.id === selectedLeadId) ?? leads[0];

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || isAuditingLead) return;
    const profile = INDUSTRIES.find((i) => i.id === newIndustry) ?? INDUSTRIES[0];
    const slug =
      newName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString(36).slice(-3);

    let websiteStatus: LeadRecord["websiteStatus"] = newWebsiteUrl.trim() ? "outdated" : "none";
    let weaknessScore = 22;
    let opportunities = profile.painPoints.slice(0, 2);

    // If a live website URL was provided, run real server-side Health Audit to score digital gaps!
    if (newWebsiteUrl.trim()) {
      setIsAuditingLead(true);
      try {
        const res = await fetch("/api/health-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: newWebsiteUrl.trim() }),
        });
        if (res.ok) {
          const audit = await res.json();
          const avg = Math.round(
            ((audit.scores?.performance ?? 60) +
              (audit.scores?.mobile ?? 60) +
              (audit.scores?.seo ?? 60) +
              (audit.scores?.security ?? 60)) /
              4
          );
          websiteStatus = avg >= 80 ? "modern" : "outdated";
          weaknessScore = Math.max(6, Math.min(25, Math.round((100 - avg) * 0.35)));
          if (Array.isArray(audit.recommendedUpgrades) && audit.recommendedUpgrades.length > 0) {
            opportunities = audit.recommendedUpgrades.slice(0, 3);
          }
        }
      } catch {
        // fallback cleanly to default industry opportunities
      } finally {
        setIsAuditingLead(false);
      }
    }

    const created: LeadRecord = {
      id: `lead-${Date.now()}`,
      slug,
      businessName: newName.trim(),
      industry: newIndustry,
      country: newCountry,
      city: newCity,
      branches: newBranches,
      websiteStatus,
      source: newWebsiteUrl.trim() ? `Live Audit (${newWebsiteUrl.trim()})` : "Manual CRM Entry",
      collectedAt: new Date().toISOString().slice(0, 10),
      stage: "preview_generated",
      scores: {
        need: 26,
        weakness: weaknessScore,
        fit: 18,
        size: Math.min(15, 7 + newBranches * 2),
        reachability: 8,
      },
      recommendedServices: [...profile.recommendedServices],
      selectedFeatures: [...profile.recommendedFeatures],
      primaryColor: profile.accentColor,
      secondaryColor: "#2563EB",
      designStyle: "modern",
      opportunities,
      engagement: {
        previewVisits: 0,
        demoInteractions: 0,
        quoteRequested: false,
        meetingBooked: false,
        lastActivity: newWebsiteUrl.trim() ? "Live website audited" : "Preview ready",
      },
    };
    addLead(created);
    setSelectedLeadId(created.id);
    setNewName("");
    setNewWebsiteUrl("");
  };

  const handleCsvImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result)
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      // Expected simple CSV: BusinessName,Industry,City,Country,Branches
      lines.slice(1, 20).forEach((line, idx) => {
        const [businessName, indRaw, city, country, branchesRaw] = line.split(",");
        if (!businessName) return;
        const ind = (INDUSTRIES.find((i) => i.id === indRaw?.trim())?.id ??
          "restaurants") as IndustryId;
        const profile = INDUSTRIES.find((i) => i.id === ind) ?? INDUSTRIES[0];
        const slug =
          businessName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") + `-${idx + 1}`;
        addLead({
          id: `csv-${Date.now()}-${idx}`,
          slug,
          businessName: businessName.trim(),
          industry: ind,
          city: city?.trim() || "Kuwait City",
          country: country?.trim() || "Kuwait",
          branches: Math.max(1, Number(branchesRaw) || 1),
          websiteStatus: "outdated",
          source: `CSV Import (${file.name})`,
          collectedAt: new Date().toISOString().slice(0, 10),
          stage: "preview_generated",
          scores: { need: 25, weakness: 20, fit: 18, size: 10, reachability: 8 },
          recommendedServices: [...profile.recommendedServices],
          selectedFeatures: [...profile.recommendedFeatures],
          primaryColor: profile.accentColor,
          secondaryColor: "#A855F7",
          designStyle: "modern",
          opportunities: profile.painPoints.slice(0, 2),
          engagement: {
            previewVisits: 0,
            demoInteractions: 0,
            quoteRequested: false,
            meetingBooked: false,
            lastActivity: "Imported",
          },
        });
      });
    };
    reader.readAsText(file);
  };

  const pipelineValue = leads.reduce((acc, l) => {
    const est = calculatePricing({
      selectedServices: l.recommendedServices,
      selectedFeatures: l.selectedFeatures,
      branches: l.branches,
      currency,
      catalog: features,
    });
    return acc + est.totalSetup;
  }, 0);

  const hotLeadsCount = leads.filter(
    (l) => computeLeadScore(l, scoreWeights).tier === "Hot Lead"
  ).length;

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://vrmanialabs.com";
  const outreachDraft = activeLead
    ? generateOutreachMessage(activeLead, origin, locale)
    : "";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
      {/* Header + Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-purple-300">
            <Shield className="h-3.5 w-3.5" />
            PHASE 07 · 08 · 09 — COMMAND CENTER
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {locale === "ar"
              ? "لوحة الإدارة، محرك استقطاب العملاء، وبوابة العميل"
              : "CRM, Client Acquisition Engine & Portal"}
          </h1>
        </div>

        <div className="glass-panel inline-flex rounded-full p-1">
          {[
            { id: "crm", label: locale === "ar" ? "العملاء والمعاينات" : "Leads & Previews", icon: <Users className="h-3.5 w-3.5" /> },
            { id: "catalog", label: locale === "ar" ? "إدارة المميزات والأسعار" : "Pricing & Features", icon: <Settings2 className="h-3.5 w-3.5" /> },
            { id: "portal", label: locale === "ar" ? "بوابة العملاء" : "Client Portal", icon: <FolderKanban className="h-3.5 w-3.5" /> },
          ].map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => setTab(tItem.id as typeof tab)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === tItem.id
                  ? "bg-sky-500/20 text-sky-200 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.45)]"
                  : "text-[var(--fg-secondary)]"
              }`}
            >
              {tItem.icon}
              <span>{tItem.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="font-mono-tech text-[10px] uppercase text-[var(--fg-muted)]">
            {locale === "ar" ? "الشركات المكتشفة" : "DISCOVERED LEADS"}
          </div>
          <div className="font-mono-tech mt-1 text-2xl font-bold">{leads.length}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="font-mono-tech text-[10px] uppercase text-emerald-300">
            HOT LEADS (80+/100)
          </div>
          <div className="font-mono-tech mt-1 text-2xl font-bold text-emerald-300">
            {hotLeadsCount}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="font-mono-tech text-[10px] uppercase text-cyan-300">
            {locale === "ar" ? "زيارات المعاينات" : "PREVIEW VISITS"}
          </div>
          <div className="font-mono-tech mt-1 text-2xl font-bold text-cyan-300">
            {leads.reduce((a, l) => a + l.engagement.previewVisits, 0)}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="font-mono-tech text-[10px] uppercase text-sky-300">
            {locale === "ar" ? "قيمة خط المبيعات" : "EST. PIPELINE VALUE"}
          </div>
          <div className="font-mono-tech mt-1 text-2xl font-bold text-sky-300">
            {formatMoney(pipelineValue, currency)}
          </div>
        </div>
      </div>

      {/* TAB 1: CRM, LEAD SCORING & DYNAMIC PREVIEW GENERATOR */}
      {tab === "crm" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: Add Lead / CSV Import + Leads Table */}
          <div className="space-y-4 lg:col-span-7">
            <form
              onSubmit={handleCreateLead}
              className="glass-panel rounded-2xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-sky-300">
                  {locale === "ar"
                    ? "توليد معاينة شخصية فورية لعميل جديد"
                    : "Generate Instant Personalized Preview for a New Prospect"}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1 text-[11px] text-cyan-300 hover:border-cyan-400">
                  <Upload className="h-3 w-3" />
                  <span>Import CSV</span>
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleCsvImport}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="grid gap-2 sm:grid-cols-5">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Business Name..."
                  className="sm:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-black/30 px-3 py-2 text-xs outline-none focus:border-sky-400"
                />
                <select
                  value={newIndustry}
                  onChange={(e) => setNewIndustry(e.target.value as IndustryId)}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[#0b1020] px-2.5 py-2 text-xs"
                >
                  {INDUSTRIES.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name[locale]}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="City"
                  className="rounded-xl border border-[var(--border-hairline)] bg-black/30 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={isAuditingLead}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isAuditingLead ? "Auditing..." : "Audit & Add"}</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--fg-muted)]">
                <label className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                  Website URL (Auto-Audit):
                  <input
                    type="text"
                    value={newWebsiteUrl}
                    onChange={(e) => setNewWebsiteUrl(e.target.value)}
                    placeholder="https://prospect-site.com (optional)"
                    className="flex-1 rounded border border-[var(--border-hairline)] bg-black/30 px-2 py-0.5 text-xs text-[var(--fg-primary)]"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  Country:
                  <input
                    type="text"
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    className="w-24 rounded border border-[var(--border-hairline)] bg-black/30 px-2 py-0.5 text-xs text-[var(--fg-primary)]"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  Branches:
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newBranches}
                    onChange={(e) => setNewBranches(Number(e.target.value) || 1)}
                    className="font-mono-tech w-14 rounded border border-[var(--border-hairline)] bg-black/30 px-2 py-0.5 text-xs text-[var(--fg-primary)]"
                  />
                </label>
              </div>
            </form>

            {/* Leads List */}
            <div className="space-y-2.5">
              {leads.map((lead) => {
                const { total, tier } = computeLeadScore(lead, scoreWeights);
                const selected = activeLead?.id === lead.id;
                return (
                  <div
                    key={lead.id}
                    onClick={() => {
                      setSelectedLeadId(lead.id);
                      setApprovedOutreach(false);
                    }}
                    className={`glass-panel cursor-pointer rounded-2xl p-4 transition ${
                      selected ? "border-sky-400 bg-sky-500/[0.08]" : "hover:border-white/25"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{lead.businessName}</span>
                          <span
                            className={`font-mono-tech rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              tier === "Hot Lead"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : tier === "Warm Lead"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-slate-500/20 text-slate-300"
                            }`}
                          >
                            {total}/100 · {tier}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-[var(--fg-muted)]">
                          {lead.city}, {lead.country} · {lead.branches} branches · Source:{" "}
                          {lead.source} ({lead.collectedAt})
                        </div>
                      </div>

                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={lead.stage}
                          onChange={(e) =>
                            updateLeadStage(lead.id, e.target.value as LeadStage)
                          }
                          className="rounded-lg border border-[var(--border-hairline)] bg-[#0b1020] px-2.5 py-1 text-[11px]"
                        >
                          {PIPELINE_STAGES.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                        <Link
                          href={`/preview/${lead.slug}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/20"
                        >
                          <span>Preview</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleCopyFigmaBlueprint(lead)}
                          className="inline-flex items-center gap-1 rounded-lg border border-purple-400/40 bg-purple-500/15 px-2.5 py-1 text-[11px] font-semibold text-purple-200 hover:bg-purple-500/25 cursor-pointer"
                          title="Copy JSON for VR Mania Figma Plugin (figma-plugin/)"
                        >
                          <span>
                            {copiedFigmaId === lead.id ? "Copied ✓" : "Figma JSON"}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="font-mono-tech mt-3 flex flex-wrap gap-3 border-t border-[var(--border-hairline)] pt-2.5 text-[10px] text-[var(--fg-secondary)]">
                      {lead.contactInfo && (
                        <span className="text-emerald-300">
                          Contact: {lead.contactInfo}
                        </span>
                      )}
                      <span>Visits: {lead.engagement.previewVisits}</span>
                      <span>Demo Clicks: {lead.engagement.demoInteractions}</span>
                      <span>
                        Quote: {lead.engagement.quoteRequested ? "YES ✓" : "—"}
                      </span>
                      <span>
                        Meeting: {lead.engagement.meetingBooked ? "BOOKED ✓" : "—"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Configurable Lead Scoring Weights + AI Outreach Approval */}
          <div className="space-y-4 lg:col-span-5">
            {/* Lead Scoring Weight Tuner (Section 13) */}
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                <Sliders className="h-4 w-4" />
                <span>Configurable Lead Scoring Weights (/100)</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                {(
                  [
                    ["need", "Service Need"],
                    ["weakness", "Digital Gap"],
                    ["fit", "Service Fit"],
                    ["size", "Business Size"],
                    ["reachability", "Reachability"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[var(--fg-secondary)]">{label}</span>
                      <span className="font-mono-tech text-sky-300">{scoreWeights[key]}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={40}
                      value={scoreWeights[key]}
                      onChange={(e) =>
                        setScoreWeights({
                          ...scoreWeights,
                          [key]: Number(e.target.value),
                        })
                      }
                      className="w-full accent-sky-400"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* AI Personalized Outreach with Human Review Approval (Section 16) */}
            {activeLead && (
              <div className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                    <Send className="h-4 w-4" />
                    <span>AI Outreach Draft — {activeLead.businessName}</span>
                  </div>
                </div>
                <textarea
                  readOnly
                  rows={9}
                  value={outreachDraft}
                  className="mt-3 w-full rounded-xl border border-[var(--border-hairline)] bg-black/30 p-3 text-xs leading-relaxed text-[var(--fg-secondary)] outline-none"
                />
                <label className="mt-3 flex items-center gap-2 text-xs text-[var(--fg-secondary)]">
                  <input
                    type="checkbox"
                    checked={approvedOutreach}
                    onChange={(e) => setApprovedOutreach(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  <span>
                    Reviewed & approved for compliant business outreach (opt-out included)
                  </span>
                </label>
                <label className="mt-2 flex items-center gap-2 text-xs text-amber-300">
                  <input
                    type="checkbox"
                    checked={Boolean(optedOutIds[activeLead.id])}
                    onChange={(e) =>
                      setOptedOutIds((prev) => ({
                        ...prev,
                        [activeLead.id]: e.target.checked,
                      }))
                    }
                    className="accent-amber-400"
                  />
                  <span>Do Not Contact / Opted-Out (blocks outreach sending)</span>
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!approvedOutreach || Boolean(optedOutIds[activeLead.id])}
                    onClick={() => {
                      navigator.clipboard?.writeText(outreachDraft).catch(() => {});
                      setCopiedMsg(true);
                      updateLeadStage(activeLead.id, "contacted");
                      setTimeout(() => setCopiedMsg(false), 2500);
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-400 py-2.5 px-3 text-xs font-bold text-slate-950 transition hover:bg-sky-300 disabled:opacity-40 cursor-pointer"
                  >
                    {copiedMsg ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Copied & Contacted</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copy Outreach</span>
                      </>
                    )}
                  </button>
                  <a
                    href={
                      approvedOutreach && !optedOutIds[activeLead.id]
                        ? `https://wa.me/?text=${encodeURIComponent(outreachDraft)}`
                        : undefined
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (!approvedOutreach || optedOutIds[activeLead.id]) {
                        e.preventDefault();
                      } else {
                        updateLeadStage(activeLead.id, "contacted");
                      }
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25 ${
                      !approvedOutreach || optedOutIds[activeLead.id]
                        ? "opacity-40 pointer-events-none"
                        : ""
                    }`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <Link
                    href={`/builder?prompt=${encodeURIComponent(
                      `Build a bespoke digital platform for ${activeLead.businessName} (${activeLead.industry}) in ${activeLead.city}, ${activeLead.country} addressing: ${activeLead.opportunities
                        .map((o) => (typeof o === "string" ? o : o[locale] || o.en))
                        .join("; ")}`
                    )}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-void)] py-2 text-xs font-semibold text-[var(--fg-primary)] hover:border-sky-400 transition"
                  >
                    <span>Launch Custom AI Prototype in /builder →</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DYNAMIC FEATURE MARKETPLACE & PRICING EDITOR (Section 5 & 19) */}
      {tab === "catalog" && (
        <div className="glass-panel mt-6 rounded-3xl p-6">
          <div className="mb-4">
            <h2 className="text-lg font-bold">
              {locale === "ar"
                ? "إدارة المميزات والأسعار الحية (تتحدث فوراً في الموقع)"
                : "Dynamic Feature Marketplace & Live Pricing Editor"}
            </h2>
            <p className="text-xs text-[var(--fg-secondary)]">
              Toggle availability or edit base KWD setup & monthly prices. Changes propagate instantly to the Project Builder, AI Consultant, and Client Previews.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] font-mono-tech text-[10px] uppercase text-[var(--fg-muted)]">
                  <th className="py-2.5 pe-3 text-start">Feature</th>
                  <th className="py-2.5 px-3 text-start">Category</th>
                  <th className="py-2.5 px-3 text-start">Setup (KWD)</th>
                  <th className="py-2.5 px-3 text-start">Monthly (KWD)</th>
                  <th className="py-2.5 ps-3 text-end">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {features.map((f) => (
                  <tr key={f.id}>
                    <td className="py-2.5 pe-3 font-medium">{f.name[locale]}</td>
                    <td className="font-mono-tech py-2.5 px-3 text-[11px] uppercase text-[var(--fg-muted)]">
                      {f.category}
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        value={f.setupKwd}
                        onChange={(e) =>
                          updateFeaturePrice(f.id, Number(e.target.value), f.monthlyKwd)
                        }
                        className="font-mono-tech w-24 rounded-lg border border-[var(--border-hairline)] bg-black/30 px-2.5 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        value={f.monthlyKwd}
                        onChange={(e) =>
                          updateFeaturePrice(f.id, f.setupKwd, Number(e.target.value))
                        }
                        className="font-mono-tech w-20 rounded-lg border border-[var(--border-hairline)] bg-black/30 px-2.5 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 ps-3 text-end">
                      <button
                        type="button"
                        onClick={() => toggleFeatureAvailability(f.id)}
                        className={`rounded-full px-3 py-1 font-mono-tech text-[10px] font-semibold ${
                          f.available
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {f.available ? "ACTIVE" : "DISABLED"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: POST-CONTRACT CLIENT PORTAL (Phase 9 — Section 20) */}
      {tab === "portal" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="glass-panel rounded-3xl p-6 lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono-tech text-[10px] uppercase text-cyan-300">
                  CLIENT PORTAL · G CAFÉ ECOSYSTEM
                </span>
                <h2 className="text-lg font-bold">Project Progress & Milestone Approvals</h2>
              </div>
              <span className="font-mono-tech rounded-full bg-sky-500/20 px-3 py-1 text-xs font-bold text-sky-300">
                72% Complete
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-sky-400 to-purple-500" />
            </div>

            <div className="space-y-2.5 text-xs">
              {[
                { m: "Milestone 1 — Architecture & Brand UI System", status: "Approved ✓" },
                { m: "Milestone 2 — QR Menu + Cloud POS + KDS Sandbox", status: "Staging Ready" },
                { m: "Milestone 3 — KNET Gateway & Multi-Branch Go-Live", status: "Scheduled" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] px-4 py-3"
                >
                  <span className="font-medium">{item.m}</span>
                  <span className="font-mono-tech text-[11px] text-sky-300">{item.status}</span>
                </div>
              ))}
            </div>

            {/* Interactive Design Approval Block */}
            <div className="rounded-2xl border border-purple-400/35 bg-purple-500/10 p-4">
              <div className="text-xs font-bold text-purple-200">
                Pending Action: Approve Staging Mobile UI v2.4
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDesignStatus("approved")}
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950"
                >
                  Approve Design ✓
                </button>
                <button
                  type="button"
                  onClick={() => setDesignStatus("revision")}
                  className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200"
                >
                  Request Revision
                </button>
                {designStatus !== "pending" && (
                  <span className="self-center font-mono-tech text-xs text-cyan-300">
                    Status recorded: {designStatus.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 lg:col-span-5 space-y-5">
            <div>
              <h3 className="text-sm font-bold">Invoices & Renewals</h3>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between rounded-xl border border-[var(--border-hairline)] p-3">
                  <span>INV-2026-01 · Kickoff (40%)</span>
                  <span className="font-mono-tech text-emerald-400">PAID</span>
                </div>
                <div className="flex justify-between rounded-xl border border-[var(--border-hairline)] p-3">
                  <span>INV-2026-02 · Staging (35%)</span>
                  <span className="font-mono-tech text-amber-300">DUE IN 5D</span>
                </div>
                <div className="flex justify-between rounded-xl border border-[var(--border-hairline)] p-3">
                  <span>Cloud Hosting & Care Renewal</span>
                  <span className="font-mono-tech text-sky-300">ACTIVE</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold">Support & Change Tickets</h3>
              <div className="mt-2.5 space-y-2 text-xs">
                {tickets.map((tk) => (
                  <div
                    key={tk.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] px-3 py-2.5"
                  >
                    <span>
                      <strong className="font-mono-tech text-sky-300">{tk.id}</strong> · {tk.title}
                    </span>
                    <span className="font-mono-tech text-[10px] text-[var(--fg-muted)]">
                      {tk.status}
                    </span>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!ticketText.trim()) return;
                  setTickets((prev) => [
                    {
                      id: `TK-${210 + prev.length}`,
                      title: ticketText.trim(),
                      status: "Open",
                    },
                    ...prev,
                  ]);
                  setTicketText("");
                }}
                className="mt-3 flex gap-2"
              >
                <input
                  type="text"
                  value={ticketText}
                  onChange={(e) => setTicketText(e.target.value)}
                  placeholder="New change request or ticket..."
                  className="flex-1 rounded-xl border border-[var(--border-hairline)] bg-black/30 px-3 py-2 text-xs outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950"
                >
                  Submit
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
