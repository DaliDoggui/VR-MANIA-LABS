"use client";

import { useState } from "react";
import {
  Activity,
  Calendar,
  CheckCircle2,
  Cpu,
  CreditCard,
  Lock,
  Minus,
  Plus,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Unlock,
} from "lucide-react";
import { EXCHANGE_RATES } from "@/data/catalog";
import { formatMoney } from "@/lib/pricing-engine";
import type { ForgePrototypeAST } from "@/types/forge";
import type { Currency, Locale, ThemeMode } from "@/types/platform";

interface PrototypeStageRendererProps {
  prototype: ForgePrototypeAST;
  logoDataUrl: string | null;
  locale: Locale;
  currency: Currency;
  viewport: "desktop" | "mobile";
  previewTheme: ThemeMode;
  xrayMode: boolean;
  unlocked: boolean;
  onUnlockLead: (contact: string) => void;
}

export function PrototypeStageRenderer({
  prototype,
  logoDataUrl,
  locale,
  currency,
  viewport,
  previewTheme,
  xrayMode,
  unlocked,
  onUnlockLead,
}: PrototypeStageRendererProps) {
  const [page, setPage] = useState<"home" | "experience" | "dashboard">("home");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedItemId, setSelectedItemId] = useState<string>(
    prototype.items[0]?.id ?? ""
  );
  const [selectedSlot, setSelectedSlot] = useState<string>(
    prototype.bookingSlots[0] ?? ""
  );
  const [actionConfirmed, setActionConfirmed] = useState<string | null>(null);
  const [shieldAlert, setShieldAlert] = useState(false);
  const [contactInput, setContactInput] = useState("");

  const rate = EXCHANGE_RATES[currency];
  const isLight = previewTheme === "light" && !xrayMode;
  const primary = xrayMode ? "#00E5FF" : prototype.brand.primaryColor;
  const secondary = xrayMode ? "#751FFF" : prototype.brand.secondaryColor;

  const surfaceBg = xrayMode
    ? "#040814"
    : isLight
    ? "#F8FAFC"
    : prototype.brand.surfaceColor;
  const cardBg = xrayMode
    ? "rgba(0, 229, 255, 0.05)"
    : isLight
    ? "#FFFFFF"
    : "rgba(255, 255, 255, 0.04)";
  const textMain = xrayMode ? "#E0F7FF" : isLight ? "#0F172A" : "#FFFFFF";
  const textSub = xrayMode ? "#7DD3FC" : isLight ? "#475569" : "#94A3B8";
  const borderCol = xrayMode
    ? "rgba(0, 229, 255, 0.48)"
    : isLight
    ? "rgba(15, 23, 42, 0.12)"
    : "rgba(255, 255, 255, 0.12)";

  const triggerShield = () => {
    setShieldAlert(true);
    setTimeout(() => setShieldAlert(false), 2600);
  };

  const addToCart = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setActionConfirmed(null);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const next = (prev[id] ?? 0) - 1;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartSubtotalKwd = prototype.items.reduce(
    (sum, item) => sum + item.priceKwd * (cart[item.id] ?? 0),
    0
  );

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactInput.trim()) return;
    onUnlockLead(contactInput.trim());
    setContactInput("");
  };

  const xrayBlockClass = xrayMode
    ? "relative border border-dashed border-[#00E5FF]/65 shadow-[inset_0_0_24px_rgba(0,229,255,0.08)]"
    : "relative border";

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
        triggerShield();
      }}
      onCopy={(e) => {
        e.preventDefault();
        triggerShield();
      }}
      onDragStart={(e) => e.preventDefault()}
      className={`no-print relative flex w-full select-none items-start justify-center overflow-hidden bg-[#05070e] p-2 sm:p-5 ${
        xrayMode
          ? "bg-[linear-gradient(to_right,rgba(0,229,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,229,255,0.06)_1px,transparent_1px)] bg-[size:28px_28px]"
          : ""
      }`}
    >
      {/* Layer 3 Anti-Theft Toast */}
      {shieldAlert && (
        <div className="absolute left-1/2 top-4 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-400/60 bg-[#08090f]/95 px-4 py-2 font-mono-tech text-[11px] font-semibold text-amber-300 shadow-2xl">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span>
            {locale === "ar"
              ? "معاينة محمية للمشاهدة فقط — التحميل والنسخ معطّلان"
              : "PROTECTED CONCEPT — INSPECT ONLY · DOWNLOAD & COPY DISABLED"}
          </span>
        </div>
      )}

      {/* Viewport Frame (Desktop or 390px iPhone Bezel) */}
      <div
        dir={locale === "ar" ? "rtl" : "ltr"}
        className={`relative w-full overflow-hidden transition-all duration-300 ${
          viewport === "mobile"
            ? "mx-auto max-w-[390px] rounded-[34px] border-2 border-white/20 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
            : "rounded-2xl border border-white/15 shadow-2xl"
        }`}
        style={{ backgroundColor: surfaceBg, color: textMain }}
      >
        {/* Subtle Forensic Watermark Overlay (Layer 3 Anti-Theft) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden opacity-[0.065]"
          style={{
            backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
              `<svg xmlns='http://www.w3.org/2000/svg' width='320' height='180'><text x='16' y='95' fill='%2300e5ff' font-family='monospace' font-size='11' font-weight='700' transform='rotate(-22 160 90)'>VR MANIA LABS · INSPECT ONLY · ${prototype.sessionId}</text></svg>`
            )}")`,
          }}
        />

        {/* Prototype Internal App Navbar */}
        <div
          className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
          style={{ borderColor: borderCol }}
        >
          <div className="flex items-center gap-2.5">
            {logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoDataUrl}
                alt={prototype.brand.name}
                draggable={false}
                className="h-7 w-7 rounded-lg object-cover"
              />
            ) : (
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg font-mono-tech text-xs font-extrabold text-slate-950"
                style={{ backgroundColor: primary }}
              >
                {prototype.brand.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="leading-tight">
              <div className="text-xs font-bold">{prototype.brand.name}</div>
              <div className="font-mono-tech text-[9px]" style={{ color: textSub }}>
                {prototype.brand.city} · {prototype.brand.designStyle.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Clickable Multi-Page Tabs INSIDE the Generated Prototype */}
          <div className="flex items-center gap-1 rounded-full border p-0.5 text-[11px]" style={{ borderColor: borderCol }}>
            {[
              { id: "home", en: "Home", ar: "الرئيسية" },
              {
                id: "experience",
                en:
                  prototype.interactiveMode === "commerce_cart"
                    ? "Order / Cart"
                    : prototype.interactiveMode === "ticket_pass"
                    ? "Passes"
                    : "Booking",
                ar:
                  prototype.interactiveMode === "commerce_cart"
                    ? "الطلبات"
                    : prototype.interactiveMode === "ticket_pass"
                    ? "التذاكر"
                    : "الحجز",
              },
              { id: "dashboard", en: "POS & BI", ar: "الكاشير و BI" },
            ].map((tab) => {
              const active = page === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPage(tab.id as typeof page)}
                  className="flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition"
                  style={{
                    backgroundColor: active ? primary : "transparent",
                    color: active ? "#08090f" : textSub,
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  {tab.id === "dashboard" && !unlocked && (
                    <Lock className="h-2.5 w-2.5" />
                  )}
                  <span>{tab[locale]}</span>
                  {tab.id === "experience" && cartCount > 0 && (
                    <span className="rounded-full bg-black/25 px-1.5 text-[9px] font-bold">
                      {cartCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================== PROTOTYPE PAGE 1: HOME ==================== */}
        {page === "home" && (
          <div className="relative z-10 space-y-5 p-4 sm:p-6">
            {/* Hero Block */}
            <div
              className={`${xrayBlockClass} overflow-hidden rounded-2xl p-5 sm:p-7`}
              style={{
                backgroundColor: cardBg,
                borderColor: borderCol,
              }}
            >
              {!xrayMode && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-30 blur-3xl"
                    style={{ backgroundColor: primary }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full opacity-20 blur-3xl"
                    style={{ backgroundColor: secondary }}
                  />
                </>
              )}

              {xrayMode && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-1.5 font-mono-tech text-[10px] text-[#00E5FF]">
                  <span>
                    {prototype.xrayAnnotations.hero.moduleCode} ·{" "}
                    {prototype.xrayAnnotations.hero.layer}
                  </span>
                  <span className="font-bold">
                    {formatMoney(prototype.xrayAnnotations.hero.setupKwd * rate, currency)}
                  </span>
                </div>
              )}

              <span
                className="font-mono-tech inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold"
                style={{ backgroundColor: `${primary}22`, color: primary }}
              >
                <Sparkles className="h-3 w-3" />
                {prototype.brand.tagline[locale]}
              </span>

              <h3 className="mt-3 max-w-xl text-2xl font-extrabold leading-tight sm:text-3xl">
                {prototype.brand.heroHeadline[locale]}
              </h3>
              <p className="mt-2 max-w-xl text-xs leading-relaxed sm:text-sm" style={{ color: textSub }}>
                {prototype.brand.heroSubheadline[locale]}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setPage("experience")}
                  className="rounded-full px-5 py-2.5 text-xs font-extrabold text-slate-950 transition hover:brightness-110"
                  style={{ backgroundColor: primary }}
                >
                  {prototype.brand.primaryCta[locale]}
                </button>
                <button
                  type="button"
                  onClick={() => setPage("dashboard")}
                  className="rounded-full border px-4 py-2.5 text-xs font-semibold transition"
                  style={{ borderColor: borderCol, color: textMain }}
                >
                  {locale === "ar" ? "معاينة لوحة الإدارة و POS" : "Inspect POS & BI"}
                </button>
              </div>
            </div>

            {/* Live Metrics Row */}
            <div className="grid grid-cols-3 gap-2.5">
              {prototype.brand.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border p-3 text-center"
                  style={{ backgroundColor: cardBg, borderColor: borderCol }}
                >
                  <div className="font-mono-tech text-base font-extrabold sm:text-lg" style={{ color: primary }}>
                    {m.value}
                  </div>
                  <div className="mt-0.5 text-[10px]" style={{ color: textSub }}>
                    {m.label[locale]}
                  </div>
                </div>
              ))}
            </div>

            {/* Featured Interactive Preview Strip */}
            <div
              className={`${xrayBlockClass} rounded-2xl p-4`}
              style={{ backgroundColor: cardBg, borderColor: borderCol }}
            >
              {xrayMode && (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-1.5 font-mono-tech text-[10px] text-[#00E5FF]">
                  <span>
                    {prototype.xrayAnnotations.interactive.moduleCode} ·{" "}
                    {prototype.xrayAnnotations.interactive.techSpec}
                  </span>
                  <span className="font-bold">
                    {formatMoney(
                      prototype.xrayAnnotations.interactive.setupKwd * rate,
                      currency
                    )}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="text-xs font-bold">{prototype.catalogTitle[locale]}</div>
                <button
                  type="button"
                  onClick={() => setPage("experience")}
                  className="font-mono-tech text-[10px] font-semibold underline"
                  style={{ color: primary }}
                >
                  {locale === "ar" ? "فتح الصفحة التفاعلية ←" : "Open Interactive Page →"}
                </button>
              </div>
              <div
                className={`mt-3 grid gap-2.5 ${
                  viewport === "mobile" ? "grid-cols-1" : "grid-cols-2"
                }`}
              >
                {prototype.items.slice(0, 2).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border p-3"
                    style={{ borderColor: borderCol }}
                  >
                    <div>
                      <span
                        className="rounded px-1.5 py-0.5 font-mono-tech text-[9px] font-bold"
                        style={{ backgroundColor: `${primary}22`, color: primary }}
                      >
                        {item.tag[locale]}
                      </span>
                      <div className="mt-1 text-xs font-bold">{item.name[locale]}</div>
                      <div className="font-mono-tech text-[11px]" style={{ color: primary }}>
                        {formatMoney(item.priceKwd * rate, currency)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedItemId(item.id);
                        if (prototype.interactiveMode === "commerce_cart") {
                          addToCart(item.id);
                        }
                        setPage("experience");
                      }}
                      className="shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold text-slate-950"
                      style={{ backgroundColor: primary }}
                    >
                      {locale === "ar" ? "جرّب" : "Try"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== PROTOTYPE PAGE 2: INTERACTIVE EXPERIENCE ==================== */}
        {page === "experience" && (
          <div className="relative z-10 space-y-4 p-4 sm:p-6">
            {xrayMode && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#00E5FF]/10 px-3.5 py-2 font-mono-tech text-[10px] text-[#00E5FF]">
                <span>
                  {prototype.xrayAnnotations.interactive.moduleCode} ·{" "}
                  {prototype.xrayAnnotations.interactive.layer}
                </span>
                <span>
                  {prototype.xrayAnnotations.checkout.moduleCode} ·{" "}
                  {prototype.xrayAnnotations.checkout.layer}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold">{prototype.catalogTitle[locale]}</h3>
              <span className="font-mono-tech text-[10px]" style={{ color: primary }}>
                {locale === "ar" ? "تفاعل حقيقي حي" : "LIVE CLICKABLE MODULE"}
              </span>
            </div>

            {/* Interactive Items Grid */}
            <div
              className={`grid gap-2.5 ${
                viewport === "mobile" ? "grid-cols-1" : "grid-cols-2"
              }`}
            >
              {prototype.items.map((item) => {
                const qty = cart[item.id] ?? 0;
                const isSelected = selectedItemId === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItemId(item.id)}
                    className="cursor-pointer rounded-2xl border p-3.5 transition"
                    style={{
                      backgroundColor: cardBg,
                      borderColor:
                        isSelected || qty > 0 ? primary : borderCol,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className="rounded px-1.5 py-0.5 font-mono-tech text-[9px] font-bold"
                          style={{ backgroundColor: `${primary}22`, color: primary }}
                        >
                          {item.tag[locale]} · {item.durationOrMeta}
                        </span>
                        <div className="mt-1.5 text-xs font-bold">{item.name[locale]}</div>
                        <p className="mt-0.5 text-[11px]" style={{ color: textSub }}>
                          {item.description[locale]}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t pt-2.5" style={{ borderColor: borderCol }}>
                      <span className="font-mono-tech text-xs font-bold" style={{ color: primary }}>
                        {formatMoney(item.priceKwd * rate, currency)}
                      </span>

                      {prototype.interactiveMode === "commerce_cart" ? (
                        qty > 0 ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFromCart(item.id);
                              }}
                              className="flex h-6 w-6 items-center justify-center rounded-md border"
                              style={{ borderColor: borderCol }}
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-mono-tech text-xs font-bold">{qty}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addToCart(item.id);
                              }}
                              className="flex h-6 w-6 items-center justify-center rounded-md text-slate-950"
                              style={{ backgroundColor: primary }}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item.id);
                            }}
                            className="rounded-lg px-3 py-1 text-[11px] font-bold text-slate-950"
                            style={{ backgroundColor: primary }}
                          >
                            {locale === "ar" ? "+ أضف للسلة" : "+ Add"}
                          </button>
                        )
                      ) : (
                        <span
                          className="font-mono-tech text-[10px] font-bold"
                          style={{ color: isSelected ? primary : textSub }}
                        >
                          {isSelected
                            ? locale === "ar"
                              ? "مُختار ✓"
                              : "SELECTED ✓"
                            : locale === "ar"
                            ? "اختر"
                            : "SELECT"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Action Bar (Checkout OR Slot Scheduler) */}
            <div
              className={`${xrayBlockClass} rounded-2xl p-4`}
              style={{ backgroundColor: cardBg, borderColor: borderCol }}
            >
              {prototype.interactiveMode === "commerce_cart" ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="h-5 w-5" style={{ color: primary }} />
                    <div>
                      <div className="text-xs font-bold">
                        {cartCount}{" "}
                        {locale === "ar" ? "منتجات في السلة" : "item(s) in live cart"}
                      </div>
                      <div className="font-mono-tech text-xs" style={{ color: primary }}>
                        {formatMoney(cartSubtotalKwd * rate, currency)} · 0% Aggregator Fee
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={cartCount === 0}
                    onClick={() =>
                      setActionConfirmed(
                        locale === "ar"
                          ? `تمت محاكاة دفع KNET بنجاح (${formatMoney(
                              cartSubtotalKwd * rate,
                              currency
                            )}) وإرسال الطلب للكاشير!`
                          : `Simulated KNET / Apple Pay checkout (${formatMoney(
                              cartSubtotalKwd * rate,
                              currency
                            )}) — ticket fired to POS!`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-slate-950 disabled:opacity-40"
                    style={{ backgroundColor: primary }}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>{locale === "ar" ? "محاكاة الدفع KNET" : "Simulate KNET Checkout"}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <Calendar className="h-4 w-4" style={{ color: primary }} />
                    <span>
                      {locale === "ar"
                        ? "اختر الوقت المناسب لتجربة الحجز الفوري"
                        : "Pick a Live Slot to Test Instant Confirmation"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {prototype.bookingSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className="rounded-lg border px-3 py-1.5 font-mono-tech text-[11px] font-semibold transition"
                        style={{
                          borderColor: selectedSlot === slot ? primary : borderCol,
                          backgroundColor:
                            selectedSlot === slot ? `${primary}22` : "transparent",
                          color: selectedSlot === slot ? primary : textMain,
                        }}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const picked =
                        prototype.items.find((i) => i.id === selectedItemId) ??
                        prototype.items[0];
                      setActionConfirmed(
                        locale === "ar"
                          ? `تم تأكيد الحجز التجريبي: ${picked?.name.ar} — الموعد (${selectedSlot}) مع إصدار رمز QR فوري!`
                          : `Live Booking Confirmed: ${picked?.name.en} at ${selectedSlot} — Instant QR Pass & WhatsApp reminder triggered!`
                      );
                    }}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-slate-950"
                    style={{ backgroundColor: primary }}
                  >
                    <QrCode className="h-4 w-4" />
                    <span>
                      {locale === "ar"
                        ? "تأكيد الحجز وإصدار QR"
                        : "Confirm Slot & Generate QR Pass"}
                    </span>
                  </button>
                </div>
              )}

              {actionConfirmed && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{actionConfirmed}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== PROTOTYPE PAGE 3: POS & EXECUTIVE BI (GATED HOOK) ==================== */}
        {page === "dashboard" && (
          <div className="relative z-10 p-4 sm:p-6">
            <div className={`space-y-4 ${!unlocked ? "pointer-events-none select-none blur-[6px] opacity-60" : ""}`}>
              {xrayMode && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00E5FF]/50 bg-[#00E5FF]/10 px-3.5 py-2 font-mono-tech text-[10px] text-[#00E5FF]">
                  <span>
                    {prototype.xrayAnnotations.dashboard.moduleCode} ·{" "}
                    {prototype.xrayAnnotations.dashboard.techSpec}
                  </span>
                  <span className="font-bold">
                    {formatMoney(
                      prototype.xrayAnnotations.dashboard.setupKwd * rate,
                      currency
                    )}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono-tech text-[10px] uppercase" style={{ color: primary }}>
                    {prototype.brand.name} · OWNER COMMAND CENTER
                  </div>
                  <h3 className="text-base font-extrabold">
                    {locale === "ar"
                      ? "لوحة المالك الحية ونظام الكاشير POS"
                      : "Live Executive BI & Multi-Branch POS"}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-emerald-400">
                  <Activity className="h-3 w-3" />
                  REAL-TIME
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {prototype.dashboardKpis.map((kpi, i) => (
                  <div
                    key={i}
                    className="rounded-xl border p-3"
                    style={{ backgroundColor: cardBg, borderColor: borderCol }}
                  >
                    <div className="text-[10px]" style={{ color: textSub }}>
                      {kpi.label[locale]}
                    </div>
                    <div className="font-mono-tech mt-1 text-sm font-extrabold sm:text-base">
                      {kpi.value}
                    </div>
                    <div className="font-mono-tech text-[10px] font-bold text-emerald-400">
                      {kpi.delta}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="rounded-2xl border p-4"
                style={{ backgroundColor: cardBg, borderColor: borderCol }}
              >
                <div className="font-mono-tech text-[10px] uppercase" style={{ color: primary }}>
                  {locale === "ar" ? "سجل العمليات المباشر" : "LIVE BRANCH TELEMETRY"}
                </div>
                <div className="mt-2.5 space-y-2 text-xs">
                  {prototype.items.slice(0, 3).map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border px-3 py-2"
                      style={{ borderColor: borderCol }}
                    >
                      <span>
                        #{408 + idx} · {item.name[locale]}
                      </span>
                      <span className="font-mono-tech font-bold" style={{ color: primary }}>
                        {formatMoney(item.priceKwd * rate, currency)} · PAID
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Post-Wow Lead Capture Unlock Overlay */}
            {!unlocked && (
              <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
                <form
                  onSubmit={handleUnlockSubmit}
                  className="w-full max-w-md rounded-2xl border border-[#00E5FF]/55 bg-[#08090f]/95 p-5 text-center text-white shadow-[0_24px_80px_rgba(0,102,255,0.4)] backdrop-blur-xl"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#00E5FF]/50 bg-[#00E5FF]/15 text-[#00E5FF]">
                    <Unlock className="h-5 w-5" />
                  </div>
                  <h4 className="mt-3 text-base font-extrabold">
                    {locale === "ar"
                      ? "افتح لوحة الإدارة و POS + رابط المعاينة الخاص بك"
                      : "Unlock POS, Owner BI & Your Private Preview Link"}
                  </h4>
                  <p className="mt-1 text-xs text-slate-300">
                    {locale === "ar"
                      ? "أدخل رقم واتساب أو البريد الإلكتروني لفتح الشاشة فوراً وحفظ تصور مشروعك مع عرض السعر."
                      : "Enter your WhatsApp or business email to instantly unlock the executive POS & BI dashboard and receive your custom preview link."}
                  </p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      required
                      value={contactInput}
                      onChange={(e) => setContactInput(e.target.value)}
                      placeholder={
                        locale === "ar"
                          ? "+965 XXXX XXXX أو البريد الإلكتروني"
                          : "+965 XXXX XXXX or name@company.com"
                      }
                      className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#00E5FF]"
                    />
                    <button
                      type="submit"
                      className="vrm-btn-primary shrink-0 rounded-xl px-5 py-2.5 text-xs font-bold text-white"
                    >
                      {locale === "ar" ? "فتح فوري" : "Unlock Now"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* X-RAY ENGINEERING TOPOLOGY FOOTER BAR */}
        {xrayMode && (
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#00E5FF]/40 bg-[#030712] px-4 py-2.5 font-mono-tech text-[10px] text-[#00E5FF]">
            <span className="flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5" />
              X-RAY ENGINE · {prototype.recommendedServices.join(" + ").toUpperCase()} ·{" "}
              {prototype.recommendedFeatures.length} MODULES BOUND TO DB
            </span>
            <span className="font-bold text-white">
              EST.{" "}
              {formatMoney(
                currency === "KWD"
                  ? prototype.pricingKwd.totalSetup
                  : prototype.pricingAed.totalSetup,
                currency
              )}{" "}
              · ~{prototype.pricingKwd.estimatedWeeks} WKS
            </span>
          </div>
        )}

        {/* Anti-Theft Bottom Status Strip */}
        <div
          dir="ltr"
          className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 font-mono-tech text-[9.5px]"
          style={{ borderColor: borderCol, color: textSub }}
        >
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3 text-emerald-400" />
            <span>
              PROTECTED RUNTIME · {prototype.sessionId} · SIG {prototype.signedToken.slice(0, 8)}
            </span>
          </span>
          <span>INSPECT ONLY · ZERO CODE EXPORT</span>
        </div>
      </div>
    </div>
  );
}
