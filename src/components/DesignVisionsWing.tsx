"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { usePlatform } from "@/lib/platform-store";

type VisionKey = "luxury" | "simplicity" | "cinematic";

interface VisionSpec {
  id: VisionKey;
  index: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  philosophyEn: string;
  philosophyAr: string;
  personalityEn: string;
  personalityAr: string;
  audienceEn: string;
  audienceAr: string;
  guidanceEn: string;
  guidanceAr: string;
  decisionsEn: string;
  decisionsAr: string;
  directionParam: string;
}

const VISIONS: VisionSpec[] = [
  {
    id: "luxury",
    index: "01/",
    titleEn: "Elegant Luxury",
    titleAr: "الفخامة الهادئة",
    subtitleEn: "Editorial stillness · Warm ivory & deep bronze",
    subtitleAr: "هدوء تحريري · عاجي دافئ وبرونز عميق",
    philosophyEn:
      "Remove visual noise so craft, roast origin, and hospitality atmosphere carry authority without shouting.",
    philosophyAr:
      "إزالة الضوضاء البصرية لتتحدث جودة التحميص وتفاصيل الضيافة بهدوء وثقة.",
    personalityEn: "Refined, unhurried, tactile, collectors-grade.",
    personalityAr: "راقٍ، متزن، حسّي، وموجّه لنخبة الذوّاقة.",
    audienceEn: "Salhiya / Shuwaikh flagship guests, private corporate gifting & high-ticket hospitality.",
    audienceAr: "زوار الصالحية والشويخ، الهدايا التنفيذية، وضيافة الفئة الراقية.",
    guidanceEn: "Single deliberate scroll rhythm leading to Private Tasting Table booking.",
    guidanceAr: "إيقاع تصفح هادئ يقود الزائر مباشرة لحجز طاولة التذوق الخاصة.",
    decisionsEn:
      "High-contrast serif display pairs with generous negative space and muted metallic rules to elevate perceived cup value by 35%.",
    decisionsAr:
      "الجمع بين خطوط السيريف الكلاسيكية والمساحات الفارغة المدروسة يرفع القيمة المدركة للمنتج بشكل فوري.",
    directionParam: "premium-sophisticated",
  },
  {
    id: "simplicity",
    index: "02/",
    titleEn: "Modern Simplicity",
    titleAr: "البساطة العصرية",
    subtitleEn: "Swiss architectural grid · Zero-friction ordering",
    subtitleAr: "شبكة سويسرية دقيقة · طلب فوري بلا عوائق",
    philosophyEn:
      "Every pixel serves speed and clarity. A customer on a morning commute should finish ordering in under 15 seconds.",
    philosophyAr:
      "كل عنصر يخدم السرعة والوضوح؛ العميل في الصباح يُتم طلبه خلال أقل من 15 ثانية.",
    personalityEn: "Sharp, disciplined, trustworthy, effortlessly modern.",
    personalityAr: "واضح، منضبط، موثوق، وعصري بلا تكلّف.",
    audienceEn: "Daily repeat customers, multi-branch office orders, speed-conscious mobile buyers.",
    audienceAr: "العملاء اليوميون، طلبات الشركات والمكاتب، ومستخدمو الموبايل الباحثون عن السرعة.",
    guidanceEn: "Instant category tabs + visible KWD prices + one-tap pickup time selector above the fold.",
    guidanceAr: "تصنيفات فورية + أسعار واضحة بالدينار الكويتي + اختيار وقت الاستلام بضغطة واحدة.",
    decisionsEn:
      "Strict 8pt grid, crisp monochrome contrast, and a single vermilion action cue eliminate decision fatigue and boost mobile conversion.",
    decisionsAr:
      "شبكة 8pt الصارمة وتباين واضح مع لون إجراء واحد يلغيان التردد ويرفعان معدل إتمام الطلب على الموبايل.",
    directionParam: "modern-minimal",
  },
  {
    id: "cinematic",
    index: "03/",
    titleEn: "Cinematic Experience",
    titleAr: "التجربة السينمائية",
    subtitleEn: "Atmospheric obsidian · Spatial storytelling",
    subtitleAr: "أوبسيديان سينمائي · سرد بصري غامر",
    philosophyEn:
      "Transform a café website into a memorable sensory world people share with friends before they even visit the branch.",
    philosophyAr:
      "تحويل موقع الكافيه إلى عالم بصري غامر يشاركه الزوار مع أصدقائهم حتى قبل زيارة الفرع.",
    personalityEn: "Bold, architectural, theatrical, unmistakable.",
    personalityAr: "جريء، معماري، مسرحي، ولا يُنسى.",
    audienceEn: "Design-forward youth, flagship concept launches, high-share social campaigns.",
    audienceAr: "الجمهور المهتم بالتصميم، إطلاق الفروع الجديدة، والحملات التي تصنع حديث السوق.",
    guidanceEn: "Choreographed depth layers reveal roast notes, branch ambiance, and interactive roast explorer.",
    guidanceAr: "طبقات عمق متتابعة تكشف نكهات القهوة وأجواء المكان ومستكشف التحميص التفاعلي.",
    decisionsEn:
      "Deep obsidian lighting pools, directional amber glow, and wide geometric headlines create unmistakable flagship recall.",
    decisionsAr:
      "إضاءة أوبسيديان عميقة مع توهج عنبري وعناوين هندسية عريضة تخلق بصمة لا تُخلط مع أي منافس.",
    directionParam: "immersive-cinematic",
  },
];

