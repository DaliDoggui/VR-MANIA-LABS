"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  FileText,
  MessageSquare,
  Sliders,
  Sparkles,
} from "lucide-react";
import { INDUSTRIES } from "@/data/catalog";
import { calculatePricing, formatMoney } from "@/lib/pricing-engine";
import { usePlatform } from "@/lib/platform-store";
import { SpatialDeviceStage } from "@/components/SpatialDeviceStage";

export default function PersonalizedClientPreviewPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    locale,
    currency,
    leads,
    features,
    recordPreviewEngagement,
    updateBuilder,
  } = usePlatform();

  const slug = params?.slug ?? "";
  const lead = leads.find((l) => l.slug === slug) ?? leads[0];
  const industryProfile =
    INDUSTRIES.find((i) => i.id === lead.industry) ?? INDUSTRIES[0];

  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(
    lead.selectedFeatures
  );
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const visitedRef = useRef(false);

  useEffect(() => {
    setSelectedFeatures(lead.selectedFeatures);
  }, [lead.slug, lead.selectedFeatures]);

  useEffect(() => {
    if (!visitedRef.current && lead.slug) {
      visitedRef.current = true;
      recordPreviewEngagement(lead.slug, "visit");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lead.slug]);

  const pricing = useMemo(
    () =>
      calculatePricing({
        selectedServices: lead.recommendedServices,
        selectedFeatures,
        branches: lead.branches,
        currency,
        catalog: features,
      }),
    [lead.recommendedServices, lead.branches, selectedFeatures, currency, features]
  );

  const toggleFeature = (id: string) => {
    recordPreviewEngagement(lead.slug, "demo");
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const triggerAction = (type: "quote" | "meeting") => {
    recordPreviewEngagement(lead.slug, type);
    setActionMsg(
      type === "quote"
        ? locale === "ar"
          ? "تم تسجيل طلب عرض السعر الرسمي لفريق المبيعات فوراً."
          : "Official quotation request logged — our sales team has been alerted."
        : locale === "ar"
        ? "تم تسجيل طلب حجز الاجتماع — سنتواصل معكم لتأكيد الموعد."
        : "Discovery meeting request recorded in CRM — our director will confirm your slot."
    );
  };

  const openInBuilder = () => {
    updateBuilder({
      businessName: lead.businessName,
      industry: lead.industry,
      country: lead.country,
      branches: lead.branches,
      selectedServices: lead.recommendedServices,
      selectedFeatures,
      primaryColor: lead.primaryColor,
      secondaryColor: lead.secondaryColor,
      designStyle: lead.designStyle,
    });
    router.push("/builder");
  };

  const relevantFeatures = features
    .filter(
      (f) =>
        f.available &&
        (selectedFeatures.includes(f.id) ||
          industryProfile.recommendedFeatures.includes(f.id) ||
          f.category === "website" ||
          f.category === "advanced")
    )
    .slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
      {/* Mandatory Compliance / Conceptual Disclaimer Banner (Section 14) */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            {locale === "ar"
              ? "ملاحظة هامة: هذه الصفحة هي تصور تجريبي مخصص أعدته VR Mania Labs للاطلاع الخاص فقط، وهي غير معتمدة كموقع رسمي للشركة وممنوعة من الفهرسة (noindex)."
              : "Disclaimer: This is an unofficial conceptual prototype created by VR Mania Labs solely for private review. It is not affiliated with or indexed as the target company's official website (noindex)."}
          </span>
        </div>
        <span className="font-mono-tech text-[10px] uppercase text-amber-300">
          /preview/{lead.slug}
        </span>
      </div>

      {/* Personalized Welcome Header */}
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            {locale === "ar"
              ? `تصور رقمي مخصص لـ ${lead.city}, ${lead.country}`
              : `BESPOKE DIGITAL CONCEPT · ${lead.city}, ${lead.country}`}
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
            {locale === "ar"
              ? `مرحباً فريق ${lead.businessName}`
              : `Welcome, ${lead.businessName}`}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--fg-secondary)] sm:text-base">
            {locale === "ar"
              ? `صممنا لكم هذا النموذج التفاعلي المخصص لنشاط (${industryProfile.name.ar}) لـ ${lead.branches} فروع. يمكنكم تجربة المعاينة على جميع الأجهزة وتعديل المميزات ومعرفة التكلفة التقديرية فوراً.`
              : `We prepared an interactive concept tailored for your ${industryProfile.name.en} operations across ${lead.branches} branch(es). Explore live device previews, toggle modules, and view transparent pricing below.`}
          </p>

          {/* Identified Digital Opportunities */}
          <div className="glass-panel rounded-2xl p-4">
            <div className="font-mono-tech text-[10px] uppercase tracking-wider text-sky-300">
              {locale === "ar"
                ? "فرص التطوير الرقمي التي رصدناها"
                : "IDENTIFIED DIGITAL GROWTH OPPORTUNITIES"}
            </div>
            <ul className="mt-2.5 space-y-2 text-xs text-[var(--fg-secondary)]">
              {lead.opportunities.map((opp, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{opp[locale]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => triggerAction("quote")}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 via-blue-600 to-purple-600 px-5 py-3 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <FileText className="h-4 w-4" />
              <span>{locale === "ar" ? "طلب عرض سعر رسمي" : "Request Official Quotation"}</span>
            </button>
            <button
              type="button"
              onClick={() => triggerAction("meeting")}
              className="glass-panel inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold transition hover:border-sky-400/60"
            >
              <Calendar className="h-4 w-4 text-cyan-400" />
              <span>{locale === "ar" ? "حجز اجتماع استشاري" : "Book Strategy Meeting"}</span>
            </button>
            <button
              type="button"
              onClick={openInBuilder}
              className="glass-panel inline-flex items-center gap-2 rounded-full px-4 py-3 text-xs font-semibold text-purple-300 transition hover:border-purple-400/60"
            >
              <Sliders className="h-4 w-4" />
              <span>{locale === "ar" ? "تخصيص كامل" : "Customize in Builder"}</span>
            </button>
          </div>

          {actionMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{actionMsg}</span>
            </div>
          )}
        </div>

        {/* Personalized Multi-Device Preview */}
        <div className="lg:col-span-6">
          <SpatialDeviceStage
            businessName={lead.businessName}
            industry={lead.industry}
            primaryColor={lead.primaryColor}
            secondaryColor={lead.secondaryColor}
            designStyle={lead.designStyle}
            locale={locale}
          />
        </div>
      </div>

      {/* Interactive Scope Customization & Instant Pricing */}
      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">
                {locale === "ar"
                  ? "عدّل المميزات المقترحة وشاهد السعر يتحدث فوراً"
                  : "Toggle Recommended Modules Live"}
              </h2>
              <p className="text-xs text-[var(--fg-secondary)]">
                {locale === "ar"
                  ? "أي تعديل تختاره يظهر لفريقنا عند طلب العرض الرسمي."
                  : "Customize your exact feature list — pricing recalculates instantly."}
              </p>
            </div>
            <Link
              href="/#demos"
              className="font-mono-tech text-xs text-cyan-300 hover:underline"
            >
              {locale === "ar" ? "تجربة الأنظمة الحية →" : "Try Connected Live Demos →"}
            </Link>
          </div>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {relevantFeatures.map((feat) => {
              const active =
                selectedFeatures.includes(feat.id) ||
                pricing.autoAddedDependencies.includes(feat.id);
              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => toggleFeature(feat.id)}
                  className={`flex items-start justify-between gap-2 rounded-2xl border p-3.5 text-start transition ${
                    active
                      ? "border-sky-400 bg-sky-500/12"
                      : "border-[var(--border-hairline)] bg-white/[0.02] hover:border-white/25"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">{feat.name[locale]}</div>
                    <div className="mt-1 text-[11px] text-[var(--fg-secondary)]">
                      {feat.benefit[locale]}
                    </div>
                  </div>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      active
                        ? "border-sky-400 bg-sky-400 text-slate-950"
                        : "border-white/25"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Pricing Summary Sidebar */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-6 lg:col-span-4">
          <div>
            <div className="font-mono-tech text-[10px] uppercase tracking-wider text-sky-300">
              {locale === "ar" ? "التقدير المالي المخصص" : "CUSTOMIZED ESTIMATE"}
            </div>
            <div className="font-mono-tech mt-2 text-3xl font-bold text-sky-300">
              {formatMoney(pricing.totalSetup, currency)}
            </div>
            <div className="font-mono-tech mt-1 text-xs text-[var(--fg-secondary)]">
              + {formatMoney(pricing.totalMonthly, currency)}/mo · ~
              {pricing.estimatedWeeks} {locale === "ar" ? "أسابيع" : "weeks"}
            </div>

            <div className="mt-5 space-y-2 border-t border-[var(--border-hairline)] pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--fg-secondary)]">Core Platform</span>
                <span className="font-mono-tech">{formatMoney(pricing.setupBase, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--fg-secondary)]">Active Modules</span>
                <span className="font-mono-tech">{formatMoney(pricing.featuresSetup, currency)}</span>
              </div>
              {pricing.hardwareEstimate > 0 && (
                <div className="flex justify-between">
                  <span className="text-[var(--fg-secondary)]">Est. Hardware</span>
                  <span className="font-mono-tech text-amber-300">
                    {formatMoney(pricing.hardwareEstimate, currency)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <a
            href={`https://wa.me/96500000000?text=${encodeURIComponent(
              `Hello VR Mania Labs, I just reviewed our personalized preview for ${lead.businessName} (/preview/${lead.slug}) and would like to proceed.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <MessageSquare className="h-4 w-4" />
            <span>{locale === "ar" ? "تحدث مع فريق المبيعات عبر واتساب" : "Chat with Sales on WhatsApp"}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
