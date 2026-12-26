"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChefHat,
  Clock,
  Coffee,
  CreditCard,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
} from "lucide-react";
import { usePlatform } from "@/lib/platform-store";
import { formatMoney } from "@/lib/pricing-engine";

interface SandboxMenuItem {
  id: string;
  nameEn: string;
  nameAr: string;
  category: "coffee" | "cold" | "pastry";
  priceKwd: number;
  recipe: { ingredientId: string; amount: number }[];
}

interface SandboxOrder {
  id: string;
  customer: string;
  channel: "QR Menu" | "POS Counter";
  items: { item: SandboxMenuItem; qty: number; note?: string }[];
  totalKwd: number;
  status: "incoming" | "preparing" | "ready" | "completed";
  paymentMethod?: "KNET" | "Apple Pay" | "Cash";
  createdAt: string;
}

interface InventoryItem {
  id: string;
  nameEn: string;
  nameAr: string;
  unit: string;
  stock: number;
  minStock: number;
}

const SANDBOX_MENU: SandboxMenuItem[] = [
  {
    id: "esp",
    nameEn: "Double Espresso",
    nameAr: "إسبريسو دبل",
    category: "coffee",
    priceKwd: 1.35,
    recipe: [{ ingredientId: "beans", amount: 18 }],
  },
  {
    id: "spanish",
    nameEn: "Iced Spanish Latte",
    nameAr: "سبانيش لاتيه بارد",
    category: "cold",
    priceKwd: 2.25,
    recipe: [
      { ingredientId: "beans", amount: 18 },
      { ingredientId: "milk", amount: 180 },
    ],
  },
  {
    id: "matcha",
    nameEn: "Ceremonial Matcha",
    nameAr: "ماتشا ياباني",
    category: "cold",
    priceKwd: 2.5,
    recipe: [
      { ingredientId: "matcha", amount: 6 },
      { ingredientId: "milk", amount: 200 },
    ],
  },
  {
    id: "croissant",
    nameEn: "Pistachio Croissant",
    nameAr: "كرواسون فستق",
    category: "pastry",
    priceKwd: 1.95,
    recipe: [{ ingredientId: "croissant", amount: 1 }],
  },
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: "beans", nameEn: "Specialty Espresso Beans", nameAr: "حبوب إسبريسو مختصة", unit: "g", stock: 2400, minStock: 500 },
  { id: "milk", nameEn: "Fresh Barista Milk", nameAr: "حليب باريستا طازج", unit: "ml", stock: 6800, minStock: 1500 },
  { id: "matcha", nameEn: "Uji Matcha Powder", nameAr: "مسحوق ماتشا أوجي", unit: "g", stock: 240, minStock: 60 },
  { id: "croissant", nameEn: "Pistachio Croissants", nameAr: "كرواسون فستق مخبوز", unit: "pcs", stock: 18, minStock: 5 },
];

const INITIAL_ORDERS: SandboxOrder[] = [
  {
    id: "VR-101",
    customer: "Table 04",
    channel: "QR Menu",
    items: [{ item: SANDBOX_MENU[1], qty: 1, note: "Oat Milk" }],
    totalKwd: 2.25,
    status: "preparing",
    paymentMethod: "KNET",
    createdAt: "2m ago",
  },
];

