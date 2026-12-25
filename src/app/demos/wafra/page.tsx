"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Clock,
  Compass,
  Grid2X2,
  Home,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";

interface WafraDeal {
  id: string;
  brand: string;
  branch: string;
  city: string;
  category: "Cafés" | "Dining" | "Entertainment" | "Tech";
  discount: string;
  title: string;
  distance: string;
  logo: string;
  code: string;
  savedKwd: string;
}

const DEALS: WafraDeal[] = [
  {
    id: "gcafe",
    brand: "G Café",
    branch: "Salmiya & Kuwait City",
    city: "Salmiya",
    category: "Cafés",
    discount: "20% OFF",
    title: "Specialty Coffee, Crepes & Shakes",
    distance: "200m",
    logo: "/brand/gcafe-logo.png",
    code: "WFR-GCF-2084",
    savedKwd: "1.850 KD",
  },
  {
    id: "vrmania",
    brand: "VR Mania",
    branch: "The Avenues & Gate Mall",
    city: "Kuwait City",
    category: "Entertainment",
    discount: "25% OFF",
    title: "All VR Simulators & Arena Passes",
    distance: "450m",
    logo: "/brand/vrmania-logo.png",
    code: "WFR-VRM-9921",
    savedKwd: "4.500 KD",
  },
  {
    id: "q8tech",
    brand: "Q8 Tech Store",
    branch: "Hawally Flagship & Online",
    city: "Hawally",
    category: "Tech",
    discount: "15% OFF",
    title: "AI Bobble Me & Smart Tech Gifts",
    distance: "1.2km",
    logo: "/brand/q8tech-logo.png",
    code: "WFR-Q8T-4410",
    savedKwd: "6.000 KD",
  },
  {
    id: "starbucks",
    brand: "Starbucks Reserve",
    branch: "Marina Crescent",
    city: "Salmiya",
    category: "Cafés",
    discount: "20% OFF",
    title: "Handcrafted Beverages & Bakery",
    distance: "50m",
    logo: "/brand/wafra-logo.png",
    code: "WFR-SBX-7712",
    savedKwd: "1.400 KD",
  },
  {
    id: "kfc",
    brand: "KFC Kuwait",
    branch: "Gulf Road Drive-Thru",
    city: "Kuwait City",
    category: "Dining",
    discount: "25% OFF",
    title: "Zinger Combos & Family Buckets",
    distance: "10m",
    logo: "/brand/wafra-logo.png",
    code: "WFR-KFC-3190",
    savedKwd: "3.250 KD",
  },
];

