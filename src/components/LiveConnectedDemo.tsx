"use client";

import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChefHat,
  Coffee,
  Package,
  RefreshCw,
  ShoppingBag,
  Terminal,
} from "lucide-react";
import { EXCHANGE_RATES } from "@/data/catalog";
import { formatMoney } from "@/lib/pricing-engine";
import { usePlatform } from "@/lib/platform-store";

interface SandboxOrder {
  id: string;
  item: string;
  priceKwd: number;
  beansGrams: number;
  milkMl: number;
  status: "pos_new" | "kds_prep" | "completed";
}

const MENU_ITEMS = [
  {
    id: "spanish-latte",
    name: { en: "Iced Spanish Latte", ar: "سبانيش لاتيه بارد" },
    priceKwd: 2.25,
    beansGrams: 18,
    milkMl: 180,
  },
  {
    id: "v60-ethiopia",
    name: { en: "V60 Ethiopian Pour-Over", ar: "قهوة مقطرة V60 إثيوبي" },
    priceKwd: 2.75,
    beansGrams: 22,
    milkMl: 0,
  },
  {
    id: "truffle-croissant",
    name: { en: "Truffle Cheese Croissant", ar: "كرواسون بالكمأة والجبن" },
    priceKwd: 3.1,
    beansGrams: 0,
    milkMl: 0,
  },
];

const TECH_PRODUCTS = [
  { id: "q8-1", name: "RTX Pro Mini Workstation", priceKwd: 385, stock: 7 },
  { id: "q8-2", name: "4K OLED Studio Monitor", priceKwd: 215, stock: 11 },
  { id: "q8-3", name: "Mechanical Studio Keyboard", priceKwd: 48, stock: 19 },
];