export function ConnectedExperienceCenter() {
  const { locale, currency } = usePlatform();
  const isAr = locale === "ar";
  const rate = currency === "AED" ? 12 : 1;

  const [viewMode, setViewMode] = useState<"split" | "menu" | "pos" | "kds" | "owner">("split");
  const [cart, setCart] = useState<{ item: SandboxMenuItem; qty: number }[]>([
    { item: SANDBOX_MENU[1], qty: 1 },
  ]);
  const [milkOption, setMilkOption] = useState<"Whole" | "Oat" | "Almond">("Oat");
  const [orders, setOrders] = useState<SandboxOrder[]>(INITIAL_ORDERS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [revenueKwd, setRevenueKwd] = useState<number>(48.75);
  const [completedCount, setCompletedCount] = useState<number>(14);
  const [events, setEvents] = useState<string[]>([
    "Sandbox connected: Menu -> POS -> Kitchen Display -> Owner Inventory",
  ]);
  const [orderSeq, setOrderSeq] = useState(102);

  const pushEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  const addToCart = (item: SandboxMenuItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.item.id === item.id);
      if (idx >= 0) {
        return prev.map((c, i) => (i === idx ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const cartTotalKwd = cart.reduce((acc, c) => acc + c.item.priceKwd * c.qty, 0);

  const placeCustomerOrder = () => {
    if (cart.length === 0) return;
    const id = `VR-${orderSeq}`;
    setOrderSeq((n) => n + 1);
    const newOrder: SandboxOrder = {
      id,
      customer: `Table 0${(orderSeq % 8) + 1}`,
      channel: "QR Menu",
      items: cart.map((c) => ({ item: c.item, qty: c.qty, note: `${milkOption} Milk` })),
      totalKwd: Number(cartTotalKwd.toFixed(3)),
      status: "incoming",
      createdAt: "Just now",
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    pushEvent(`1. Customer placed ${id} (${formatMoney(newOrder.totalKwd * rate, currency)}) -> Sent to POS`);
  };

  const acceptInPos = (orderId: string, paymentMethod: "KNET" | "Apple Pay") => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, status: "preparing", paymentMethod } : o
      )
    );
    pushEvent(`2. POS settled ${orderId} via ${paymentMethod} -> Fired to Kitchen Display`);
  };

  const advanceKds = (order: SandboxOrder) => {
    if (order.status === "preparing") {
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: "ready" } : o))
      );
      pushEvent(`3. Kitchen marked ${order.id} READY for pickup`);
      return;
    }
    if (order.status === "ready") {
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: "completed" } : o))
      );
      setRevenueKwd((r) => Number((r + order.totalKwd).toFixed(3)));
      setCompletedCount((c) => c + 1);

      // Live ingredient stock deduction
      setInventory((prevInv) =>
        prevInv.map((inv) => {
          let deduct = 0;
          order.items.forEach((line) => {
            line.item.recipe.forEach((r) => {
              if (r.ingredientId === inv.id) deduct += r.amount * line.qty;
            });
          });
          return deduct > 0 ? { ...inv, stock: Math.max(0, inv.stock - deduct) } : inv;
        })
      );

      pushEvent(
        `4. ${order.id} COMPLETED -> Revenue +${formatMoney(
          order.totalKwd * rate,
          currency
        )} & ingredient stock deducted live`
      );
    }
  };

  const resetSandbox = () => {
    setCart([{ item: SANDBOX_MENU[1], qty: 1 }]);
    setOrders(INITIAL_ORDERS);
    setInventory(INITIAL_INVENTORY);
    setRevenueKwd(48.75);
    setCompletedCount(14);
    setOrderSeq(102);
    setEvents(["Sandbox reset cleanly. Place a test order in Step 1 to watch all 4 systems sync."]);
  };

  const showPane = (pane: "menu" | "pos" | "kds" | "owner") =>
    viewMode === "split" || viewMode === pane;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Crisp Editorial Header (0% AI look: solid surfaces, 1px borders, clean typography) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--border-hairline)] pb-8">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--fg-secondary)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {isAr ? "بيئة تجريبية معزولة · بدون تسجيل" : "ISOLATED LIVE SANDBOX · ZERO LOGIN"}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--fg-primary)]">
            {isAr
              ? "مركز التجربة المترابطة — من المنيو إلى المخزون"
              : "Connected Experience Center — Menu to Inventory, Live"}
          </h1>
          <p className="text-sm sm:text-base text-[var(--fg-secondary)] leading-relaxed">
            {isAr
              ? "جرّب كيف تعمل أنظمة VR Mania معاً في لحظة واحدة: اطلب من المنيو الرقمي، اقبله في الكاشير، جهّزه في شاشة المطبخ، وشاهد الأرباح والمخزون تتحدث تلقائياً."
              : "Place one test order in Step 1 and watch it flow live into the Cashier POS, fire to the Kitchen Display, and deduct real ingredient inventory in the Owner Dashboard."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={resetSandbox}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--fg-primary)] hover:border-slate-500 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? "إعادة ضبط" : "Reset Sandbox"}</span>
          </button>
          <Link
            href="/builder?prompt=Build%20a%20connected%20restaurant%20digital%20menu%2C%20touchscreen%20POS%2C%20and%20Kitchen%20Display%20ecosystem"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--fg-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-void)] hover:opacity-90 transition"
          >
            <span>{isAr ? "ابني نظامك الخاص" : "Build This For My Business"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* View Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 gap-1">
          {[
            { id: "split", label: isAr ? "عرض مترابط (4 أنظمة)" : "All 4 Connected" },
            { id: "menu", label: isAr ? "1. منيو العميل" : "1. Customer Menu" },
            { id: "pos", label: isAr ? "2. نظام POS" : "2. POS Cashier" },
            { id: "kds", label: isAr ? "3. شاشة المطبخ" : "3. Kitchen KDS" },
            { id: "owner", label: isAr ? "4. لوحة المالك" : "4. Owner & Stock" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setViewMode(t.id as typeof viewMode)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                viewMode === t.id
                  ? "bg-blue-600 text-white"
                  : "text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Latest live sync event strip */}
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--fg-secondary)] max-w-full overflow-hidden">
          <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span className="truncate">{events[0]}</span>
        </div>
      </div>

      {/* 4 Synchronized Systems Grid */}
      <div
        className={`grid gap-5 ${
          viewMode === "split" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1 max-w-3xl mx-auto"
        }`}
      >
        {/* 1. CUSTOMER DIGITAL MENU */}
        {showPane("menu") && (
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/15 text-blue-500 flex items-center justify-center">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[var(--fg-muted)] uppercase">
                      STEP 01 · CUSTOMER QR MENU
                    </div>
                    <h2 className="text-sm font-bold text-[var(--fg-primary)]">
                      {isAr ? "قائمة الطلب الرقمية للعميل" : "Digital Table Ordering"}
                    </h2>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {(["Whole", "Oat", "Almond"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMilkOption(m)}
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                        milkOption === m
                          ? "border-blue-500 bg-blue-600/15 text-blue-400"
                          : "border-[var(--border-hairline)] text-[var(--fg-muted)]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SANDBOX_MENU.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => addToCart(item)}
                    className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] px-3.5 py-3 text-start hover:border-blue-500/60 transition cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[var(--fg-primary)]">
                        {isAr ? item.nameAr : item.nameEn}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--fg-muted)] mt-0.5">
                        {formatMoney(item.priceKwd * rate, currency)}
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-md bg-blue-600/15 text-blue-500 flex items-center justify-center">
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3.5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--fg-primary)] flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-blue-500" />
                  {isAr ? "سلة العميل" : "Customer Bag"} ({cart.reduce((s, c) => s + c.qty, 0)})
                </span>
                <span className="font-mono font-bold text-[var(--fg-primary)]">
                  {formatMoney(cartTotalKwd * rate, currency)}
                </span>
              </div>

              {cart.length > 0 && (
                <div className="space-y-1.5">
                  {cart.map((line) => (
                    <div
                      key={line.item.id}
                      className="flex items-center justify-between text-xs text-[var(--fg-secondary)]"
                    >
                      <span>{isAr ? line.item.nameAr : line.item.nameEn}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateCartQty(line.item.id, -1)}
                          className="w-5 h-5 rounded border border-[var(--border-hairline)] flex items-center justify-center hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono w-4 text-center">{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(line.item.id, 1)}
                          className="w-5 h-5 rounded border border-[var(--border-hairline)] flex items-center justify-center hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={placeCustomerOrder}
                disabled={cart.length === 0}
                className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition cursor-pointer"
              >
                {isAr ? "إرسال الطلب إلى الكاشير الآن →" : "Place Order -> Send Live to POS"}
              </button>
            </div>
          </section>
        )}

        {/* 2. POS CASHIER REGISTER */}
        {showPane("pos") && (
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center">
                  <Store className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-[var(--fg-muted)] uppercase">
                    STEP 02 · CLOUD POS REGISTER
                  </div>
                  <h2 className="text-sm font-bold text-[var(--fg-primary)]">
                    {isAr ? "استلام الطلب والدفع (KNET / Apple Pay)" : "Incoming Orders & Payment"}
                  </h2>
                </div>
              </div>
              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-400">
                {orders.filter((o) => o.status === "incoming").length} {isAr ? "بانتظار الدفع" : "PENDING"}
              </span>
            </div>

            <div className="space-y-2.5 flex-1">
              {orders.filter((o) => o.status === "incoming").length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border-hairline)] p-6 text-center text-xs text-[var(--fg-muted)]">
                  <Coffee className="w-5 h-5 mx-auto mb-2 opacity-60" />
                  {isAr
                    ? "لا توجد طلبات جديدة. اضغط 'إرسال الطلب' في الخطوة 1 لمشاهدتها هنا فوراً."
                    : "Waiting for incoming QR orders. Click 'Place Order' in Step 1 to see it pop in immediately."}
                </div>
              ) : (
                orders
                  .filter((o) => o.status === "incoming")
                  .map((order) => (
                    <div
                      key={order.id}
                      className="rounded-lg border border-amber-500/40 bg-[var(--bg-void)] p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-mono text-xs font-bold text-amber-400">
                            {order.id}
                          </span>
                          <span className="ms-2 text-xs text-[var(--fg-secondary)]">
                            {order.customer} · {order.channel}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold text-[var(--fg-primary)]">
                          {formatMoney(order.totalKwd * rate, currency)}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--fg-secondary)] space-y-0.5">
                        {order.items.map((l, idx) => (
                          <div key={idx}>
                            {l.qty}× {isAr ? l.item.nameAr : l.item.nameEn}{" "}
                            {l.note ? `(${l.note})` : ""}
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => acceptInPos(order.id, "KNET")}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Accept · KNET</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => acceptInPos(order.id, "Apple Pay")}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2 text-xs font-semibold text-[var(--fg-primary)] hover:border-emerald-500/60 transition cursor-pointer"
                        >
                          <span>Accept · Apple Pay</span>
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </section>
        )}

        {/* 3. KITCHEN DISPLAY SYSTEM (KDS) */}
        {showPane("kds") && (
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                  <ChefHat className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-[var(--fg-muted)] uppercase">
                    STEP 03 · KITCHEN DISPLAY (KDS)
                  </div>
                  <h2 className="text-sm font-bold text-[var(--fg-primary)]">
                    {isAr ? "شاشة تحضير الباريستا والمطبخ" : "Live Barista & Kitchen Queue"}
                  </h2>
                </div>
              </div>
              <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                {orders.filter((o) => o.status === "preparing" || o.status === "ready").length}{" "}
                ACTIVE
              </span>
            </div>

            <div className="space-y-2.5 flex-1">
              {orders.filter((o) => o.status === "preparing" || o.status === "ready").length ===
              0 ? (
                <div className="rounded-lg border border-dashed border-[var(--border-hairline)] p-6 text-center text-xs text-[var(--fg-muted)]">
                  {isAr
                    ? "جميع الطلبات جاهزة. اقبل طلباً من POS ليظهر هنا."
                    : "Queue clear. Accept a pending order in Step 2 to fire it to the KDS."}
                </div>
              ) : (
                orders
                  .filter((o) => o.status === "preparing" || o.status === "ready")
                  .map((order) => (
                    <div
                      key={order.id}
                      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--fg-primary)]">
                            {order.id}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                              order.status === "ready"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : "bg-blue-500/20 text-blue-400"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--fg-muted)]">
                          <Clock className="w-3 h-3" />
                          {order.createdAt}
                        </span>
                      </div>

                      <div className="text-xs text-[var(--fg-secondary)]">
                        {order.items.map((l, idx) => (
                          <div key={idx}>
                            {l.qty}× {isAr ? l.item.nameAr : l.item.nameEn}{" "}
                            {l.note ? `· ${l.note}` : ""}
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => advanceKds(order)}
                        className={`w-full rounded-lg py-2 text-xs font-semibold text-white transition cursor-pointer ${
                          order.status === "preparing"
                            ? "bg-blue-600 hover:bg-blue-500"
                            : "bg-emerald-600 hover:bg-emerald-500"
                        }`}
                      >
                        {order.status === "preparing"
                          ? isAr
                            ? "تحديث الحالة: جاهز للتسليم"
                            : "Mark Order READY"
                          : isAr
                          ? "تم التسليم -> خصم المخزون وتحديث الأرباح"
                          : "Complete & Handover -> Update Owner Stats"}
                      </button>
                    </div>
                  ))
              )}
            </div>
          </section>
        )}

        {/* 4. OWNER LIVE REVENUE & INVENTORY DASHBOARD */}
        {showPane("owner") && (
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-500/15 text-[var(--fg-primary)] flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-mono text-[10px] text-[var(--fg-muted)] uppercase">
                    STEP 04 · OWNER TELEMETRY & STOCK
                  </div>
                  <h2 className="text-sm font-bold text-[var(--fg-primary)]">
                    {isAr ? "المبيعات والمخزون اللحظي" : "Live Revenue & Auto-Deducted Stock"}
                  </h2>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                <CheckCircle2 className="w-3 h-3" />
                SYNCED
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3">
                <div className="font-mono text-[10px] text-[var(--fg-muted)]">
                  {isAr ? "مبيعات اليوم" : "TODAY REVENUE"}
                </div>
                <div className="text-base font-bold text-[var(--fg-primary)] mt-1">
                  {formatMoney(revenueKwd * rate, currency)}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3">
                <div className="font-mono text-[10px] text-[var(--fg-muted)]">
                  {isAr ? "الطلبات المكتملة" : "COMPLETED"}
                </div>
                <div className="text-base font-bold text-[var(--fg-primary)] mt-1">
                  {completedCount}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] p-3">
                <div className="font-mono text-[10px] text-[var(--fg-muted)]">
                  {isAr ? "متوسط الفاتورة" : "AVG TICKET"}
                </div>
                <div className="text-base font-bold text-[var(--fg-primary)] mt-1">
                  {formatMoney((revenueKwd / Math.max(1, completedCount)) * rate, currency)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
                <Package className="w-3.5 h-3.5" />
                <span>{isAr ? "المخزون الحي للمكونات" : "REAL-TIME INGREDIENT INVENTORY"}</span>
              </div>
              {inventory.map((inv) => {
                const low = inv.stock <= inv.minStock;
                return (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-void)] px-3 py-2 text-xs"
                  >
                    <span className="text-[var(--fg-primary)] font-medium">
                      {isAr ? inv.nameAr : inv.nameEn}
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        low ? "text-red-400" : "text-emerald-400"
                      }`}
                    >
                      {inv.stock.toLocaleString()} {inv.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
