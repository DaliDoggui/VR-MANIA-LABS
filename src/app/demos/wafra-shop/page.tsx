"use client";

import Image from "next/image";
import { useState } from "react";
import {
  BarChart3,
  BellRing,
  CheckCircle2,
  QrCode,
  ScanLine,
  Send,
  Store,
  Users,
} from "lucide-react";

export default function WafraShopLiveDemo() {
  const [scanCode, setScanCode] = useState("WFR-GCF-2084");
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [redeemedToday, setRedeemedToday] = useState(42);
  const [offerTitle, setOfferTitle] = useState("Flash 25% OFF Iced Coffees");
  const [offerDiscount, setOfferDiscount] = useState("25% OFF");
  const [offerCity, setOfferCity] = useState("Salmiya & Kuwait City");
  const [broadcastSent, setBroadcastSent] = useState(false);

  const [logs, setLogs] = useState([
    { code: "WFR-GCF-2081", member: "MOI Member #8421", deal: "20% OFF Coffee", time: "2m ago" },
    { code: "WFR-GCF-2079", member: "Civil Service #3319", deal: "20% OFF Crepes", time: "14m ago" },
    { code: "WFR-GCF-2074", member: "MOI Member #9104", deal: "15% OFF Combo", time: "31m ago" },
  ]);

  const handleValidateQr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanCode.trim()) return;
    setRedeemedToday((c) => c + 1);
    setScanResult(`Verified ${scanCode.trim()} · 20% OFF Applied!`);
    setLogs((prev) => [
      {
        code: scanCode.trim(),
        member: "Verified Worker ID",
        deal: "20% OFF Instant QR",
        time: "Just now",
      },
      ...prev.slice(0, 5),
    ]);
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    setBroadcastSent(true);
    setTimeout(() => setBroadcastSent(false), 3500);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      <div className="mx-auto max-w-4xl px-4 py-5">
        {/* Top Merchant Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#1E293B]/80 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1">
              <Image
                src="/brand/wafra-logo.png"
                alt="Wafra Shop"
                width={32}
                height={32}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold">Wafra Shop</span>
                <span className="rounded bg-[#FFE600] px-1.5 py-0.5 text-[10px] font-extrabold text-black">
                  MERCHANT CONSOLE
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
                <Store className="h-3 w-3 text-[#00C6FF]" />
                <span>G Café Salmiya · Verified Partner Branch</span>
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            LIVE SYNC ONLINE
          </span>
        </header>

        {/* Merchant KPIs */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#1E293B]/70 p-3.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase text-slate-400">
              <QrCode className="h-3.5 w-3.5 text-[#00C6FF]" />
              <span>Redeemed Today</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-white">
              {redeemedToday}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#1E293B]/70 p-3.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase text-slate-400">
              <Users className="h-3.5 w-3.5 text-[#FFE600]" />
              <span>Nearby Members</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-[#FFE600]">
              1,240
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#1E293B]/70 p-3.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase text-slate-400">
              <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Conversion Lift</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-300">
              +34%
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {/* 1. Merchant Dynamic QR Scanner & Validator */}
          <div className="rounded-2xl border border-[#0066FF]/40 bg-[#1E293B]/80 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#00C6FF]">
              <ScanLine className="h-4 w-4" />
              <span>Scan &amp; Validate Customer QR</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Instantly verify rotating Wafra Worker ID vouchers at checkout.
            </p>

            <form onSubmit={handleValidateQr} className="mt-4 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={scanCode}
                  onChange={(e) => setScanCode(e.target.value)}
                  className="flex-1 rounded-xl border border-white/15 bg-[#0F172A] px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-[#00C6FF]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0066FF] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0052cc]"
                >
                  Verify QR
                </button>
              </div>
              {scanResult && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{scanResult}</span>
                </div>
              )}
            </form>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">
                Recent Verified Scans
              </div>
              {logs.map((l, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-[#0F172A]/80 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-mono font-bold text-[#00C6FF]">{l.code}</div>
                    <div className="text-[10px] text-slate-400">
                      {l.member} · {l.deal}
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400">{l.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Broadcast Instant Offer Drop (matches ApiClient.broadcastOfferDrop) */}
          <div className="rounded-2xl border border-white/10 bg-[#1E293B]/80 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FFE600]">
              <BellRing className="h-4 w-4" />
              <span>Broadcast Geofencing Offer Drop</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Push an instant deal notification to all Wafra App users near your branch.
            </p>

            <form onSubmit={handleBroadcast} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">Offer Headline</label>
                <input
                  type="text"
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0F172A] px-3 py-2 text-white outline-none focus:border-[#FFE600]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Discount Badge</label>
                  <input
                    type="text"
                    value={offerDiscount}
                    onChange={(e) => setOfferDiscount(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0F172A] px-3 py-2 font-bold text-[#FFE600] outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Target Area</label>
                  <input
                    type="text"
                    value={offerCity}
                    onChange={(e) => setOfferCity(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0F172A] px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFE600] py-3 text-xs font-extrabold text-black transition hover:brightness-105"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Push Offer Drop to 1,240 Nearby Members</span>
              </button>

              {broadcastSent && (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs text-emerald-200">
                  ✓ Offer Drop <strong>&ldquo;{offerTitle}&rdquo;</strong> ({offerDiscount}) broadcasted to nearby Wafra App users in {offerCity}!
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