export function LiveConnectedDemo() {
  const { locale, currency } = usePlatform();
  const [sandboxTab, setSandboxTab] = useState<"gcafe" | "q8tech">("gcafe");
  const [orders, setOrders] = useState<SandboxOrder[]>([
    {
      id: "GC-104",
      item: "Iced Spanish Latte",
      priceKwd: 2.25,
      beansGrams: 18,
      milkMl: 180,
      status: "kds_prep",
    },
  ]);
  const [beansStock, setBeansStock] = useState(2400);
  const [milkStock, setMilkStock] = useState(8500);
  const [salesKwd, setSalesKwd] = useState(148.5);
  const [orderCounter, setOrderCounter] = useState(105);

  // Q8 Tech Store sandbox state
  const [techInventory, setTechInventory] = useState(TECH_PRODUCTS);
  const [techOrders, setTechOrders] = useState<
    { id: string; product: string; stage: "Paid (KNET)" | "Packed" | "Out for Delivery" }[]
  >([
    { id: "Q8-882", product: "4K OLED Studio Monitor", stage: "Out for Delivery" },
  ]);

  const rate = EXCHANGE_RATES[currency];

  const placeCafeOrder = (item: (typeof MENU_ITEMS)[number]) => {
    const newOrder: SandboxOrder = {
      id: `GC-${orderCounter}`,
      item: item.name[locale],
      priceKwd: item.priceKwd,
      beansGrams: item.beansGrams,
      milkMl: item.milkMl,
      status: "pos_new",
    };
    setOrderCounter((c) => c + 1);
    setOrders((prev) => [newOrder, ...prev.slice(0, 4)]);
  };

  const advanceOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        if (o.status === "pos_new") return { ...o, status: "kds_prep" };
        if (o.status === "kds_prep") {
          setSalesKwd((s) => Number((s + o.priceKwd).toFixed(2)));
          setBeansStock((b) => Math.max(0, b - o.beansGrams));
          setMilkStock((m) => Math.max(0, m - o.milkMl));
          return { ...o, status: "completed" };
        }
        return o;
      })
    );
  };

  const resetSandbox = () => {
    setOrders([
      {
        id: "GC-104",
        item: "Iced Spanish Latte",
        priceKwd: 2.25,
        beansGrams: 18,
        milkMl: 180,
        status: "kds_prep",
      },
    ]);
    setBeansStock(2400);
    setMilkStock(8500);
    setSalesKwd(148.5);
    setTechInventory(TECH_PRODUCTS);
  };

  const buyTechProduct = (prodId: string) => {
    const item = techInventory.find((p) => p.id === prodId);
    if (!item || item.stock <= 0) return;
    setTechInventory((prev) =>
      prev.map((p) => (p.id === prodId ? { ...p, stock: p.stock - 1 } : p))
    );
    setTechOrders((prev) => [
      {
        id: `Q8-${883 + prev.length}`,
        product: item.name,
        stage: "Paid (KNET)",
      },
      ...prev.slice(0, 4),
    ]);
  };

  const advanceTechOrder = (id: string) => {
    setTechOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const nextStage =
          o.stage === "Paid (KNET)"
            ? "Packed"
            : o.stage === "Packed"
            ? "Out for Delivery"
            : "Out for Delivery";
        return { ...o, stage: nextStage };
      })
    );
  };

  return (
    <section id="demos" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            {locale === "ar"
              ? "بيئة تجريبية معزولة SANDBOX"
              : "ISOLATED LIVE SANDBOX · ZERO PROD RISK"}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {locale === "ar"
              ? "مركز التجارب الحية المترابطة"
              : "Live Experience Center"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--fg-secondary)]">
            {locale === "ar"
              ? "جرّب كيف يتصل المنيو الإلكتروني مباشرة بالكاشير وشاشة المطبخ والمخزون والتقارير في لحظة واحدة."
              : "Don't take our word for it. Click through a real connected flow: Customer Order → POS → Kitchen Display → Auto Stock Deduction → Live BI Revenue."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="glass-panel inline-flex rounded-full p-1">
            <button
              type="button"
              onClick={() => setSandboxTab("gcafe")}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                sandboxTab === "gcafe"
                  ? "bg-sky-500/20 text-sky-300 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.45)]"
                  : "text-[var(--fg-secondary)]"
              }`}
            >
              <Coffee className="h-3.5 w-3.5" />
              <span>G Café Ecosystem</span>
            </button>
            <button
              type="button"
              onClick={() => setSandboxTab("q8tech")}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                sandboxTab === "q8tech"
                  ? "bg-purple-500/20 text-purple-300 shadow-[inset_0_0_0_1px_rgba(168,85,247,0.45)]"
                  : "text-[var(--fg-secondary)]"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Q8 Tech Store</span>
            </button>
          </div>
          <button
            type="button"
            onClick={resetSandbox}
            className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-[var(--fg-secondary)] transition hover:text-[var(--fg-primary)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{locale === "ar" ? "إعادة ضبط" : "Reset"}</span>
          </button>
        </div>
      </div>

      {sandboxTab === "gcafe" ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-4">
          {/* 1. Digital QR Menu */}
          <div className="glass-panel flex flex-col rounded-2xl p-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                <Coffee className="h-4 w-4" />
                <span>{locale === "ar" ? "1. منيو QR للعميل" : "1. Customer QR Menu"}</span>
              </div>
              <span className="font-mono-tech text-[10px] text-[var(--fg-muted)]">STEP 01</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {MENU_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] p-3"
                >
                  <div>
                    <div className="text-xs font-semibold">{item.name[locale]}</div>
                    <div className="font-mono-tech mt-0.5 text-[11px] text-sky-400">
                      {formatMoney(item.priceKwd * rate, currency)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => placeCafeOrder(item)}
                    className="rounded-lg bg-sky-500 px-3 py-1.5 text-[11px] font-semibold text-slate-950 transition hover:bg-sky-400"
                  >
                    {locale === "ar" ? "+ طلب" : "+ Order"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 2. POS Cashier Queue */}
          <div className="glass-panel flex flex-col rounded-2xl p-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                <Terminal className="h-4 w-4" />
                <span>{locale === "ar" ? "2. نظام الكاشير POS" : "2. Cloud POS Queue"}</span>
              </div>
              <span className="font-mono-tech text-[10px] text-[var(--fg-muted)]">STEP 02</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {orders.filter((o) => o.status === "pos_new").length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-hairline)] p-4 text-center text-xs text-[var(--fg-muted)]">
                  {locale === "ar"
                    ? "اضغط (+ طلب) من المنيو لظهور الطلب هنا فوراً"
                    : "Click (+ Order) on the Menu to fire a live ticket into POS."}
                </div>
              ) : (
                orders
                  .filter((o) => o.status === "pos_new")
                  .map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-indigo-400/40 bg-indigo-500/10 p-3"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="font-mono-tech text-indigo-300">{o.id}</span>
                        <span>{formatMoney(o.priceKwd * rate, currency)}</span>
                      </div>
                      <div className="mt-1 text-xs">{o.item}</div>
                      <button
                        type="button"
                        onClick={() => advanceOrder(o.id)}
                        className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-lg bg-indigo-500 py-1.5 text-[11px] font-semibold text-white transition hover:bg-indigo-400"
                      >
                        <span>{locale === "ar" ? "إرسال للمطبخ KDS" : "Accept & Send to KDS"}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* 3. Kitchen Display System */}
          <div className="glass-panel flex flex-col rounded-2xl p-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <ChefHat className="h-4 w-4" />
                <span>{locale === "ar" ? "3. شاشة المطبخ KDS" : "3. Kitchen Display (KDS)"}</span>
              </div>
              <span className="font-mono-tech text-[10px] text-[var(--fg-muted)]">STEP 03</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {orders.filter((o) => o.status === "kds_prep").length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-hairline)] p-4 text-center text-xs text-[var(--fg-muted)]">
                  {locale === "ar" ? "لا توجد طلبات قيد التحضير" : "All kitchen tickets cleared."}
                </div>
              ) : (
                orders
                  .filter((o) => o.status === "kds_prep")
                  .map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="font-mono-tech text-amber-300">{o.id}</span>
                        <span className="font-mono-tech text-[10px] text-amber-200">PREP 01:12</span>
                      </div>
                      <div className="mt-1 text-xs">{o.item}</div>
                      <button
                        type="button"
                        onClick={() => advanceOrder(o.id)}
                        className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-lg bg-emerald-500 py-1.5 text-[11px] font-semibold text-slate-950 transition hover:bg-emerald-400"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{locale === "ar" ? "تجهيز وخصم المخزون" : "Complete & Deduct Stock"}</span>
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* 4. Auto Inventory + Live BI Reports */}
          <div className="glass-panel flex flex-col justify-between rounded-2xl p-4">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <BarChart3 className="h-4 w-4" />
                  <span>{locale === "ar" ? "4. المخزون والتقارير" : "4. Live Stock & BI"}</span>
                </div>
                <span className="font-mono-tech text-[10px] text-[var(--fg-muted)]">REAL-TIME</span>
              </div>

              <div className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3">
                <div className="font-mono-tech text-[10px] uppercase text-emerald-300">
                  {locale === "ar" ? "إجمالي مبيعات اليوم" : "TODAY SHIFT REVENUE"}
                </div>
                <div className="font-mono-tech mt-1 text-2xl font-bold text-emerald-200">
                  {formatMoney(salesKwd * rate, currency)}
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                <div className="rounded-xl border border-[var(--border-hairline)] p-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5 text-sky-400" />
                      {locale === "ar" ? "بن إسبريسو" : "Espresso Beans"}
                    </span>
                    <span className="font-mono-tech font-semibold">{beansStock}g</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-sky-400 transition-all duration-300"
                      style={{ width: `${Math.min(100, (beansStock / 2500) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-hairline)] p-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span>{locale === "ar" ? "حليب طازج" : "Fresh Milk"}</span>
                    <span className="font-mono-tech font-semibold">{milkStock}ml</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-purple-400 transition-all duration-300"
                      style={{ width: `${Math.min(100, (milkStock / 9000) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="font-mono-tech mt-3 text-[10px] text-[var(--fg-muted)]">
              {locale === "ar"
                ? `الطلبات المكتملة: ${orders.filter((o) => o.status === "completed").length}`
                : `Completed orders synced: ${orders.filter((o) => o.status === "completed").length}`}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="glass-panel rounded-2xl p-5">
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-purple-300">
              Q8 Tech Store — Live Storefront & Stock Sync
            </div>
            <div className="mt-4 space-y-3">
              {techInventory.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] p-3.5"
                >
                  <div>
                    <div className="text-sm font-semibold">{p.name}</div>
                    <div className="font-mono-tech mt-0.5 text-xs text-[var(--fg-secondary)]">
                      {formatMoney(p.priceKwd * rate, currency)} ·{" "}
                      <span className={p.stock <= 3 ? "text-amber-400" : "text-emerald-400"}>
                        Stock: {p.stock}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={p.stock <= 0}
                    onClick={() => buyTechProduct(p.id)}
                    className="rounded-lg bg-purple-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-purple-400 disabled:opacity-40"
                  >
                    {locale === "ar" ? "شراء KNET" : "Buy (KNET)"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Live Order Fulfillment & Tracking Pipeline
            </div>
            <div className="mt-4 space-y-3">
              {techOrders.map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-white/[0.02] p-3.5"
                >
                  <div>
                    <div className="font-mono-tech text-xs text-cyan-300">{o.id}</div>
                    <div className="text-sm font-medium">{o.product}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tech rounded-full bg-cyan-500/15 px-3 py-1 text-[11px] text-cyan-300">
                      {o.stage}
                    </span>
                    {o.stage !== "Out for Delivery" && (
                      <button
                        type="button"
                        onClick={() => advanceTechOrder(o.id)}
                        className="rounded-lg border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] transition hover:border-sky-400"
                      >
                        {locale === "ar" ? "المرحلة التالية →" : "Advance →"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