export default function WafraAppLiveDemo() {
  const [city, setCity] = useState("Kuwait City");
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"home" | "map" | "history" | "profile">("home");
  const [activeDeal, setActiveDeal] = useState<WafraDeal | null>(null);
  const [countdown, setCountdown] = useState(59);
  const [showGeoAlert, setShowGeoAlert] = useState(true);
  const [redemptions, setRedemptions] = useState<
    { id: string; brand: string; discount: string; saved: string; time: string }[]
  >([
    { id: "r1", brand: "G Café Salmiya", discount: "20% OFF", saved: "1.850 KD", time: "Today · 10:34 AM" },
    { id: "r2", brand: "VR Mania Avenues", discount: "25% OFF", saved: "4.500 KD", time: "Yesterday · 07:15 PM" },
  ]);

  useEffect(() => {
    if (!activeDeal) return;
    setCountdown(59);
    const id = setInterval(() => {
      setCountdown((c) => (c <= 1 ? 59 : c - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [activeDeal]);

  const filteredDeals = DEALS.filter((d) => {
    const matchCat = category === "All" || d.category === category;
    const matchQ =
      !query.trim() ||
      d.brand.toLowerCase().includes(query.toLowerCase()) ||
      d.title.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  const completeRedemption = (deal: WafraDeal) => {
    setRedemptions((prev) => [
      {
        id: `r-${Date.now()}`,
        brand: `${deal.brand} (${deal.branch})`,
        discount: deal.discount,
        saved: deal.savedKwd,
        time: "Just now",
      },
      ...prev,
    ]);
    setActiveDeal(null);
    setActiveTab("history");
  };

  return (
    <div className="min-h-screen bg-[#F4F5F9] text-[#1E293B]">
      {/* App Shell Container */}
      <div className="mx-auto flex min-h-screen max-w-[430px] flex-col bg-[#F4F5F9] pb-20 shadow-xl">
        {/* Top App Bar */}
        <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/95 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-[#E2E8F0]">
                <Image
                  src="/brand/wafra-logo.png"
                  alt="Wafra"
                  width={28}
                  height={28}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#0F172A]">
                  <span>Wafra</span>
                  <span className="rounded-full bg-[#0066FF]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#0066FF]">
                    MOI × Q8Tech
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCity((c) =>
                      c === "Kuwait City"
                        ? "Salmiya"
                        : c === "Salmiya"
                        ? "Hawally"
                        : "Kuwait City"
                    )
                  }
                  className="flex items-center gap-1 text-[11px] font-medium text-[#64748B]"
                >
                  <MapPin className="h-3 w-3 text-[#0066FF]" />
                  <span>{city} ▾</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGeoAlert(true)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F5F9] text-[#0F172A]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#0066FF]" />
            </button>
          </div>
        </header>

        {/* Live Geofencing Push Alert Banner (matches WafraPushNotificationBanner) */}
        {showGeoAlert && (
          <div className="mx-4 mt-3 rounded-2xl border border-[#0066FF]/20 bg-[#0F172A] p-3.5 text-white shadow-lg">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white p-1">
                  <Image
                    src="/brand/wafra-logo.png"
                    alt="Wafra Alert"
                    width={24}
                    height={24}
                    className="h-full w-full object-contain"
                  />
                </span>
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#00C6FF]">
                    <span>📍 GEOFENCING · 200m AWAY</span>
                  </div>
                  <div className="mt-0.5 text-xs font-bold">
                    G Café Salmiya — Exclusive 20% OFF!
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Tap to unlock your dynamic Civil Service QR voucher now.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGeoAlert(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActiveDeal(DEALS[0])}
              className="mt-2.5 w-full rounded-xl bg-[#0066FF] py-2 text-xs font-bold text-white transition hover:bg-[#0052cc]"
            >
              Redeem 20% OFF Instantly →
            </button>
          </div>
        )}

        {/* TAB: HOME DASHBOARD */}
        {activeTab === "home" && (
          <div className="space-y-4 p-4">
            {/* Worker ID Verified Card */}
            <div
              className="rounded-2xl p-4 text-white shadow-md"
              style={{
                background: "linear-gradient(135deg, #00C6FF 0%, #0066FF 100%)",
              }}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                  <ShieldCheck className="h-3 w-3" />
                  WORKER ID VERIFIED
                </span>
                <span className="font-mono text-[10px] opacity-90">KW-MOI-8421</span>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <div className="text-[11px] opacity-85">Total Saved This Month</div>
                  <div className="text-2xl font-extrabold">48.650 KD</div>
                </div>
                <div className="rounded-xl bg-[#FFE600] px-2.5 py-1 text-[11px] font-extrabold text-black">
                  {DEALS.length} Live Deals
                </div>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Kuwait brands, cafés, offers..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2.5 pl-10 pr-4 text-xs outline-none focus:border-[#0066FF]"
              />
            </div>

            {/* Category Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {["All", "Cafés", "Entertainment", "Tech", "Dining"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === c
                      ? "bg-[#0066FF] text-white shadow-sm"
                      : "border border-[#E2E8F0] bg-white text-[#64748B]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Partner Deals Feed */}
            <div className="space-y-3">
              {filteredDeals.map((deal) => (
                <button
                  key={deal.id}
                  type="button"
                  onClick={() => setActiveDeal(deal)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 text-left shadow-sm transition hover:border-[#0066FF]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0F172A] p-2">
                      <Image
                        src={deal.logo}
                        alt={deal.brand}
                        width={36}
                        height={36}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[#0F172A]">
                          {deal.brand}
                        </span>
                        <span className="text-[10px] text-[#64748B]">· {deal.distance}</span>
                      </div>
                      <div className="text-xs text-[#64748B]">{deal.title}</div>
                      <div className="mt-0.5 text-[10px] text-[#94A3B8]">{deal.branch}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="rounded-lg bg-[#FFE600] px-2.5 py-1 text-[11px] font-extrabold text-black">
                      {deal.discount}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-[#0066FF]">
                      <QrCode className="h-3 w-3" />
                      Redeem
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB: NEARBY GEOFENCING MAP */}
        {activeTab === "map" && (
          <div className="space-y-4 p-4">
            <div className="relative h-64 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] p-4 text-white">
              <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(#00C6FF 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
              <div className="relative z-10 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0066FF] px-2.5 py-1 font-bold">
                  <Compass className="h-3.5 w-3.5" />
                  Live Radar · {city}
                </span>
                <span className="font-mono text-[10px] text-[#00C6FF]">GPS ACTIVE</span>
              </div>
              {/* Simulated Pin Markers */}
              <button
                type="button"
                onClick={() => setActiveDeal(DEALS[0])}
                className="absolute left-8 top-24 rounded-full bg-[#FFE600] px-3 py-1 text-[11px] font-extrabold text-black shadow-lg"
              >
                📍 G Café · 200m (20%)
              </button>
              <button
                type="button"
                onClick={() => setActiveDeal(DEALS[1])}
                className="absolute right-6 top-36 rounded-full bg-[#0066FF] px-3 py-1 text-[11px] font-bold text-white shadow-lg"
              >
                📍 VR Mania · 450m (25%)
              </button>
              <button
                type="button"
                onClick={() => setActiveDeal(DEALS[4])}
                className="absolute bottom-6 left-16 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0F172A] shadow-lg"
              >
                📍 KFC · 10m (25%)
              </button>
            </div>
            <p className="text-center text-xs text-[#64748B]">
              Tap any nearby Kuwait partner pin to generate an instant QR discount voucher.
            </p>
          </div>
        )}

        {/* TAB: REDEMPTION HISTORY */}
        {activeTab === "history" && (
          <div className="space-y-3 p-4">
            <h2 className="text-sm font-extrabold text-[#0F172A]">My Redemptions</h2>
            {redemptions.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-white p-3.5"
              >
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">{r.brand}</div>
                  <div className="text-[10px] text-[#64748B]">{r.time}</div>
                </div>
                <div className="text-right">
                  <div className="rounded bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-bold text-[#10B981]">
                    Saved {r.saved}
                  </div>
                  <div className="mt-0.5 text-[10px] font-semibold text-[#64748B]">
                    {r.discount}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: PROFILE */}
        {activeTab === "profile" && (
          <div className="space-y-3 p-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0066FF] text-sm font-bold text-white">
                  KW
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0F172A]">Verified MOI Member</div>
                  <div className="text-xs text-[#64748B]">Civil ID: ••••••••8421</div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#10B981]/10 px-3 py-2 text-xs font-semibold text-[#10B981]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Active Privilege Tier · Kuwait Civil Service</span>
              </div>
            </div>
          </div>
        )}

        {/* DYNAMIC QR REDEMPTION MODAL */}
        {activeDeal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
            <div className="w-full max-w-[380px] rounded-3xl bg-white p-5 text-center shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#FFE600] px-2.5 py-1 text-[11px] font-extrabold text-black">
                  {activeDeal.discount}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveDeal(null)}
                  className="rounded-full bg-[#F4F5F9] p-1.5 text-[#64748B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-3 text-base font-extrabold text-[#0F172A]">
                {activeDeal.brand}
              </h3>
              <p className="text-xs text-[#64748B]">{activeDeal.title}</p>

              {/* Crisp Dynamic QR SVG */}
              <div className="mx-auto my-4 flex h-44 w-44 flex-col items-center justify-center rounded-2xl border-2 border-[#0066FF] bg-white p-3 shadow-inner">
                <QrCode className="h-32 w-32 text-[#0F172A]" strokeWidth={1.6} />
                <span className="mt-1 font-mono text-[10px] font-bold text-[#0066FF]">
                  {activeDeal.code}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F5F9] px-3 py-1 font-mono text-xs font-bold text-[#0F172A]">
                <Clock className="h-3.5 w-3.5 text-[#0066FF]" />
                <span>Rotates in 00:{String(countdown).padStart(2, "0")}</span>
              </div>

              <button
                type="button"
                onClick={() => completeRedemption(activeDeal)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0066FF] py-3 text-xs font-bold text-white transition hover:bg-[#0052cc]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Simulate Cashier Scan &amp; Save {activeDeal.savedKwd}</span>
              </button>
            </div>
          </div>
        )}

        {/* Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-[430px] -translate-x-1/2 items-center justify-around border-t border-[#E2E8F0] bg-white py-2.5 text-[10px] font-semibold">
          {[
            { id: "home", label: "Deals", icon: <Home className="h-4 w-4" /> },
            { id: "map", label: "Nearby", icon: <Compass className="h-4 w-4" /> },
            { id: "history", label: "History", icon: <Grid2X2 className="h-4 w-4" /> },
            { id: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`flex flex-col items-center gap-1 ${
                activeTab === t.id ? "text-[#0066FF]" : "text-[#94A3B8]"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
