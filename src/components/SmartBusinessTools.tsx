"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Calculator,
  CheckCircle2,
  Globe,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { generateConsultantPlans } from "@/lib/ai-consultant";
import { usePlatform } from "@/lib/platform-store";
import { formatMoney } from "@/lib/pricing-engine";
import { t } from "@/lib/i18n";
import type { ConsultantPlan } from "@/types/platform";

interface HealthAuditResult {
  auditedUrl: string;
  httpStatus: number;
  responseTimeMs: number;
  scores: {
    performance: number;
    mobile: number;
    seo: number;
    accessibility: number;
    security: number;
  };
  findings: { label: string; status: "pass" | "warn" | "fail"; detail: string }[];
  recommendedUpgrades: string[];
  checkedAt: string;
}

export function SmartBusinessTools() {
  const { locale, currency, features } = usePlatform();
  const isAr = locale === "ar";
  const rate = currency === "AED" ? 12 : 1;

  const [activeTool, setActiveTool] = useState<"audit" | "roi" | "consultant">("audit");

  // 1. Real Website Health Check State
  const [auditUrl, setAuditUrl] = useState("https://vrmaniaq8.com");
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<HealthAuditResult | null>(null);

  // 2. Transparent ROI Calculator State
  const [monthlyOrders, setMonthlyOrders] = useState(1200);
  const [avgOrderKwd, setAvgOrderKwd] = useState(4.5);
  const [commissionPct, setCommissionPct] = useState(24);
  const [directShiftPct, setDirectShiftPct] = useState(35);
  const [manualHoursWeek, setManualHoursWeek] = useState(18);
  const [branches, setBranches] = useState(2);

  // Transparent math (clearly disclosed — never presented as guaranteed profit)
  const monthlyGmvKwd = monthlyOrders * avgOrderKwd;
  const annualCommissionSavedKwd =
    monthlyGmvKwd * (directShiftPct / 100) * (commissionPct / 100) * 12;
  const hourlyStaffCostKwd = 2.8;
  const annualLaborSavedKwd = manualHoursWeek * 0.65 * hourlyStaffCostKwd * 52;
  const loyaltyRepeatLiftKwd = monthlyGmvKwd * 0.08 * 12;
  const totalEstimatedImpactKwd =
    annualCommissionSavedKwd + annualLaborSavedKwd + loyaltyRepeatLiftKwd;

  // 3. AI Business Consultant State
  const [consultPrompt, setConsultPrompt] = useState(
    isAr
      ? "لدي مطعم بثلاثة فروع في الكويت وأواجه مشاكل في المخزون وإدارة الطلبات وعمولات التوصيل."
      : "I run a 3-branch specialty cafe in Kuwait and struggle with delivery commissions, ingredient inventory waste, and repeat customer loyalty."
  );
  const [consultPlans, setConsultPlans] = useState<ConsultantPlan[]>(() =>
    generateConsultantPlans(
      "I run a 3-branch specialty cafe in Kuwait and struggle with delivery commissions, ingredient inventory waste, and repeat customer loyalty.",
      currency,
      features
    ).plans
  );

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auditUrl.trim() || isAuditing) return;
    setIsAuditing(true);
    setAuditError(null);
    try {
      const res = await fetch("/api/health-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: auditUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setAuditError(data.error || "Audit failed.");
        setAuditResult(null);
      } else {
        setAuditResult(data as HealthAuditResult);
      }
    } catch {
      setAuditError("Network error while auditing target website.");
    } finally {
      setIsAuditing(false);
    }
  };

  const handleAnalyzeBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultPrompt.trim()) return;
    const { plans } = generateConsultantPlans(consultPrompt, currency, features);
    setConsultPlans(plans);
  };

  const scoreTone = (s: number) =>
    s >= 80 ? "text-emerald-400" : s >= 60 ? "text-amber-400" : "text-red-400";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--border-hairline)] pb-8 space-y-3 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-secondary)]">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
          {isAr ? "أدوات ذكية ببيانات حقيقية 100%" : "SMART BUSINESS TOOLS · REAL DATA ONLY"}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--fg-primary)]">
          {isAr
            ? "فحص الموقع، حاسبة العائد ROI، والمستشار الذكي"
            : "Website Health Audit, ROI Calculator & AI Consultant"}
        </h1>
        <p className="text-sm sm:text-base text-[var(--fg-secondary)] leading-relaxed">
          {isAr
            ? "قيّم موقعك الحالي بإشارات فعلية من السيرفر، احسب الوفر السنوي المتوقع بشفافية تامة، واحصل على 3 خطط تنفيذ مرتبطة بأسعارنا الحقيقية."
            : "Audit any live URL using real server signals, calculate transparent annual savings in KWD or AED, and get 3 scoped architecture plans bound directly to our catalog pricing."}
        </p>
      </div>

      {/* Tool Tabs */}
      <div className="inline-flex flex-wrap rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 gap-1">
        {[
          { id: "audit", icon: Activity, label: isAr ? "1. فحص الموقع الحقيقي" : "1. Website Health Check" },
          { id: "roi", icon: Calculator, label: isAr ? "2. حاسبة الوفر والعائد ROI" : "2. ROI & Savings Calculator" },
          { id: "consultant", icon: Bot, label: isAr ? "3. المستشار الذكي (3 باقات)" : "3. AI Business Consultant" },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTool(tab.id as typeof activeTool)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TOOL 1: REAL LIVE WEBSITE HEALTH CHECK */}
      {activeTool === "audit" && (
        <div className="space-y-6">
          <form
            onSubmit={handleRunAudit}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Globe className="w-4 h-4 text-[var(--fg-muted)] absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditUrl}
                onChange={(e) => setAuditUrl(e.target.value)}
                placeholder="https://yourbusiness.com"
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] ps-10 pe-4 py-2.5 text-sm text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={isAuditing}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition cursor-pointer"
            >
              {isAuditing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isAr ? "جاري الفحص الفعلي..." : "Running Live Audit..."}</span>
                </>
              ) : (
                <span>{isAr ? "فحص الموقع الآن" : "Run Live Health Check"}</span>
              )}
            </button>
          </form>

          {auditError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-300">
              {auditError}
            </div>
          )}

          {auditResult && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {(
                  [
                    { k: "Performance", v: auditResult.scores.performance },
                    { k: "Mobile", v: auditResult.scores.mobile },
                    { k: "SEO", v: auditResult.scores.seo },
                    { k: "Accessibility", v: auditResult.scores.accessibility },
                    { k: "Security", v: auditResult.scores.security },
                  ] as const
                ).map((sc) => (
                  <div
                    key={sc.k}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                      {sc.k}
                    </div>
                    <div className={`text-2xl font-bold mt-1 font-mono ${scoreTone(sc.v)}`}>
                      {sc.v}/100
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <h2 className="text-sm font-bold text-[var(--fg-primary)]">
                      {isAr ? "النتائج المرصودة فعلياً" : "Observed Live Signals"}
                    </h2>
                    <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                      HTTP {auditResult.httpStatus} · {auditResult.responseTimeMs}ms
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {auditResult.findings.map((f) => (
                      <div
                        key={f.label}
                        className="flex items-start gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3"
                      >
                        {f.status === "pass" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        ) : f.status === "warn" ? (
                          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <div className="text-xs font-semibold text-[var(--fg-primary)]">
                            {f.label}
                          </div>
                          <div className="text-xs text-[var(--fg-secondary)] mt-0.5">
                            {f.detail}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <h2 className="text-sm font-bold text-[var(--fg-primary)] border-b border-[var(--border-hairline)] pb-3">
                      {isAr ? "توصيات التطوير الفورية" : "Recommended Engineering Upgrades"}
                    </h2>
                    <ul className="space-y-2 text-xs text-[var(--fg-secondary)]">
                      {auditResult.recommendedUpgrades.map((u, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono text-blue-500 font-bold">0{idx + 1}</span>
                          <span>{u}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={`/builder?prompt=${encodeURIComponent(
                      `Redesign and modernize ${auditResult.auditedUrl} into a fast 60 FPS high-conversion web platform fixing mobile responsiveness, SEO, and user journey`
                    )}`}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--fg-primary)] py-2.5 px-4 text-xs font-semibold text-[var(--bg-void)] hover:opacity-90 transition"
                  >
                    <span>
                      {isAr ? "أعد بناء هذا الموقع بالذكاء الاصطناعي" : "Rebuild & Modernize in AI Builder"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOOL 2: TRANSPARENT ROI & SAVINGS CALCULATOR */}
      {activeTool === "roi" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5">
            <h2 className="text-sm font-bold text-[var(--fg-primary)] border-b border-[var(--border-hairline)] pb-3">
              {isAr ? "أدخل أرقام نشاطك التجاري" : "Configure Your Current Operations"}
            </h2>

            {[
              {
                label: isAr ? "الطلبات الشهرية عبر تطبيقات التوصيل" : "Monthly Delivery / Aggregator Orders",
                val: monthlyOrders,
                display: `${monthlyOrders.toLocaleString()} orders/mo`,
                min: 100,
                max: 8000,
                step: 100,
                set: setMonthlyOrders,
              },
              {
                label: isAr ? "متوسط قيمة الطلب" : "Average Order Value",
                val: avgOrderKwd,
                display: formatMoney(avgOrderKwd * rate, currency),
                min: 1.5,
                max: 30,
                step: 0.5,
                set: setAvgOrderKwd,
              },
              {
                label: isAr ? "عمولة منصات التوصيل (%)" : "Delivery App Commission (%)",
                val: commissionPct,
                display: `${commissionPct}%`,
                min: 10,
                max: 35,
                step: 1,
                set: setCommissionPct,
              },
              {
                label: isAr ? "نسبة التحويل المتوقعة للطلب المباشر (%)" : "Target Shift to Direct Ordering (%)",
                val: directShiftPct,
                display: `${directShiftPct}%`,
                min: 10,
                max: 70,
                step: 5,
                set: setDirectShiftPct,
              },
              {
                label: isAr ? "ساعات العمل اليدوي الأسبوعية (جرد/فواتير/حجوزات)" : "Manual Admin Hours / Week (Inventory & Orders)",
                val: manualHoursWeek,
                display: `${manualHoursWeek} hrs/wk`,
                min: 4,
                max: 80,
                step: 2,
                set: setManualHoursWeek,
              },
              {
                label: isAr ? "عدد الفروع" : "Number of Branches",
                val: branches,
                display: `${branches} branch(es)`,
                min: 1,
                max: 15,
                step: 1,
                set: setBranches,
              },
            ].map((field) => (
              <div key={field.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--fg-secondary)]">{field.label}</span>
                  <span className="font-mono font-semibold text-[var(--fg-primary)]">
                    {field.display}
                  </span>
                </div>
                <input
                  type="range"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={field.val}
                  onChange={(e) => field.set(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
                {isAr ? "الأثر الاقتصادي السنوي التقديري" : "ESTIMATED ANNUAL ECONOMIC IMPACT"}
              </div>
              <div className="text-3xl sm:text-4xl font-bold font-mono text-emerald-400">
                {formatMoney(totalEstimatedImpactKwd * rate, currency)}
                <span className="text-sm font-normal text-[var(--fg-muted)]"> / yr</span>
              </div>

              <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--fg-secondary)]">
                    {isAr ? "توفير عمولات التوصيل المباشر" : "Direct Ordering Commission Saved"}
                  </span>
                  <strong className="font-mono text-[var(--fg-primary)]">
                    {formatMoney(annualCommissionSavedKwd * rate, currency)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--fg-secondary)]">
                    {isAr ? "توفير ساعات العمل بالأتمتة (65%)" : "Workflow Automation Labor Saved"}
                  </span>
                  <strong className="font-mono text-[var(--fg-primary)]">
                    {formatMoney(annualLaborSavedKwd * rate, currency)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--fg-secondary)]">
                    {isAr ? "نمو تكرار الطلب عبر برنامج الولاء (+8%)" : "Loyalty Repeat Order Lift (+8%)"}
                  </span>
                  <strong className="font-mono text-[var(--fg-primary)]">
                    {formatMoney(loyaltyRepeatLiftKwd * rate, currency)}
                  </strong>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3 text-[11px] text-[var(--fg-muted)] leading-relaxed">
                <strong>{isAr ? "الافتراضات المستخدمة:" : "Transparent Assumptions:"}</strong>{" "}
                {isAr
                  ? `تحويل ${directShiftPct}% من الطلبات للطلب المباشر، أتمتة 65% من العمل الإداري اليدوي بتكلفة تقديرية 2.8 KWD/ساعة، وزيادة 8% عبر الولاء لـ ${branches} فرع. هذه تقديرات تخطيطية وليست ضماناً للأرباح.`
                  : `Based on shifting ${directShiftPct}% of delivery volume to direct channels, 65% automation efficiency on manual tasks at 2.8 KWD/hr baseline, and an 8% loyalty lift across ${branches} branch(es). Estimates are illustrative planning models, not guaranteed profit.`}
              </div>
            </div>

            <Link
              href={`/builder?prompt=${encodeURIComponent(
                `Build a direct-ordering website, loyalty rewards, and ${branches}-branch POS ecosystem to reduce delivery app commissions`
              )}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 px-4 text-xs font-semibold text-white hover:bg-blue-500 transition"
            >
              <span>{isAr ? "صمّم هذا الحل في AI Builder" : "Prototype This Ecosystem Now"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* TOOL 3: AI BUSINESS CONSULTANT (3 CATALOG-BOUND PLANS) */}
      {activeTool === "consultant" && (
        <div className="space-y-6">
          <form
            onSubmit={handleAnalyzeBusiness}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
          >
            <label className="block text-xs font-semibold text-[var(--fg-primary)]">
              {isAr
                ? "اشرح طبيعة نشاطك التجاري والتحديات التي تواجهها (بالعربية أو الإنجليزية):"
                : "Describe your business, branch count, and operational challenges:"}
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <textarea
                rows={2}
                value={consultPrompt}
                onChange={(e) => setConsultPrompt(e.target.value)}
                className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] px-3.5 py-2.5 text-sm text-[var(--fg-primary)] focus:outline-none focus:border-blue-500 resize-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition cursor-pointer shrink-0"
              >
                <Bot className="w-4 h-4" />
                <span>{isAr ? "تحليل واقتراح 3 خطط" : "Generate 3 Scoped Plans"}</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {consultPlans.map((plan) => (
              <div
                key={plan.tier}
                className={`rounded-xl border p-6 flex flex-col justify-between gap-5 ${
                  plan.tier === "growth"
                    ? "border-blue-500/60 bg-[var(--bg-surface)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-blue-400 font-semibold">
                      {plan.tier}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--fg-muted)]">
                      {plan.pricing.estimatedWeeks} {isAr ? "أسابيع" : "wks"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[var(--fg-primary)]">
                      {t(plan.title, locale)}
                    </h3>
                    <p className="text-xs text-[var(--fg-secondary)] mt-1">
                      {t(plan.subtitle, locale)}
                    </p>
                  </div>

                  <div className="border-y border-[var(--border-hairline)] py-3">
                    <div className="text-2xl font-bold font-mono text-[var(--fg-primary)]">
                      {formatMoney(plan.pricing.totalSetup, currency)}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--fg-muted)] mt-0.5">
                      + {formatMoney(plan.pricing.totalMonthly, currency)}/mo{" "}
                      {isAr ? "استضافة وصيانة" : "cloud & care"}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                      {isAr ? "لماذا هذه الخطة؟" : "WHY THIS ARCHITECTURE"}
                    </div>
                    {plan.reasons.map((r, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-[var(--fg-secondary)]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{t(r, locale)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/builder?prompt=${encodeURIComponent(
                    `${t(plan.title, "en")} for: ${consultPrompt}`
                  )}`}
                  className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 px-4 text-xs font-semibold transition ${
                    plan.tier === "growth"
                      ? "bg-blue-600 text-white hover:bg-blue-500"
                      : "border border-[var(--border-hairline)] bg-[var(--bg-void)] text-[var(--fg-primary)] hover:border-blue-500/60"
                  }`}
                >
                  <span>{isAr ? "انقل هذه الخطة إلى AI Builder" : "Launch Plan in AI Builder"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