export function DesignVisionsWing() {
  const { locale } = usePlatform();
  const isAr = locale === "ar";
  const [vision, setVision] = useState<VisionKey>("luxury");

  const active = VISIONS.find((v) => v.id === vision) ?? VISIONS[0];

  return (
    <section
      id="visions"
      className="obs-scroll-reveal mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-20 sm:py-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="space-y-2.5 max-w-2xl">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#FF9500]">
            03/ {isAr ? "جناح التصميم · موجز واحد، ثلاث رؤى" : "DESIGN WING · ONE BRIEF, THREE VISIONS"}
          </div>
          <h2 className="font-display text-2xl sm:text-4xl uppercase leading-tight text-white">
            {isAr
              ? "نفس المشروع — بثلاث شخصيات بصرية مختلفة تماماً"
              : "ONE BRIEF. THREE DISTINCT ART DIRECTIONS."}
          </h2>
          <p className="text-sm text-white/68 leading-relaxed">
            {isAr
              ? "أعطينا نفس الموجز التجاري (محمصة ومقهى مختص في مدينة الكويت) لثلاث مدارس تصميمية داخل فريقنا. بدّل بينها لتشاهد كيف يصنع القرار التصميمي شخصية العلامة التجارية."
              : "We gave the exact same commercial brief — a Kuwait City specialty coffee roastery — to three distinct art directions. Switch live to see how intentional design transforms brand value."}
          </p>
        </div>

        {/* Vision Switcher Pills */}
        <div className="inline-flex flex-wrap gap-2">
          {VISIONS.map((v) => {
            const isActive = v.id === vision;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setVision(v.id)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "obs-card-active border-[#FFAF5F]/65 text-white"
                    : "border-white/15 bg-[#0E0906]/80 text-white/75 hover:border-[#FF9500]/55 hover:text-white"
                }`}
              >
                <span className="font-mono-tech me-1.5 opacity-80">{v.index}</span>
                {isAr ? v.titleAr : v.titleEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Crafted Art-Direction Stage */}
      <div className="obs-glass-card rounded-3xl overflow-hidden border border-[#FF9500]/22">
        {/* Top Mock Browser Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0A0705] px-5 py-3 font-mono-tech text-[10.5px] text-white/55">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF4D00]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF9500]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F0BC88]/70" />
            <span className="ms-2 uppercase tracking-[0.14em] text-white/75">
              BRIEF: AL-MAWQEF ROASTERY · KUWAIT CITY
            </span>
          </div>
          <span className="uppercase tracking-[0.16em] text-[#FF9500]">
            {active.index} {isAr ? active.titleAr : active.titleEn}
          </span>
        </div>

        {/* Dynamic Live Composition Canvas — Physically Morphs Across 3 Distinct Design Worlds */}
        <div
          className={`transition-all duration-500 p-6 sm:p-10 lg:p-12 ${
            vision === "luxury"
              ? "bg-[#F5EFE6] text-[#1D1712]"
              : vision === "simplicity"
              ? "bg-[#FFFFFF] text-[#0E1116]"
              : "bg-gradient-to-br from-[#120804] via-[#070504] to-[#1D0B03] text-white"
          }`}
        >
          {/* Vision 1: Elegant Luxury */}
          {vision === "luxury" && (
            <div className="max-w-5xl mx-auto space-y-8">
              <div className="flex items-center justify-between border-b border-[#1D1712]/12 pb-4 text-[11px] uppercase tracking-[0.24em] text-[#6B5744]">
                <span className="font-serif text-base tracking-[0.28em] text-[#1D1712]">
                  AL-MAWQEF
                </span>
                <div className="hidden sm:flex gap-7">
                  <span>Origins</span>
                  <span>Tasting Room</span>
                  <span>Private Reserve</span>
                </div>
                <span className="border-b border-[#8C5B32] pb-0.5 text-[#8C5B32]">
                  Reserve
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-7 space-y-5">
                  <div className="text-[10.5px] uppercase tracking-[0.28em] text-[#8C5B32]">
                    Salhiya Flagship · Micro-Lot Roastery
                  </div>
                  <h3 className="font-serif text-3xl sm:text-5xl leading-[1.08] font-normal text-[#1D1712]">
                    Quiet ritual, roasted in small Kuwaiti batches.
                  </h3>
                  <p className="text-sm text-[#57493C] max-w-md leading-relaxed">
                    Single-estate harvests poured at exact temperature inside an intimate stone-and-walnut tasting room.
                  </p>
                  <div className="flex items-center gap-5 pt-2">
                    <span className="rounded-full bg-[#1D1712] px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-[#F5EFE6]">
                      Book Tasting Table
                    </span>
                    <span className="text-xs uppercase tracking-[0.16em] text-[#8C5B32] underline underline-offset-4">
                      Explore Harvests
                    </span>
                  </div>
                </div>
                <div className="md:col-span-5 rounded-2xl border border-[#1D1712]/12 bg-[#ECE3D5] p-6 space-y-4">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-[#8C5B32]">
                    Current Reserve Lots
                  </div>
                  {[
                    { name: "Gesha · Panama Boquete", note: "Jasmine · White Peach", price: "4.25 KWD" },
                    { name: "Sidamo · Natural Sun-Dried", note: "Dark Berry · Cacao", price: "3.10 KWD" },
                    { name: "Cardamom Cold Steep", note: "24h Slow Extraction", price: "2.80 KWD" },
                  ].map((lot) => (
                    <div
                      key={lot.name}
                      className="flex items-baseline justify-between border-b border-[#1D1712]/10 pb-3 last:border-0 last:pb-0"
                    >
                      <div>
                        <div className="font-serif text-sm text-[#1D1712]">{lot.name}</div>
                        <div className="text-[11px] text-[#6B5744]">{lot.note}</div>
                      </div>
                      <span className="text-xs font-medium text-[#8C5B32]">{lot.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Vision 2: Modern Simplicity */}
          {vision === "simplicity" && (
            <div className="max-w-5xl mx-auto space-y-7">
              <div className="flex items-center justify-between border-b border-black/10 pb-4">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded-md bg-[#0E1116] text-white flex items-center justify-center text-xs font-bold">
                    M
                  </span>
                  <span className="font-semibold text-sm tracking-tight">AL-MAWQEF EXPRESS</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-md bg-black/5 px-2.5 py-1 font-medium">
                    Pickup: 4 mins · Shuwaikh
                  </span>
                  <span className="rounded-md bg-[#FF4D00] px-3 py-1 font-semibold text-white">
                    Bag (2) · 4.75 KWD
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-5 space-y-3">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF4D00]">
                    2-TAP MOBILE ORDERING · KNET READY
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.06] text-[#0E1116]">
                    Great coffee. Ready before you park.
                  </h3>
                  <p className="text-sm text-black/60 leading-relaxed">
                    Zero queues, live barista queue timer, and instant one-tap re-ordering of your usual morning cup.
                  </p>
                </div>
                <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { tag: "BESTSELLER", name: "Iced Spanish Latte", cal: "Ready in 3m", price: "2.25 KWD" },
                    { tag: "SINGLE ORIGIN", name: "V60 Pour Over", cal: "Ethiopia · Floral", price: "2.50 KWD" },
                    { tag: "MORNING BOX", name: "Office 6-Cup Pack", cal: "Save 15%", price: "11.50 KWD" },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl border border-black/10 bg-[#F7F8FA] p-4 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <span className="font-mono-tech text-[9.5px] font-semibold text-[#FF4D00]">
                          {item.tag}
                        </span>
                        <div className="mt-1 font-semibold text-sm text-[#0E1116]">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-black/50 mt-0.5">{item.cal}</div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-black/8">
                        <span className="font-mono-tech text-xs font-bold">{item.price}</span>
                        <span className="rounded-md bg-[#0E1116] px-2.5 py-1 text-[10.5px] font-semibold text-white">
                          + Add
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Vision 3: Cinematic Experience */}
          {vision === "cinematic" && (
            <div className="max-w-5xl mx-auto relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 end-10 h-52 w-52 rounded-full blur-3xl opacity-45"
                style={{
                  background: "radial-gradient(circle, #FF4D00 0%, transparent 70%)",
                }}
              />
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#FF9500]/40 bg-[#FF4D00]/15 px-3.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#F0BC88]">
                    CHAPTER 01 · ROAST AT 204°C
                  </div>
                  <h3 className="font-display text-2xl sm:text-4xl uppercase leading-[1.12] text-white">
                    DARK FIRE.<br />
                    <span className="obs-gradient-text">LIQUID ARCHITECTURE.</span>
                  </h3>
                  <p className="text-sm text-white/70 max-w-md leading-relaxed">
                    An immersive sensory theater where roast acoustics, thermal curves, and spatial lighting turn every launch into an event.
                  </p>
                </div>
                <div className="md:col-span-5 rounded-2xl border border-[#FF9500]/30 bg-black/55 backdrop-blur-md p-5 space-y-3.5">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#FF9500]">
                    <span>ROAST TELEMETRY</span>
                    <span>BATCH #048</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { k: "TEMP", v: "204°C" },
                      { k: "ALTITUDE", v: "2,100m" },
                      { k: "SCORE", v: "89.5" },
                    ].map((m) => (
                      <div
                        key={m.k}
                        className="rounded-xl border border-white/10 bg-white/[0.03] py-2.5"
                      >
                        <div className="font-mono-tech text-[9px] text-white/45">{m.k}</div>
                        <div className="font-display text-sm text-[#F0BC88] mt-0.5">{m.v}</div>
                      </div>
                    ))}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#FF4D00] to-[#FF9500]" />
                  </div>
                  <div className="text-[11px] text-white/60">
                    Interactive 3D origin map + live evening drop countdown.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 5 Strategic Design-Decision Breakdown Cards */}
        <div className="border-t border-white/10 bg-[#080504] p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                idx: "01/",
                label: isAr ? "الفلسفة الإبداعية" : "Creative Philosophy",
                body: isAr ? active.philosophyAr : active.philosophyEn,
              },
              {
                idx: "02/",
                label: isAr ? "شخصية العلامة" : "Brand Personality",
                body: isAr ? active.personalityAr : active.personalityEn,
              },
              {
                idx: "03/",
                label: isAr ? "الجمهور المناسب" : "Target Audience",
                body: isAr ? active.audienceAr : active.audienceEn,
              },
              {
                idx: "04/",
                label: isAr ? "توجيه المستخدم" : "User Guidance",
                body: isAr ? active.guidanceAr : active.guidanceEn,
              },
              {
                idx: "05/",
                label: isAr ? "سبب القرارات التصميمية" : "Why These Decisions",
                body: isAr ? active.decisionsAr : active.decisionsEn,
              },
            ].map((card) => (
              <div
                key={card.idx}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-1.5"
              >
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#FF9500]">
                  {card.idx} {card.label}
                </div>
                <p className="text-xs text-white/75 leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-white/10">
            <span className="text-xs text-white/60">
              {isAr
                ? "هل تريد رؤية مشروعك بهذا الاتجاه الإبداعي؟"
                : "Want to see your own business rendered in this exact creative direction?"}
            </span>
            <Link
              href={`/builder?direction=${encodeURIComponent(active.directionParam)}`}
              className="obs-btn-primary gap-2 px-5 py-2.5 text-xs"
            >
              <span>
                {isAr
                  ? `جرّب اتجاه "${active.titleAr}" على مشروعك`
                  : `Apply "${active.titleEn}" to Your Brief`}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
