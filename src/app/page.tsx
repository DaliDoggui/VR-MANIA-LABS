"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  MessageCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { PortfolioNavigator } from "@/components/PortfolioNavigator";
import { usePlatform } from "@/lib/platform-store";

const QUICK_PROMPTS = [
  {
    label: { en: "SaaS CRM & Analytics", ar: "منصة SaaS وتحليلات" },
    prompt:
      "Build a modern SaaS CRM & revenue analytics web app called OrbitFlow with Overview KPIs, interactive SVG charts, live searchable deals table, + New Deal modal, and Analytics tab",
  },
  {
    label: { en: "Native Mobile App", ar: "تطبيق موبايل" },
    prompt:
      "Build a luxury mobile app for Kuro Sushi delivery in Kuwait with 4 bottom tabs (Home, Menu, Cart, Profile), HD dish photos, live cart calculator, and instant checkout",
  },
  {
    label: { en: "Cloud Café POS + KDS", ar: "نظام كاشير POS ومطبخ" },
    prompt:
      "Build a touchscreen Cloud POS & Kitchen Display System for Velvet Roast Café in Kuwait with category tabs, tap-to-add items, KWD receipt math, and live Kitchen Queue view",
  },
  {
    label: { en: "Luxury Website", ar: "موقع فاخر" },
    prompt:
      "Build a luxury exotic car rental website in Dubai called APEX MOTORS featuring Lamborghini, Ferrari, and Porsche with HD photos, daily AED price filter, and booking drawer",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { locale } = usePlatform();
  const isAr = locale === "ar";
  const [prompt, setPrompt] = useState("");

  const launchWorkspace = (text?: string) => {
    const q = (text ?? prompt).trim();
    if (q) {
      router.push(`/builder?prompt=${encodeURIComponent(q)}`);
    } else {
      router.push("/builder");
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* SECTION 1: Ultra-Clean Lovable/v0-Style Prompt Launcher */}
      <section
        id="studio"
        className="mx-auto max-w-4xl px-4 sm:px-6 pt-14 sm:pt-20 pb-20 text-center"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-slate-300 mb-6">
          <Sparkles className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>
            {isAr
              ? "بحث حي أونلاين · تصميم Figma · برمجة نموذج تفاعلي بالـ Prompt"
              : "Live Online Research · Figma Conception · Prompt-to-Product AI"}
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.08]">
          {isAr
            ? "اكتب فكرة مشروعك… والذكاء الاصطناعي يبنيه قدامك."
            : "Build your next digital product with a prompt."}
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-slate-400">
          {isAr
            ? "يبحث أونلاين عن أفضل الإلهامات، يبني موقعك التفاعلي خطوة بخطوة وتقدر تعدّل عليه بالشات مع لوحة Figma كاملة."
            : "Our AI researches live web inspiration, builds a real interactive site you can click and iterate on via chat, and prepares a full Figma Conception Board."}
        </p>

        {/* Single Glowing Prompt Input */}
        <div className="mt-8 rounded-2xl border border-white/15 bg-[#0F121D]/90 backdrop-blur-md p-3 shadow-[0_24px_70px_rgba(0,0,0,0.5)] focus-within:border-[#00E5FF]/60 transition text-start">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                launchWorkspace();
              }
            }}
            rows={3}
            placeholder={
              isAr
                ? "مثال: ابني لي متجر إلكتروني فاخر في الكويت مع سلة شراء سريعة ولوحة تحكم..."
                : "Ask VR Mania AI to build... e.g. 'A luxury sushi restaurant in Kuwait with dark gold theme, QR ordering, and table booking'"
            }
            className="w-full resize-none bg-transparent px-3 py-2 text-sm sm:text-base text-white placeholder:text-slate-500 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 px-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_PROMPTS.map((item) => (
                <button
                  key={item.label.en}
                  type="button"
                  onClick={() => launchWorkspace(item.prompt)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300 hover:border-[#00E5FF]/55 hover:text-white transition cursor-pointer"
                >
                  {item.label[locale]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => launchWorkspace()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#751FFF] via-[#0066FF] to-[#00E5FF] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAr ? "ابدأ البناء الآن" : "Build With AI"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Minimal Value Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-[#00E5FF]" />
            {isAr ? "إلهام حي أونلاين" : "Live Web Inspiration"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            {isAr ? "تعديل فوري بالشات (v1 → v2)" : "Live Chat Iteration (v1 → v2)"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            {isAr ? "تصميم Figma كامل" : "Figma Conception Board"}
          </span>
        </div>
      </section>

      {/* SECTION 2: Real Work Built by VR Mania Labs */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <PortfolioNavigator />
      </section>

      {/* SECTION 3: Simple Direct Contact CTA */}
      <section id="contact" className="mx-auto max-w-5xl px-4 sm:px-6 pb-16">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#121629] via-[#0C0F1C] to-[#08090F] p-8 sm:p-10 text-center shadow-2xl">
          <span className="inline-block rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-3 py-1 font-mono text-[11px] text-[#00E5FF] mb-3">
            VR MANIA LABS · KUWAIT &amp; UAE
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {isAr
              ? "جاهز لتحويل فكرتك إلى نظام حقيقي؟"
              : "Ready to ship your real product?"}
          </h2>
          <p className="mt-2.5 max-w-xl mx-auto text-sm text-slate-400">
            {isAr
              ? "مواقع، تطبيقات موبايل، أنظمة POS، متاجر إلكترونية وأتمتة بالذكاء الاصطناعي — بأعلى جودة وأسرع تنفيذ."
              : "Websites, mobile apps, cloud POS, e-commerce & AI automation — engineered end-to-end by VR Mania Labs."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/builder"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#751FFF] via-[#0066FF] to-[#00E5FF] px-6 py-3 text-sm font-bold text-white shadow-lg hover:brightness-110 transition"
            >
              <Sparkles className="w-4 h-4" />
              {isAr ? "افتح استوديو البناء بالـ AI" : "Open AI Builder Workspace"}
            </Link>

            <a
              href="https://wa.me/96500000000?text=Hello%20VR%20Mania%20Labs%2C%20I%20want%20to%20build%20a%20digital%20project!"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white hover:border-[#00E5FF]/50 transition"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              {isAr ? "واتساب مباشر" : "Chat on WhatsApp"}
            </a>

            <a
              href="https://vrmaniaq8.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-5 py-3 text-sm text-slate-300 hover:text-white hover:border-white/25 transition"
            >
              <span>vrmaniaq8.com</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-white/10 bg-[#07080D]/80 py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2.5">
            <Image
              src="/brand/vrmania-logo.png"
              alt="VR Mania Labs"
              width={24}
              height={24}
              className="rounded-full"
            />
            <span className="font-mono font-semibold text-white tracking-wider">
              VR MANIA LABS
            </span>
            <span className="hidden sm:inline text-slate-500">
              · {isAr ? "الكويت والإمارات" : "Kuwait & UAE"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link href="/builder" className="hover:text-white transition">
              {isAr ? "استوديو AI" : "AI Builder"}
            </Link>
            <Link href="/#showcase" className="hover:text-white transition">
              {isAr ? "أعمالنا" : "Our Work"}
            </Link>
            <Link href="/admin" className="hover:text-white transition">
              {isAr ? "لوحة الفريق" : "Team CRM"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
