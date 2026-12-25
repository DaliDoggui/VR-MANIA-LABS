"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { EXCHANGE_RATES } from "@/data/catalog";
import { formatMoney } from "@/lib/pricing-engine";
import { usePlatform } from "@/lib/platform-store";

interface AuditResult {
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
}

export function SmartToolsSection() {
  const { locale, currency } = usePlatform();
  const rate = EXCHANGE_RATES[currency];

  // Real Website Health Check state
  const [urlInput, setUrlInput] = useState("https://example.com");
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);

  // ROI & Business Savings Calculator state
  const [monthlyOrders, setMonthlyOrders] = useState(900);
  const [avgOrderKwd, setAvgOrderKwd] = useState(6.5);
  const [commissionPct, setCommissionPct] = useState(25);
  const [directShiftPct, setDirectShiftPct] = useState(40);
  const [manualHoursSavedWeek, setManualHoursSavedWeek] = useState(18);

  const runHealthCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAudit(true);
    setAuditError(null);
    try {
      const res = await fetch("/api/health-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuditError(data.error || "Audit failed.");
        setAuditResult(null);
      } else {
        setAuditResult(data as AuditResult);
      }
    } catch {
      setAuditError("Network error while auditing website.");
    } finally {
      setLoadingAudit(false);
    }
  };

  // Transparent ROI math (explicit assumptions shown to user)
  const monthlyCommissionSavedKwd =
    monthlyOrders * avgOrderKwd * (commissionPct / 100) * (directShiftPct / 100);
  const hourlyStaffCostKwd = 3.5; // transparent GCC operational assumption
  const monthlyAutomationSavedKwd = manualHoursSavedWeek * 4.3 * hourlyStaffCostKwd;
  const totalMonthlySavingsKwd = monthlyCommissionSavedKwd + monthlyAutomationSavedKwd;
  const annualSavingsKwd = totalMonthlySavingsKwd * 12;

  return (
    <section id="tools" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="mb-8">
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-cyan-400">
          PHASE 06 · SMART DIAGNOSTIC SUITE
        </span>
        <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          {locale === "ar"
            ? "فحص موقعك الحالي وحاسبة العائد ROI"
            : "Website Health Check & ROI Savings Calculator"}
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Tool 1: Real Website Health Check */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
            <Activity className="h-4 w-4" />
            <span>
              {locale === "ar" ? "فحص حقيقي للموقع الإلكتروني" : "Live Website Health Check"}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[var(--fg-secondary)]">
            {locale === "ar"
              ? "أدخل رابط موقعك لإجراء فحص فعلي لسرعة الاستجابة والموبايل و SEO والأمان (نتائج حقيقية غير وهمية)."
              : "Enter any public domain to inspect real server response time, mobile viewport, SEO tags, accessibility, and security headers."}
          </p>

          <form onSubmit={runHealthCheck} className="mt-4 flex gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://yourbusiness.com"
              className="flex-1 rounded-xl border border-[var(--border-hairline)] bg-black/30 px-3.5 py-2.5 font-mono-tech text-xs outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={loadingAudit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
            >
              {loadingAudit ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              <span>{locale === "ar" ? "فحص الآن" : "Run Audit"}</span>
            </button>
          </form>

          {auditError && (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
              {auditError}
            </div>
          )}

          {auditResult ? (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(auditResult.scores).map(([k, val]) => (
                  <div
                    key={k}
                    className="rounded-xl border border-[var(--border-hairline)] bg-black/25 p-2.5 text-center"
                  >
                    <div
                      className={`font-mono-tech text-lg font-bold ${
                        val >= 80
                          ? "text-emerald-400"
                          : val >= 60
                          ? "text-amber-300"
                          : "text-rose-400"
                      }`}
                    >
                      {val}
                    </div>
                    <div className="font-mono-tech mt-0.5 text-[9px] uppercase text-[var(--fg-muted)]">
                      {k}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {auditResult.findings.map((f, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] px-3 py-2 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      {f.status === "pass" ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      )}
                      <div>
                        <div className="font-medium">{f.label}</div>
                        <div className="text-[11px] text-[var(--fg-muted)]">{f.detail}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 p-3 text-xs">
                <div className="font-semibold text-sky-300">
                  {locale === "ar" ? "التحسينات المقترحة:" : "Recommended Upgrades:"}
                </div>
                <ul className="mt-1 list-disc space-y-1 ps-4 text-[11px] text-[var(--fg-secondary)]">
                  {auditResult.recommendedUpgrades.map((u, i) => (
                    <li key={i}>{u}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-[var(--border-hairline)] p-6 text-center text-xs text-[var(--fg-muted)]">
              {locale === "ar"
                ? "اضغط (فحص الآن) لقياس السرعة الفعلية، توافق الموبايل، SEO، ورؤوس الأمان لموقعك."
                : "Click (Run Audit) to perform a real-time server & HTML diagnostic on any public URL."}
            </div>
          )}
        </div>

        {/* Tool 2: ROI & Business Savings Calculator */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-purple-300">
            <Calculator className="h-4 w-4" />
            <span>
              {locale === "ar"
                ? "حاسبة التوفير والعائد المتوقع ROI"
                : "ROI & Operational Savings Calculator"}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[var(--fg-secondary)]">
            {locale === "ar"
              ? "احسب التوفير المحتمل من التحول للطلبات المباشرة وأتمتة العمل اليدوي."
              : "Estimate potential savings by shifting aggregator orders to direct channels and automating manual workflows."}
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs">
                <span>{locale === "ar" ? "عدد الطلبات الشهرية" : "Monthly Delivery Orders"}</span>
                <span className="font-mono-tech font-semibold text-sky-300">{monthlyOrders}</span>
              </div>
              <input
                type="range"
                min={100}
                max={5000}
                step={50}
                value={monthlyOrders}
                onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                className="mt-1.5 w-full accent-sky-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs">
                  <span>{locale === "ar" ? "متوسط الطلب" : "Avg Order"}</span>
                  <span className="font-mono-tech text-sky-300">
                    {formatMoney(avgOrderKwd * rate, currency)}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={35}
                  step={0.5}
                  value={avgOrderKwd}
                  onChange={(e) => setAvgOrderKwd(Number(e.target.value))}
                  className="mt-1.5 w-full accent-sky-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span>{locale === "ar" ? "عمولة المنصات" : "Aggregator Fee"}</span>
                  <span className="font-mono-tech text-purple-300">{commissionPct}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={35}
                  step={1}
                  value={commissionPct}
                  onChange={(e) => setCommissionPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-purple-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs">
                  <span>{locale === "ar" ? "تحويل للطلب المباشر" : "Shift to Direct"}</span>
                  <span className="font-mono-tech text-cyan-300">{directShiftPct}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={80}
                  step={5}
                  value={directShiftPct}
                  onChange={(e) => setDirectShiftPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span>{locale === "ar" ? "ساعات أتمتة/أسبوع" : "Manual hrs/wk saved"}</span>
                  <span className="font-mono-tech text-emerald-300">{manualHoursSavedWeek}h</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={60}
                  step={2}
                  value={manualHoursSavedWeek}
                  onChange={(e) => setManualHoursSavedWeek(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-400"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
              <div className="font-mono-tech text-[10px] uppercase text-emerald-300">
                {locale === "ar" ? "توفير شهري تقديري" : "EST. MONTHLY SAVINGS"}
              </div>
              <div className="font-mono-tech mt-1 text-xl font-bold text-emerald-200 sm:text-2xl">
                {formatMoney(totalMonthlySavingsKwd * rate, currency)}
              </div>
            </div>
            <div className="rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4">
              <div className="font-mono-tech text-[10px] uppercase text-sky-300">
                {locale === "ar" ? "توفير سنوي تقديري" : "EST. ANNUAL SAVINGS"}
              </div>
              <div className="font-mono-tech mt-1 text-xl font-bold text-sky-200 sm:text-2xl">
                {formatMoney(annualSavingsKwd * rate, currency)}
              </div>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-[var(--fg-muted)]">
            {locale === "ar"
              ? `الافتراضات المستخدمة: متوسط تكلفة ساعة العمل الإداري ${formatMoney(
                  hourlyStaffCostKwd * rate,
                  currency
                )}، وتحويل ${directShiftPct}% من الطلبات لقناتك المباشرة. هذه الأرقام تقديرية وليست ضماناً للأرباح.`
              : `Transparent assumptions: Staff automation valued at ${formatMoney(
                  hourlyStaffCostKwd * rate,
                  currency
                )}/hr and ${directShiftPct}% order migration to commission-free ordering. Illustrative estimate, not a profit guarantee.`}
          </p>
        </div>
      </div>
    </section>
  );
}
