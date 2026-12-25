"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Bot, CheckCircle2, Sparkles } from "lucide-react";
import { generateConsultantPlans } from "@/lib/ai-consultant";
import { formatMoney } from "@/lib/pricing-engine";
import { usePlatform } from "@/lib/platform-store";

const PRESET_PROMPTS = [
  {
    en: "I own a restaurant with 3 branches in Kuwait and struggle with inventory waste and high delivery app commissions.",
    ar: "لدي مطعم بثلاثة فروع في الكويت وأواجه مشاكل في المخزون وعمولات تطبيقات التوصيل المرتفعة.",
  },
  {
    en: "We run a 2-branch luxury beauty salon in Dubai and need 24/7 online booking, staff shifts & WhatsApp reminders.",
    ar: "ندير صالون تجميل بفرعين في دبي ونحتاج نظام حجوزات 24/7 وإدارة الموظفين وتذكير واتساب.",
  },
  {
    en: "We are launching a VR & gaming entertainment center and need online QR ticketing, timed sessions & waivers.",
    ar: "نطلق مركز ترفيه وألعاب VR ونحتاج تذاكر QR أونلاين وإدارة جلسات بالوقت وإقرارات رقمية.",
  },
];

export function AiConsultantSection() {
  const router = useRouter();
  const { locale, currency, features, applyConsultantPlanToBuilder } = usePlatform();
  const [prompt, setPrompt] = useState(PRESET_PROMPTS[0][locale]);
  const [submittedPrompt, setSubmittedPrompt] = useState(PRESET_PROMPTS[0].en);

  const { intent, plans } = generateConsultantPlans(
    submittedPrompt,
    currency,
    features
  );

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setSubmittedPrompt(prompt.trim());
  };

  const launchInBuilder = (plan: (typeof plans)[number]) => {
    applyConsultantPlanToBuilder({
      industry: intent.industry,
      branches: intent.branches,
      services: plan.services,
      features: plan.features,
    });
    router.push("/builder");
  };

  return (
    <section id="consultant" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-tech inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-purple-300">
              <Bot className="h-4 w-4" />
              {locale === "ar"
                ? "مرتبط بقاعدة الأسعار والخدمات الفعلية"
                : "GROUNDED TO LIVE SERVICE & PRICING CATALOG"}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {locale === "ar" ? "المستشار الذكي للأعمال" : "AI Business Consultant"}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--fg-secondary)]">
              {locale === "ar"
                ? "اشرح نشاطك وتحدياتك ليقترح لك 3 خطط مدروسة بأسعار حقيقية وتنتقل مباشرة إلى Project Builder."
                : "Describe your business, branch count, and operational pain points. Get 3 strictly-priced architectures—Essential, Growth, and Complete Ecosystem—ready to launch in the Project Builder."}
            </p>
          </div>
        </div>

        {/* Interactive Prompt Bar (Active Theory Terminal Inspired) */}
        <form onSubmit={handleAnalyze} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                locale === "ar"
                  ? "مثال: لدي مطعم بثلاثة فروع وأواجه مشاكل في المخزون..."
                  : "Example: Restaurant with 3 branches struggling with inventory & orders..."
              }
              className="w-full rounded-2xl border border-[var(--border-hairline)] bg-black/30 px-4 py-3.5 text-sm outline-none transition focus:border-sky-400"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-blue-600 to-purple-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(56,189,248,0.3)] transition hover:brightness-110"
          >
            <Sparkles className="h-4 w-4" />
            <span>{locale === "ar" ? "تحليل واقتراح الحلول" : "Analyze & Architect"}</span>
          </button>
        </form>

        {/* Quick Preset Chips */}
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESET_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setPrompt(p[locale]);
                setSubmittedPrompt(p[locale]);
              }}
              className="rounded-full border border-[var(--border-hairline)] bg-white/[0.03] px-3 py-1 text-[11px] text-[var(--fg-secondary)] transition hover:border-sky-400/50 hover:text-[var(--fg-primary)]"
            >
              {p[locale].slice(0, 62)}...
            </button>
          ))}
        </div>

        {/* 3 Grounded Plans */}
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => {
            const highlight = plan.tier === "growth";
            return (
              <div
                key={plan.tier}
                className={`tactile-card flex flex-col justify-between rounded-2xl border p-5 ${
                  highlight
                    ? "border-sky-400/55 bg-sky-500/[0.08]"
                    : "border-[var(--border-hairline)] bg-white/[0.02]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-sky-300">
                      {plan.tier}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[var(--fg-muted)]">
                      ~{plan.pricing.estimatedWeeks}{" "}
                      {locale === "ar" ? "أسابيع" : "wks"}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold">{plan.title[locale]}</h3>
                  <p className="mt-1 text-xs text-[var(--fg-secondary)]">
                    {plan.subtitle[locale]}
                  </p>

                  <div className="mt-4 rounded-xl border border-[var(--border-hairline)] bg-black/25 p-3">
                    <div className="font-mono-tech text-[10px] uppercase text-[var(--fg-muted)]">
                      {locale === "ar" ? "التأسيس التقديري" : "ESTIMATED SETUP"}
                    </div>
                    <div className="font-mono-tech mt-0.5 text-2xl font-bold text-sky-300">
                      {formatMoney(plan.pricing.totalSetup, currency)}
                    </div>
                    <div className="font-mono-tech mt-0.5 text-[11px] text-[var(--fg-secondary)]">
                      + {formatMoney(plan.pricing.totalMonthly, currency)}/
                      {locale === "ar" ? "شهر" : "mo"}
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {plan.reasons.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-[var(--fg-secondary)]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                        <span>{r[locale]}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--fg-muted)]">
                    <strong className="text-[var(--fg-secondary)]">
                      {plan.features.length} {locale === "ar" ? "ميزة مفعلة" : "features included"}
                    </strong>
                    {plan.deferredFeatures.length > 0 && (
                      <span>
                        {" · "}
                        {plan.deferredFeatures.length}{" "}
                        {locale === "ar" ? "يمكن تأجيلها للمرحلة 2" : "deferrable to Phase 2"}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => launchInBuilder(plan)}
                  className={`mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition ${
                    highlight
                      ? "bg-sky-400 text-slate-950 hover:bg-sky-300"
                      : "border border-[var(--border-hairline)] bg-white/5 hover:border-sky-400/60"
                  }`}
                >
                  <span>
                    {locale === "ar"
                      ? "نقل الخطة إلى Project Builder"
                      : "Load Plan into Project Builder"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
